import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import { MsEdgeTTS, OUTPUT_FORMAT } from 'msedge-tts';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Dedicated v1beta client for Gemini 3.8 TTS (speechMetadata / speechConfig require v1beta)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const LOCKED_GEMINI_VOICE_NAME = 'Zephyr';
const LOCKED_EDGE_VOICE_NAME = 'vi-VN-HoaiMyNeural';
const BASE_TEACHER_STYLE =
  'Single consistent 28-year-old Vietnamese female elementary school music teacher speaking naturally to 4th grade students. Warm, gentle, affectionate, clear standard Vietnamese pronunciation, soft smile in her voice, natural conversational pacing.';

const EDGE_PROSODY_BY_STATE: Record<string, { rate: string; pitch: string }> = {
  welcome: { rate: '-4%', pitch: '+2Hz' },
  intro_game: { rate: '-1%', pitch: '+4Hz' },
  rules_guide: { rate: '-6%', pitch: '+1Hz' },
  curiosity: { rate: '-3%', pitch: '+3Hz' },
  focus_question: { rate: '-6%', pitch: '+1Hz' },
  listen_music: { rate: '-6%', pitch: '+1Hz' },
  praise_correct: { rate: '+1%', pitch: '+5Hz' },
  encourage_wrong: { rate: '-6%', pitch: 'default' },
  high_score: { rate: '-2%', pitch: '+4Hz' },
  finish_game: { rate: '-4%', pitch: '+3Hz' },
  gentle_reminder: { rate: '-6%', pitch: '+1Hz' },
};

interface CachedAudioEntry {
  audioBase64: string;
  mimeType: string;
  voiceName: string;
  engine: 'gemini-tts' | 'edge-neural';
}

const MAX_CACHE_ENTRIES = 250;
const ttsCache = new Map<string, CachedAudioEntry>();

// Session-level engine lock so the app NEVER switches between two speakers mid-session
let lockedSessionEngine: 'gemini-tts' | 'edge-neural' | null = process.env
  .GEMINI_API_KEY
  ? null
  : 'edge-neural';

let edgeClient: MsEdgeTTS | null = null;
let edgeQueue: Promise<unknown> = Promise.resolve();

function setCacheEntry(key: string, entry: CachedAudioEntry): void {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) {
      ttsCache.delete(oldestKey);
    }
  }
  ttsCache.set(key, entry);
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function normalizeSpokenVietnamese(rawText: string): string {
  return rawText
    .replace(/<laugh>/g, '')
    .replace(/<breath>/g, ', ')
    .replace(/_{2,}/g, ' chỗ trống ')
    .replace(/[…]+/g, ', ')
    .replace(/\.\.\.\s*/g, ', ')
    .replace(/Học kì II\b/gi, 'Học kì Hai')
    .replace(/Học kì I\b/gi, 'Học kì Một')
    .replace(/Học kỳ I\b/gi, 'Học kì Một')
    .replace(/\bHK\s*I\b/gi, 'Học kì Một')
    .replace(/\bSGK\b/g, 'sách giáo khoa')
    .replace(/\b0,5\b/g, 'không phẩy năm')
    .replace(/(\d+),5\b/g, '$1 phẩy năm')
    .replace(/\s*[–—]\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function getReadyEdgeClient(): Promise<MsEdgeTTS> {
  if (!edgeClient) {
    edgeClient = new MsEdgeTTS({
      connectionTimeoutMs: 5000,
      synthesisTimeoutMs: 12000,
    });
  }
  await edgeClient.setMetadata(
    LOCKED_EDGE_VOICE_NAME,
    OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3,
  );
  return edgeClient;
}

async function synthesizeEdgeMp3Once(
  spokenText: string,
  prosody: { rate: string; pitch: string },
): Promise<string> {
  const client = await getReadyEdgeClient();
  const safeXmlText = escapeXml(spokenText);
  const { audioStream } = client.toStream(safeXmlText, prosody);
  const chunks: Buffer[] = [];
  for await (const chunk of audioStream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const fullBuffer = Buffer.concat(chunks);
  if (fullBuffer.length === 0) {
    throw new Error('Edge TTS returned empty audio stream.');
  }
  return fullBuffer.toString('base64');
}

function synthesizeEdgeMp3Queued(
  rawText: string,
  state: string,
): Promise<string> {
  const spokenText = normalizeSpokenVietnamese(rawText);
  const prosody = EDGE_PROSODY_BY_STATE[state] ?? EDGE_PROSODY_BY_STATE.welcome;

  const task = edgeQueue.then(async () => {
    let lastError: unknown;
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        return await synthesizeEdgeMp3Once(spokenText, prosody);
      } catch (err) {
        lastError = err;
        try {
          edgeClient?.close();
        } catch {
          // Ignore close error
        }
        edgeClient = null;
        if (attempt < 3) {
          await new Promise((r) => setTimeout(r, 150 * (attempt + 1)));
        }
      }
    }
    throw lastError instanceof Error
      ? lastError
      : new Error('Edge TTS synthesis failed after retries.');
  });

  edgeQueue = task.catch(() => undefined);
  return task;
}

const app = express();
app.use(express.json({ limit: '512kb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  const activeEngine = lockedSessionEngine ?? 'pending';
  const lockedVoice =
    activeEngine === 'gemini-tts'
      ? LOCKED_GEMINI_VOICE_NAME
      : LOCKED_EDGE_VOICE_NAME;
  res.json({
    ok: true,
    ttsConfigured: true,
    activeEngine,
    lockedVoice,
  });
});

interface McVoiceRequestBody {
  text?: string;
  state?: string;
  style?: string;
}

app.post('/api/mc-voice', async (req: Request, res: Response) => {
  const body = (req.body ?? {}) as McVoiceRequestBody;
  const text = typeof body.text === 'string' ? body.text.trim() : '';
  const state = typeof body.state === 'string' ? body.state.trim() : 'welcome';
  const requestedStyle =
    typeof body.style === 'string' && body.style.trim() ? body.style.trim() : '';
  const style = requestedStyle.includes('Vietnamese female elementary')
    ? requestedStyle
    : `${BASE_TEACHER_STYLE} ${requestedStyle}`.trim();

  if (!text || text.length > 900) {
    res.status(400).json({
      error: 'Invalid speech text length (must be 1..900 characters).',
      errorCode: 'INVALID_TEXT',
      fallbackRecommended: true,
    });
    return;
  }

  const preferredEngine = lockedSessionEngine ?? 'gemini-tts';
  const cacheKey = `${preferredEngine}:${state}:${text}`;
  const cached = ttsCache.get(cacheKey);
  if (cached) {
    res.json({
      audioBase64: cached.audioBase64,
      mimeType: cached.mimeType,
      voiceName: cached.voiceName,
      engine: cached.engine,
      cached: true,
    });
    return;
  }

  // Try Gemini TTS only if session has not locked onto Edge Neural female voice
  if (preferredEngine === 'gemini-tts' && process.env.GEMINI_API_KEY) {
    try {
      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                speechMetadata: {
                  style,
                } as any,
              } as any,
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: LOCKED_GEMINI_VOICE_NAME },
            },
          },
        },
      });

      const parts = response.candidates?.[0]?.content?.parts ?? [];
      const audioPart = parts.find((p) => p.inlineData?.data);
      const base64Audio = audioPart?.inlineData?.data;

      if (base64Audio) {
        lockedSessionEngine = 'gemini-tts';
        const entry: CachedAudioEntry = {
          audioBase64: base64Audio,
          mimeType: audioPart?.inlineData?.mimeType || 'audio/wav',
          voiceName: LOCKED_GEMINI_VOICE_NAME,
          engine: 'gemini-tts',
        };
        setCacheEntry(`gemini-tts:${state}:${text}`, entry);
        res.json({
          ...entry,
          cached: false,
        });
        return;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : '';
      const isBillingOrPerm =
        message.includes('PERMISSION_DENIED') ||
        message.includes('free tier is not available') ||
        message.includes('API_KEY_INVALID') ||
        message.includes('403');
      if (isBillingOrPerm) {
        // Lock session consistently onto single Vietnamese female neural voice
        lockedSessionEngine = 'edge-neural';
      }
    }
  } else {
    lockedSessionEngine = 'edge-neural';
  }

  // Unified single Vietnamese female neural teacher voice (vi-VN-HoaiMyNeural)
  const edgeCacheKey = `edge-neural:${state}:${text}`;
  const cachedEdge = ttsCache.get(edgeCacheKey);
  if (cachedEdge) {
    res.json({
      ...cachedEdge,
      cached: true,
    });
    return;
  }

  try {
    const base64Mp3 = await synthesizeEdgeMp3Queued(text, state);
    lockedSessionEngine = 'edge-neural';
    const entry: CachedAudioEntry = {
      audioBase64: base64Mp3,
      mimeType: 'audio/mpeg',
      voiceName: LOCKED_EDGE_VOICE_NAME,
      engine: 'edge-neural',
    };
    setCacheEntry(edgeCacheKey, entry);
    res.json({
      ...entry,
      cached: false,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Neural TTS generation failed';
    res.status(502).json({
      error: message,
      errorCode: 'UPSTREAM_ERROR',
      fallbackRecommended: true,
    });
  }
});

async function startServer(): Promise<void> {
  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      const indexFile = path.join(distDir, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build output not found. Run npm run build.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
