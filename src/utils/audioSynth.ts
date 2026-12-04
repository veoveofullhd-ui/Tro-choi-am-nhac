import type { AudioSpec, NotePitch } from '../types/music';

const PITCH_FREQUENCIES: Record<NotePitch, number> = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
};

export const NOTE_VIETNAMESE_LABELS: Record<NotePitch, string> = {
  C4: 'Đô',
  D4: 'Rê',
  E4: 'Mi',
  F4: 'Pha',
  G4: 'Son',
  A4: 'La',
  B4: 'Si',
  C5: 'Đố',
};

export const AUDIO_EFFECT_URLS = {
  correct: '/assets/aistudio/__ng_333d52e6.mp3',
  wrong: '/assets/aistudio/Sai_4f4819f7.mp3',
  victory: '/assets/aistudio/Chi_n_Th_ng_3c071acb.mp3',
  bgm: '/assets/aistudio/nhac_nen_11ec6797.mp3',
} as const;

let sharedCtx: AudioContext | null = null;
let activeTimeouts: number[] = [];
let activeOscillators: OscillatorNode[] = [];
let activeFeedbackAudio: HTMLAudioElement | null = null;
let activeVictoryAudio: HTMLAudioElement | null = null;
let externalAudioStoppers = new Set<() => void>();
let questionAudioListeners = new Set<(active: boolean) => void>();
let feedbackAudioListeners = new Set<(active: boolean) => void>();
let victoryAudioListeners = new Set<(active: boolean) => void>();

export function registerExternalAudioStopper(stopper: () => void): () => void {
  externalAudioStoppers.add(stopper);
  return () => {
    externalAudioStoppers.delete(stopper);
  };
}

export function subscribeQuestionAudioActive(
  listener: (active: boolean) => void,
): () => void {
  questionAudioListeners.add(listener);
  return () => {
    questionAudioListeners.delete(listener);
  };
}

export function notifyQuestionAudioActive(active: boolean): void {
  questionAudioListeners.forEach((listener) => {
    try {
      listener(active);
    } catch {
      // Ignore listener error
    }
  });
}

export function subscribeFeedbackAudioActive(
  listener: (active: boolean) => void,
): () => void {
  feedbackAudioListeners.add(listener);
  return () => {
    feedbackAudioListeners.delete(listener);
  };
}

export function notifyFeedbackAudioActive(active: boolean): void {
  feedbackAudioListeners.forEach((listener) => {
    try {
      listener(active);
    } catch {
      // Ignore listener error
    }
  });
}

export function subscribeVictoryAudioActive(
  listener: (active: boolean) => void,
): () => void {
  victoryAudioListeners.add(listener);
  return () => {
    victoryAudioListeners.delete(listener);
  };
}

export function notifyVictoryAudioActive(active: boolean): void {
  victoryAudioListeners.forEach((listener) => {
    try {
      listener(active);
    } catch {
      // Ignore listener error
    }
  });
}

function getAudioContext(): AudioContext {
  if (!sharedCtx) {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume();
  }
  return sharedCtx;
}

function stopElementAudio(audio: HTMLAudioElement | null): null {
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }
  return null;
}

export function stopFeedbackAudio(): void {
  const hadActive = activeFeedbackAudio !== null;
  activeFeedbackAudio = stopElementAudio(activeFeedbackAudio);
  if (hadActive) {
    notifyFeedbackAudioActive(false);
  }
}

export function stopVictorySound(): void {
  const hadActive = activeVictoryAudio !== null;
  activeVictoryAudio = stopElementAudio(activeVictoryAudio);
  if (hadActive) {
    notifyVictoryAudioActive(false);
  }
}

export function stopSpeechSynthesis(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speech synthesis cancel errors
    }
  }
}

export function stopAudioPlayback(): void {
  activeTimeouts.forEach((t) => window.clearTimeout(t));
  activeTimeouts = [];
  activeOscillators.forEach((osc) => {
    try {
      osc.stop();
      osc.disconnect();
    } catch {
      // Oscillator already stopped
    }
  });
  activeOscillators = [];
  stopFeedbackAudio();
  stopSpeechSynthesis();
  externalAudioStoppers.forEach((stopper) => {
    try {
      stopper();
    } catch {
      // Ignore stopper error
    }
  });
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  durationSec: number,
): void {
  const osc = ctx.createOscillator();
  const overtone = ctx.createOscillator();
  const gain = ctx.createGain();
  const overtoneGain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(freq, startTime);

  overtone.type = 'sine';
  overtone.frequency.setValueAtTime(freq * 2, startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(0.32, startTime + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.18, startTime + durationSec * 0.65);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec);

  overtoneGain.gain.setValueAtTime(0.001, startTime);
  overtoneGain.gain.exponentialRampToValueAtTime(0.08, startTime + 0.02);
  overtoneGain.gain.exponentialRampToValueAtTime(0.001, startTime + durationSec * 0.7);

  osc.connect(gain);
  overtone.connect(overtoneGain);
  overtoneGain.connect(gain);
  gain.connect(ctx.destination);

  activeOscillators.push(osc, overtone);
  osc.start(startTime);
  overtone.start(startTime);
  osc.stop(startTime + durationSec + 0.03);
  overtone.stop(startTime + durationSec + 0.03);
}

function playWoodblockBeat(
  ctx: AudioContext,
  startTime: number,
  accent = false,
): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  const baseFreq = accent ? 920 : 700;
  osc.frequency.setValueAtTime(baseFreq, startTime);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.62, startTime + 0.07);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(accent ? 0.45 : 0.28, startTime + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.11);

  osc.connect(gain);
  gain.connect(ctx.destination);

  activeOscillators.push(osc);
  osc.start(startTime);
  osc.stop(startTime + 0.13);
}

export function playAudioSpec(
  spec: AudioSpec,
  onComplete?: () => void,
): void {
  stopAudioPlayback();
  stopVictorySound();
  notifyQuestionAudioActive(true);
  const ctx = getAudioContext();
  const now = ctx.currentTime + 0.05;
  let totalSec = 0;

  if (spec.kind === 'single-note') {
    const dur = (spec.durationBeats ?? 1.5) * 0.65;
    playTone(ctx, PITCH_FREQUENCIES[spec.note], now, dur);
    totalSec = dur;
  } else if (spec.kind === 'pitch-direction') {
    const beatSec = 0.65;
    playTone(ctx, PITCH_FREQUENCIES[spec.notes[0]], now, beatSec * 0.92);
    playTone(ctx, PITCH_FREQUENCIES[spec.notes[1]], now + beatSec + 0.15, beatSec * 1.1);
    totalSec = beatSec * 2 + 0.25;
  } else if (spec.kind === 'melody') {
    const bpm = spec.tempoBpm ?? 92;
    const beatSec = 60 / bpm;
    let cursor = 0;
    for (const item of spec.notes) {
      const dur = item.beats * beatSec;
      playTone(ctx, PITCH_FREQUENCIES[item.pitch], now + cursor, Math.max(0.18, dur * 0.9));
      cursor += dur;
    }
    totalSec = cursor + 0.1;
  } else if (spec.kind === 'rhythm') {
    const bpm = spec.tempoBpm ?? 88;
    const beatSec = 60 / bpm;
    let cursor = 0;
    for (const beat of spec.beats) {
      playWoodblockBeat(ctx, now + cursor, beat.accent);
      cursor += beat.durationBeats * beatSec;
    }
    totalSec = cursor + 0.1;
  }

  const doneTimeout = window.setTimeout(() => {
    notifyQuestionAudioActive(false);
    onComplete?.();
  }, Math.ceil((totalSec + 0.12) * 1000));
  activeTimeouts.push(doneTimeout);
}

export function playFeedbackChime(
  isCorrect: boolean,
  onEnded?: () => void,
): void {
  try {
    stopAudioPlayback();
    stopVictorySound();
    const audio = new Audio(
      isCorrect ? AUDIO_EFFECT_URLS.correct : AUDIO_EFFECT_URLS.wrong,
    );
    activeFeedbackAudio = audio;
    notifyFeedbackAudioActive(true);
    let fired = false;
    const finish = () => {
      if (fired) return;
      fired = true;
      if (activeFeedbackAudio === audio) {
        activeFeedbackAudio = null;
      }
      notifyFeedbackAudioActive(false);
      onEnded?.();
    };
    audio.addEventListener('ended', finish, { once: true });
    audio.addEventListener('error', finish, { once: true });
    void audio.play().catch(() => {
      finish();
    });
  } catch {
    notifyFeedbackAudioActive(false);
    onEnded?.();
  }
}

export function playVictorySound(): void {
  try {
    stopAudioPlayback();
    stopVictorySound();
    const audio = new Audio(AUDIO_EFFECT_URLS.victory);
    activeVictoryAudio = audio;
    notifyVictoryAudioActive(true);
    const finish = () => {
      if (activeVictoryAudio === audio) {
        activeVictoryAudio = null;
      }
      notifyVictoryAudioActive(false);
    };
    audio.addEventListener('ended', finish, { once: true });
    audio.addEventListener('error', finish, { once: true });
    void audio.play().catch(() => {
      finish();
    });
  } catch {
    notifyVictoryAudioActive(false);
  }
}

export function playIntroFanfare(): void {
  try {
    stopAudioPlayback();
    stopVictorySound();
    const ctx = getAudioContext();
    const now = ctx.currentTime + 0.04;
    const notes = [
      { freq: 523.25, offset: 0, dur: 0.16 },
      { freq: 659.25, offset: 0.12, dur: 0.16 },
      { freq: 783.99, offset: 0.24, dur: 0.18 },
      { freq: 1046.5, offset: 0.38, dur: 0.42 },
    ];
    for (const item of notes) {
      playTone(ctx, item.freq, now + item.offset, item.dur);
    }
  } catch {
    // Ignore audio errors if blocked before interaction
  }
}
