import { useEffect, useState } from 'react';
import {
  cleanMarkupForBrowserFallback,
  cleanMarkupForDisplay,
  MC_VOICE_PROFILES,
  type McGesture,
  type McVoiceState,
} from '../data/mcVoiceScripts';
import {
  AUDIO_EFFECT_URLS,
  notifyQuestionAudioActive,
  registerExternalAudioStopper,
  stopAudioPlayback,
  stopSpeechSynthesis,
  stopVictorySound,
  subscribeFeedbackAudioActive,
  subscribeQuestionAudioActive,
  subscribeVictoryAudioActive,
} from './audioSynth';

export const BGM_AUDIO_URL = AUDIO_EFFECT_URLS.bgm;

export interface AudioPreferences {
  mcVoiceEnabled: boolean;
  mcVolume: number;
  bgmEnabled: boolean;
  bgmVolume: number;
}

export interface CustomMcVoiceClip {
  fileName: string;
  dataUrl: string;
  addedAt: string;
}

export type VoiceSourceKind =
  | 'idle'
  | 'custom'
  | 'gemini-tts'
  | 'edge-tts'
  | 'browser-tts';

export interface McSpeakingSnapshot {
  isSpeaking: boolean;
  state: McVoiceState;
  gesture: McGesture;
  mouthLevel: number; // 0..1 synchronized lip-sync level
  currentLine: string;
  sourceKind: VoiceSourceKind;
  ttsStatusNote: string | null;
}

export interface BgmRuntimeState {
  isPlaying: boolean;
  sceneAllowed: boolean;
  mutedByQuestionAudio: boolean;
  isDucked: boolean;
  autoplayBlocked: boolean;
}

const STORAGE_AUDIO_PREFS_V1_KEY = 'amnhac4_audio_prefs_v1';
const STORAGE_AUDIO_PREFS_KEY = 'amnhac4_audio_prefs_v2';
const STORAGE_CUSTOM_MC_CLIPS_KEY = 'amnhac4_mc_custom_voices_v1';

const DEFAULT_PREFS: AudioPreferences = {
  mcVoiceEnabled: true,
  mcVolume: 0.92,
  bgmEnabled: true,
  bgmVolume: 0.22,
};

function loadPrefs(): AudioPreferences {
  try {
    const rawV2 = localStorage.getItem(STORAGE_AUDIO_PREFS_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<AudioPreferences>;
      return {
        mcVoiceEnabled:
          typeof parsed.mcVoiceEnabled === 'boolean'
            ? parsed.mcVoiceEnabled
            : DEFAULT_PREFS.mcVoiceEnabled,
        mcVolume:
          typeof parsed.mcVolume === 'number'
            ? Math.min(1, Math.max(0, parsed.mcVolume))
            : DEFAULT_PREFS.mcVolume,
        bgmEnabled:
          typeof parsed.bgmEnabled === 'boolean'
            ? parsed.bgmEnabled
            : DEFAULT_PREFS.bgmEnabled,
        bgmVolume:
          typeof parsed.bgmVolume === 'number'
            ? Math.min(1, Math.max(0, parsed.bgmVolume))
            : DEFAULT_PREFS.bgmVolume,
      };
    }

    // Migrate MC preferences from v1 while enabling the newly added real BGM at soft default volume
    const rawV1 = localStorage.getItem(STORAGE_AUDIO_PREFS_V1_KEY);
    if (rawV1) {
      const parsedV1 = JSON.parse(rawV1) as Partial<AudioPreferences>;
      return {
        mcVoiceEnabled:
          typeof parsedV1.mcVoiceEnabled === 'boolean'
            ? parsedV1.mcVoiceEnabled
            : DEFAULT_PREFS.mcVoiceEnabled,
        mcVolume:
          typeof parsedV1.mcVolume === 'number'
            ? Math.min(1, Math.max(0, parsedV1.mcVolume))
            : DEFAULT_PREFS.mcVolume,
        bgmEnabled: DEFAULT_PREFS.bgmEnabled,
        bgmVolume: DEFAULT_PREFS.bgmVolume,
      };
    }
    return DEFAULT_PREFS;
  } catch {
    return DEFAULT_PREFS;
  }
}

function loadCustomClips(): Partial<Record<McVoiceState, CustomMcVoiceClip>> {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_MC_CLIPS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

let prefs: AudioPreferences =
  typeof window !== 'undefined' ? loadPrefs() : DEFAULT_PREFS;
let customClips: Partial<Record<McVoiceState, CustomMcVoiceClip>> =
  typeof window !== 'undefined' ? loadCustomClips() : {};

let snapshot: McSpeakingSnapshot = {
  isSpeaking: false,
  state: 'welcome',
  gesture: 'welcome',
  mouthLevel: 0,
  currentLine: '',
  sourceKind: 'idle',
  ttsStatusNote: null,
};

let questionAudioActive = false;
let feedbackAudioActive = false;
let victoryAudioActive = false;
let activeMcAudio: HTMLAudioElement | null = null;
let activeSpeechToken = 0;
let lipSyncRaf: number | null = null;
let fallbackMouthInterval: number | null = null;
let analyserCtx: AudioContext | null = null;

// Client-side cache of synthesized voice data URLs so repeated states play instantaneously
interface CachedMcClientAudio {
  dataUrl: string;
  sourceKind: 'gemini-tts' | 'edge-tts';
  voiceName: string;
}

const clientAudioCache = new Map<string, CachedMcClientAudio>();
const lastLineIndexByState = new Map<McVoiceState, number>();

export type BrowserVoiceQuality =
  | 'female-natural'
  | 'female-standard'
  | 'none';

export type ServerTtsStatus =
  | 'unknown'
  | 'edge-neural'
  | 'gemini-tts'
  | 'unavailable-error';

export interface VoiceEngineDiagnostics {
  lockedGeminiVoice: string;
  lockedEdgeVoice: string;
  activeServerVoiceName: string;
  serverTtsStatus: ServerTtsStatus;
  lockedBrowserVoiceName: string | null;
  browserVoiceQuality: BrowserVoiceQuality;
  hasCustomClips: boolean;
  partialCustomClips: boolean;
}

// Locked single browser Vietnamese female voice URI so it NEVER switches between events/screens
let lockedBrowserVoiceURI: string | null = null;
let lockedBrowserVoiceName: string | null = null;
let browserVoiceQuality: BrowserVoiceQuality = 'none';
let serverTtsStatus: ServerTtsStatus = 'unknown';
let activeServerVoiceName = 'vi-VN-HoaiMyNeural';

// Real MP3 Background Music engine (/assets/aistudio/nhac_nen_11ec6797.mp3)
let bgmAudio: HTMLAudioElement | null = null;
let bgmFadeRaf: number | null = null;
let bgmSceneAllowed = true;
let bgmDuckedByMc = false;
let bgmAutoplayBlocked = false;
let bgmIsPlaying = false;
let bgmPageHidden = false;

const listeners = new Set<() => void>();

function emit(): void {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch {
      // Ignore subscriber errors
    }
  });
}

function updateSnapshot(partial: Partial<McSpeakingSnapshot>): void {
  snapshot = { ...snapshot, ...partial };
  emit();
}

function savePrefs(next: AudioPreferences): void {
  prefs = next;
  try {
    localStorage.setItem(STORAGE_AUDIO_PREFS_KEY, JSON.stringify(next));
  } catch {
    // Ignore quota errors
  }
  if (activeMcAudio) {
    activeMcAudio.volume = prefs.mcVolume;
  }
  syncBgmState();
  emit();
}

function clearMouthMotion(): void {
  if (lipSyncRaf !== null) {
    window.cancelAnimationFrame(lipSyncRaf);
    lipSyncRaf = null;
  }
  if (fallbackMouthInterval !== null) {
    window.clearInterval(fallbackMouthInterval);
    fallbackMouthInterval = null;
  }
}

export function stopMcVoice(): void {
  activeSpeechToken += 1;
  clearMouthMotion();
  if (activeMcAudio) {
    activeMcAudio.pause();
    activeMcAudio.currentTime = 0;
    activeMcAudio = null;
  }
  stopSpeechSynthesis();
  bgmDuckedByMc = false;
  syncBgmGain();
  if (snapshot.isSpeaking || snapshot.mouthLevel > 0) {
    updateSnapshot({
      isSpeaking: false,
      mouthLevel: 0,
    });
  }
}

function getBgmRuntimeState(): BgmRuntimeState {
  const isDucked = bgmDuckedByMc || feedbackAudioActive;
  return {
    isPlaying: bgmIsPlaying,
    sceneAllowed: bgmSceneAllowed,
    mutedByQuestionAudio: questionAudioActive || !bgmSceneAllowed,
    isDucked,
    autoplayBlocked: bgmAutoplayBlocked,
  };
}

function cancelBgmFade(): void {
  if (bgmFadeRaf !== null) {
    window.cancelAnimationFrame(bgmFadeRaf);
    bgmFadeRaf = null;
  }
}

function computeTargetBgmVolume(): number {
  if (
    !prefs.bgmEnabled ||
    !bgmSceneAllowed ||
    questionAudioActive ||
    victoryAudioActive ||
    bgmPageHidden ||
    prefs.bgmVolume <= 0
  ) {
    return 0;
  }
  // Keep background music gentle & pleasant so MC voice and reading stay prominent
  const baseLinear = Math.min(0.65, Math.max(0, prefs.bgmVolume * 0.65));
  const isDucked = bgmDuckedByMc || feedbackAudioActive;
  return isDucked ? baseLinear * 0.22 : baseLinear;
}

function rampBgmVolume(targetVol: number, durationMs: number): void {
  if (!bgmAudio || typeof window === 'undefined') return;
  cancelBgmFade();

  const clampedTarget = Math.min(1, Math.max(0, targetVol));
  const startVol = bgmAudio.volume;
  if (Math.abs(clampedTarget - startVol) < 0.004 || durationMs <= 0) {
    bgmAudio.volume = clampedTarget;
    return;
  }

  const startTime = performance.now();
  const step = (now: number) => {
    if (!bgmAudio) {
      bgmFadeRaf = null;
      return;
    }
    const elapsed = now - startTime;
    const t = Math.min(1, elapsed / durationMs);
    // Smooth ease-out curve
    const eased = 1 - Math.pow(1 - t, 2);
    bgmAudio.volume = Math.min(
      1,
      Math.max(0, startVol + (clampedTarget - startVol) * eased),
    );
    if (t < 1) {
      bgmFadeRaf = window.requestAnimationFrame(step);
    } else {
      bgmFadeRaf = null;
    }
  };
  bgmFadeRaf = window.requestAnimationFrame(step);
}

function stopBgmImmediately(): void {
  cancelBgmFade();
  if (bgmAudio) {
    try {
      bgmAudio.volume = 0;
      bgmAudio.pause();
    } catch {
      // Ignore audio pause errors
    }
  }
  if (bgmIsPlaying) {
    bgmIsPlaying = false;
    emit();
  }
}

function ensureBgmAudioElement(): HTMLAudioElement | null {
  if (typeof window === 'undefined') return null;
  if (bgmAudio) return bgmAudio;

  const audio = new Audio(BGM_AUDIO_URL);
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 0;

  audio.addEventListener('play', () => {
    bgmIsPlaying = true;
    bgmAutoplayBlocked = false;
    emit();
  });

  audio.addEventListener('pause', () => {
    bgmIsPlaying = false;
    emit();
  });

  bgmAudio = audio;
  return audio;
}

function shouldPlayBgmNow(): boolean {
  return (
    prefs.bgmEnabled &&
    bgmSceneAllowed &&
    !questionAudioActive &&
    !victoryAudioActive &&
    !bgmPageHidden &&
    prefs.bgmVolume > 0
  );
}

function syncBgmGain(): void {
  if (!bgmAudio) return;
  if (!shouldPlayBgmNow()) {
    stopBgmImmediately();
    return;
  }
  const target = computeTargetBgmVolume();
  const isDuckingDown = bgmDuckedByMc || feedbackAudioActive;
  rampBgmVolume(target, isDuckingDown ? 180 : 340);
}

function syncBgmState(): void {
  if (typeof window === 'undefined') return;
  if (!shouldPlayBgmNow()) {
    stopBgmImmediately();
    return;
  }

  const audio = ensureBgmAudioElement();
  if (!audio) return;

  const target = computeTargetBgmVolume();
  if (audio.paused) {
    audio.volume = 0;
    void audio
      .play()
      .then(() => {
        if (!shouldPlayBgmNow()) {
          stopBgmImmediately();
          return;
        }
        bgmAutoplayBlocked = false;
        bgmIsPlaying = true;
        rampBgmVolume(computeTargetBgmVolume(), 480);
        emit();
      })
      .catch(() => {
        bgmAutoplayBlocked = true;
        bgmIsPlaying = false;
        emit();
      });
  } else {
    rampBgmVolume(target, bgmDuckedByMc || feedbackAudioActive ? 180 : 340);
  }
}

/**
 * Controls whether the current screen or question permits background music.
 * Audio-required questions and the Results victory screen MUST pass `false`.
 */
export function setBgmSceneAllowed(allowed: boolean): void {
  if (bgmSceneAllowed === allowed) {
    if (!allowed) {
      stopBgmImmediately();
    } else {
      syncBgmState();
    }
    return;
  }
  bgmSceneAllowed = allowed;
  if (!allowed) {
    // Immediately silence & pause so zero background music bleeds into audio questions or results
    stopBgmImmediately();
  } else {
    syncBgmState();
  }
  emit();
}

export function resumeBgmOnUserGesture(): void {
  if (bgmAutoplayBlocked && shouldPlayBgmNow()) {
    syncBgmState();
  }
}

function isLikelyMaleVietnameseVoice(name: string): boolean {
  const lower = name.toLowerCase();
  return (
    lower.includes('namminh') ||
    lower.includes('nam minh') ||
    lower.includes('microsoft an') ||
    lower.includes('male') ||
    /\bnam\b/.test(lower) ||
    /\ban\b/.test(lower)
  );
}

function resolveLockedVietnameseFemaleVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return null;

  // If already locked and still present in browser voice list, strictly reuse the exact same voice
  if (lockedBrowserVoiceURI) {
    const existing = voices.find((v) => v.voiceURI === lockedBrowserVoiceURI);
    if (existing) return existing;
  }

  const viVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith('vi'),
  );
  if (viVoices.length === 0) {
    browserVoiceQuality = 'none';
    lockedBrowserVoiceName = null;
    return null;
  }

  const nonMaleViVoices = viVoices.filter(
    (v) => !isLikelyMaleVietnameseVoice(v.name),
  );
  // Strict rule: never allow fallback to a male Vietnamese voice
  if (nonMaleViVoices.length === 0) {
    browserVoiceQuality = 'none';
    lockedBrowserVoiceName = null;
    lockedBrowserVoiceURI = null;
    return null;
  }

  const naturalFemaleHints = [
    'hoaimy',
    'hoài my',
    'linh',
    'google tiếng việt',
    'google vietnamese',
  ];
  for (const hint of naturalFemaleHints) {
    const match = nonMaleViVoices.find((v) =>
      v.name.toLowerCase().includes(hint),
    );
    if (match) {
      lockedBrowserVoiceURI = match.voiceURI;
      lockedBrowserVoiceName = match.name;
      browserVoiceQuality = 'female-natural';
      return match;
    }
  }

  const standardFemaleHints = ['mai', 'lan', 'huong', 'ngoc', 'female'];
  for (const hint of standardFemaleHints) {
    const match = nonMaleViVoices.find((v) =>
      v.name.toLowerCase().includes(hint),
    );
    if (match) {
      lockedBrowserVoiceURI = match.voiceURI;
      lockedBrowserVoiceName = match.name;
      browserVoiceQuality = 'female-standard';
      return match;
    }
  }

  const fallback = nonMaleViVoices[0];
  lockedBrowserVoiceURI = fallback.voiceURI;
  lockedBrowserVoiceName = fallback.name;
  browserVoiceQuality = 'female-standard';
  return fallback;
}

// Register global listeners for audio coordination, voice locking, autoplay unlock, and clean teardown
if (typeof window !== 'undefined') {
  if ('speechSynthesis' in window) {
    resolveLockedVietnameseFemaleVoice();
    window.speechSynthesis.addEventListener('voiceschanged', () => {
      resolveLockedVietnameseFemaleVoice();
      emit();
    });
  }

  registerExternalAudioStopper(() => {
    stopMcVoice();
    notifyQuestionAudioActive(false);
  });

  subscribeQuestionAudioActive((active) => {
    questionAudioActive = active;
    if (active) {
      stopMcVoice();
      stopBgmImmediately();
    }
    syncBgmState();
  });

  subscribeFeedbackAudioActive((active) => {
    feedbackAudioActive = active;
    syncBgmGain();
  });

  subscribeVictoryAudioActive((active) => {
    victoryAudioActive = active;
    if (active) {
      stopBgmImmediately();
    }
  });

  const handleFirstGesture = () => {
    if (bgmAutoplayBlocked && shouldPlayBgmNow()) {
      syncBgmState();
    }
  };
  window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
  window.addEventListener('keydown', handleFirstGesture, { passive: true });

  document.addEventListener('visibilitychange', () => {
    bgmPageHidden = document.hidden;
    if (document.hidden) {
      stopBgmImmediately();
    } else {
      syncBgmState();
    }
  });

  const handlePageUnload = () => {
    stopBgmImmediately();
    stopMcVoice();
    stopAudioPlayback();
    stopVictorySound();
  };
  window.addEventListener('pagehide', handlePageUnload);
  window.addEventListener('beforeunload', handlePageUnload);
}

export function isQuestionMusicActive(): boolean {
  return questionAudioActive;
}

function pickNextVariation(state: McVoiceState): string {
  const profile = MC_VOICE_PROFILES[state];
  const lines = profile.lines;
  if (lines.length === 1) return lines[0];
  const prevIdx = lastLineIndexByState.get(state) ?? -1;
  const nextIdx = (prevIdx + 1) % lines.length;
  lastLineIndexByState.set(state, nextIdx);
  return lines[nextIdx];
}

function playAudioUrlWithLipSync(
  audioUrl: string,
  state: McVoiceState,
  displayLine: string,
  sourceKind: VoiceSourceKind,
  voiceLabel: string,
  token: number,
  onDone?: () => void,
): Promise<'played' | 'autoplay-blocked' | 'error'> {
  return new Promise((resolve) => {
    if (token !== activeSpeechToken) {
      resolve('error');
      return;
    }

    const audio = new Audio(audioUrl);
    audio.volume = prefs.mcVolume;
    activeMcAudio = audio;
    bgmDuckedByMc = true;
    syncBgmGain();

    const profile = MC_VOICE_PROFILES[state];
    updateSnapshot({
      isSpeaking: true,
      state,
      gesture: profile.gesture,
      mouthLevel: 0.25,
      currentLine: displayLine,
      sourceKind,
      ttsStatusNote:
        sourceKind === 'custom'
          ? 'Đang phát giọng thu âm của cô giáo (file tải lên)'
          : `Đang phát giọng nữ cô giáo cố định (${voiceLabel})`,
    });

    // Wire AnalyserNode for syllable-accurate mouth level animation
    let analyser: AnalyserNode | null = null;
    let sourceNode: MediaElementAudioSourceNode | null = null;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!analyserCtx) {
        analyserCtx = new AudioCtx();
      }
      if (analyserCtx.state === 'suspended') {
        void analyserCtx.resume();
      }
      sourceNode = analyserCtx.createMediaElementSource(audio);
      analyser = analyserCtx.createAnalyser();
      analyser.fftSize = 256;
      sourceNode.connect(analyser);
      analyser.connect(analyserCtx.destination);

      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      const tick = () => {
        if (token !== activeSpeechToken || audio.paused || audio.ended) {
          return;
        }
        analyser?.getByteTimeDomainData(dataArray);
        let sumSq = 0;
        for (let i = 0; i < dataArray.length; i++) {
          const norm = (dataArray[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / dataArray.length);
        const level = Math.min(1, Math.max(0.08, rms * 5.2));
        updateSnapshot({ mouthLevel: level });
        lipSyncRaf = window.requestAnimationFrame(tick);
      };
      lipSyncRaf = window.requestAnimationFrame(tick);
    } catch {
      // Fallback gentle mouth pulse if MediaElementAudioSource is restricted
      fallbackMouthInterval = window.setInterval(() => {
        if (token !== activeSpeechToken) return;
        updateSnapshot({
          mouthLevel: 0.25 + Math.random() * 0.55,
        });
      }, 130);
    }

    let cleaned = false;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      clearMouthMotion();
      try {
        sourceNode?.disconnect();
        analyser?.disconnect();
      } catch {
        // Ignore disconnect errors
      }
      if (activeMcAudio === audio) {
        activeMcAudio = null;
      }
      if (token === activeSpeechToken) {
        bgmDuckedByMc = false;
        syncBgmGain();
        updateSnapshot({
          isSpeaking: false,
          mouthLevel: 0,
        });
        onDone?.();
      }
    };

    audio.addEventListener(
      'ended',
      () => {
        cleanup();
        resolve('played');
      },
      { once: true },
    );

    audio.addEventListener(
      'error',
      () => {
        cleanup();
        resolve('error');
      },
      { once: true },
    );

    void audio.play().catch((err) => {
      cleanup();
      const name = err instanceof Error ? err.name : '';
      resolve(name === 'NotAllowedError' ? 'autoplay-blocked' : 'error');
    });
  });
}

function playBrowserVietnameseFallback(
  rawText: string,
  state: McVoiceState,
  displayLine: string,
  token: number,
  onDone?: () => void,
): void {
  const profile = MC_VOICE_PROFILES[state];
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    updateSnapshot({
      isSpeaking: false,
      state,
      gesture: profile.gesture,
      mouthLevel: 0,
      currentLine: displayLine,
      sourceKind: 'idle',
      ttsStatusNote:
        'Không thể kết nối máy chủ giọng nói. Vui lòng kiểm tra mạng hoặc tải file thu âm của cô giáo.',
    });
    onDone?.();
    return;
  }

  if (token !== activeSpeechToken) return;

  const voice = resolveLockedVietnameseFemaleVoice();
  // Strict rule: never fall back to a male voice or non-Vietnamese default OS voice
  if (!voice) {
    updateSnapshot({
      isSpeaking: false,
      state,
      gesture: profile.gesture,
      mouthLevel: 0,
      currentLine: displayLine,
      sourceKind: 'idle',
      ttsStatusNote:
        'Không tìm thấy giọng nữ tiếng Việt cục bộ khi ngoại tuyến — đã chặn phát giọng nam/mặc định.',
    });
    onDone?.();
    return;
  }

  const statusNote = `Đang phát giọng nữ dự phòng trình duyệt (${voice.name})`;

  try {
    window.speechSynthesis.cancel();
    const spokenText = cleanMarkupForBrowserFallback(rawText);
    const utterance = new SpeechSynthesisUtterance(spokenText);
    utterance.lang = 'vi-VN';
    utterance.rate = profile.fallbackRate;
    utterance.pitch = profile.fallbackPitch;
    utterance.volume = prefs.mcVolume;

    if (voice) {
      utterance.voice = voice;
    }

    bgmDuckedByMc = true;
    syncBgmGain();

    updateSnapshot({
      isSpeaking: true,
      state,
      gesture: profile.gesture,
      mouthLevel: 0.35,
      currentLine: displayLine,
      sourceKind: 'browser-tts',
      ttsStatusNote: statusNote,
    });

    utterance.onboundary = () => {
      if (token !== activeSpeechToken) return;
      updateSnapshot({
        mouthLevel: 0.35 + Math.random() * 0.55,
      });
    };

    fallbackMouthInterval = window.setInterval(() => {
      if (token !== activeSpeechToken) return;
      updateSnapshot({
        mouthLevel: 0.2 + Math.random() * 0.45,
      });
    }, 150);

    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      clearMouthMotion();
      if (token === activeSpeechToken) {
        bgmDuckedByMc = false;
        syncBgmGain();
        updateSnapshot({
          isSpeaking: false,
          mouthLevel: 0,
        });
        onDone?.();
      }
    };

    utterance.onend = finish;
    utterance.onerror = finish;
    window.speechSynthesis.speak(utterance);
  } catch {
    clearMouthMotion();
    bgmDuckedByMc = false;
    syncBgmGain();
    updateSnapshot({
      isSpeaking: false,
      mouthLevel: 0,
    });
    onDone?.();
  }
}

export async function speakMcState(
  state: McVoiceState,
  options?: {
    customText?: string;
    force?: boolean;
    allowDuringMusic?: boolean;
    onDone?: () => void;
  },
): Promise<void> {
  const profile = MC_VOICE_PROFILES[state];
  const rawText = options?.customText?.trim() || pickNextVariation(state);
  const displayLine = cleanMarkupForDisplay(rawText);

  if (!prefs.mcVoiceEnabled && !options?.force) {
    updateSnapshot({
      isSpeaking: false,
      state,
      gesture: profile.gesture,
      mouthLevel: 0,
      currentLine: displayLine,
    });
    options?.onDone?.();
    return;
  }

  if (questionAudioActive && !options?.allowDuringMusic) {
    options?.onDone?.();
    return;
  }

  stopMcVoice();
  const token = activeSpeechToken;

  // 1. Custom teacher uploaded recording takes top priority
  const customClip = customClips[state];
  if (customClip?.dataUrl) {
    const status = await playAudioUrlWithLipSync(
      customClip.dataUrl,
      state,
      displayLine,
      'custom',
      'Giọng thu âm của cô giáo',
      token,
      options?.onDone,
    );
    if (status !== 'error' || token !== activeSpeechToken) return;
  }

  // 2. Single locked female neural teacher voice via server TTS (vi-VN-HoaiMyNeural or Gemini Zephyr)
  const cacheKey = `${state}:${rawText}`;
  const cached = clientAudioCache.get(cacheKey);
  if (cached) {
    serverTtsStatus =
      cached.sourceKind === 'gemini-tts' ? 'gemini-tts' : 'edge-neural';
    activeServerVoiceName = cached.voiceName;
    const status = await playAudioUrlWithLipSync(
      cached.dataUrl,
      state,
      displayLine,
      cached.sourceKind,
      cached.voiceName,
      token,
      options?.onDone,
    );
    if (status !== 'error' || token !== activeSpeechToken) return;
  }

  try {
    updateSnapshot({
      state,
      gesture: profile.gesture,
      currentLine: displayLine,
    });

    const res = await fetch('/api/mc-voice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: rawText,
        state,
        style: profile.ttsStyle,
      }),
    });

    if (token !== activeSpeechToken) return;

    const json = (await res.json()) as {
      audioBase64?: string;
      mimeType?: string;
      voiceName?: string;
      engine?: 'gemini-tts' | 'edge-neural';
      errorCode?: string;
    };

    if (res.ok && json.audioBase64) {
      const sourceKind: 'gemini-tts' | 'edge-tts' =
        json.engine === 'gemini-tts' ? 'gemini-tts' : 'edge-tts';
      const voiceName =
        json.voiceName ||
        (sourceKind === 'gemini-tts' ? profile.voiceName : 'vi-VN-HoaiMyNeural');
      serverTtsStatus =
        sourceKind === 'gemini-tts' ? 'gemini-tts' : 'edge-neural';
      activeServerVoiceName = voiceName;
      const mime = json.mimeType || 'audio/mpeg';
      const dataUrl = `data:${mime};base64,${json.audioBase64}`;
      clientAudioCache.set(cacheKey, { dataUrl, sourceKind, voiceName });
      const status = await playAudioUrlWithLipSync(
        dataUrl,
        state,
        displayLine,
        sourceKind,
        voiceName,
        token,
        options?.onDone,
      );
      if (status !== 'error' || token !== activeSpeechToken) return;
    } else {
      serverTtsStatus = 'unavailable-error';
    }
  } catch {
    serverTtsStatus = 'unavailable-error';
  }

  if (token !== activeSpeechToken) return;

  // 3. Offline fallback: ONLY verified non-male Vietnamese female voice
  playBrowserVietnameseFallback(
    rawText,
    state,
    displayLine,
    token,
    options?.onDone,
  );
}

export function setMcVoiceEnabled(enabled: boolean): void {
  if (!enabled) {
    stopMcVoice();
  }
  savePrefs({ ...prefs, mcVoiceEnabled: enabled });
}

export function setMcVolume(volume: number): void {
  savePrefs({ ...prefs, mcVolume: Math.min(1, Math.max(0, volume)) });
}

export function setBgmEnabled(enabled: boolean): void {
  savePrefs({ ...prefs, bgmEnabled: enabled });
}

export function setBgmVolume(volume: number): void {
  savePrefs({ ...prefs, bgmVolume: Math.min(1, Math.max(0, volume)) });
}

export function setCustomMcVoiceClip(
  state: McVoiceState,
  fileName: string,
  dataUrl: string,
): void {
  customClips = {
    ...customClips,
    [state]: {
      fileName,
      dataUrl,
      addedAt: new Date().toISOString(),
    },
  };
  try {
    localStorage.setItem(
      STORAGE_CUSTOM_MC_CLIPS_KEY,
      JSON.stringify(customClips),
    );
  } catch {
    // Ignore storage quota overflow
  }
  emit();
}

export function removeCustomMcVoiceClip(state: McVoiceState): void {
  const next = { ...customClips };
  delete next[state];
  customClips = next;
  try {
    localStorage.setItem(
      STORAGE_CUSTOM_MC_CLIPS_KEY,
      JSON.stringify(customClips),
    );
  } catch {
    // Ignore
  }
  emit();
}

export function getVoiceEngineDiagnostics(): VoiceEngineDiagnostics {
  if (typeof window !== 'undefined' && !lockedBrowserVoiceURI) {
    resolveLockedVietnameseFemaleVoice();
  }
  const uploadedCount = Object.keys(customClips).length;
  return {
    lockedGeminiVoice: MC_VOICE_PROFILES.welcome.voiceName,
    lockedEdgeVoice: 'vi-VN-HoaiMyNeural',
    activeServerVoiceName,
    serverTtsStatus,
    lockedBrowserVoiceName,
    browserVoiceQuality,
    hasCustomClips: uploadedCount > 0,
    partialCustomClips: uploadedCount > 0 && uploadedCount < 11,
  };
}

export function useMcVoiceEngine() {
  const [, setTick] = useState(0);

  useEffect(() => {
    const fn = () => setTick((t) => t + 1);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);

  return {
    prefs,
    speaking: snapshot,
    bgmState: getBgmRuntimeState(),
    customClips,
    diagnostics: getVoiceEngineDiagnostics(),
    setMcVoiceEnabled,
    setMcVolume,
    setBgmEnabled,
    setBgmVolume,
    setBgmSceneAllowed,
    setCustomMcVoiceClip,
    removeCustomMcVoiceClip,
    speakMcState,
    stopMcVoice,
  };
}

