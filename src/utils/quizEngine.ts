import type {
  MelodyQuestion,
  PendingAudioFile,
  Question,
  QuizResult,
  ThemeId,
  UnifiedQuizItem,
  VerificationStatus,
} from '../types/music';

export const QUESTIONS_PER_ROUND = 20;
export const POINTS_PER_CORRECT = 0.5;
export const MAX_ROUND_SCORE = 10;

export function calculateScore10(correctCount: number): number {
  const safeCorrect = Math.max(0, Math.floor(correctCount));
  return Math.min(
    MAX_ROUND_SCORE,
    Number((safeCorrect * POINTS_PER_CORRECT).toFixed(1)),
  );
}

export function formatScoreVi(score: number): string {
  const clamped = Math.min(MAX_ROUND_SCORE, Math.max(0, score));
  return clamped.toFixed(1).replace('.', ',');
}

export function getScoreClassificationRemark(score10: number): string {
  if (score10 >= 9.0) {
    return 'Xuất sắc! Em đã chinh phục sân chơi âm nhạc!';
  }
  if (score10 >= 7.0) {
    return 'Rất tốt! Em có kiến thức âm nhạc vững vàng!';
  }
  if (score10 >= 5.0) {
    return 'Khá tốt! Hãy tiếp tục luyện tập nhé!';
  }
  return 'Cố gắng thêm nhé! Em có thể chơi lại để tiến bộ hơn!';
}

export interface ShuffledQuestion {
  question: Question;
  shuffledOptions: string[];
  /** Maps displayed index (0..3) -> original index (0..3) */
  indexMap: number[];
  correctDisplayedIndex: number;
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function prepareShuffledQuestions(questions: Question[]): ShuffledQuestion[] {
  const ordered = shuffleArray(questions);
  return ordered.map((question) => {
    const indices = shuffleArray([0, 1, 2, 3]);
    const shuffledOptions = indices.map((origIdx) => question.options[origIdx]);
    const correctDisplayedIndex = indices.indexOf(question.correctIndex);
    return {
      question,
      shuffledOptions,
      indexMap: indices,
      correctDisplayedIndex,
    };
  });
}

/**
 * Generates a balanced End-of-Semester I test across Chủ đề 1–4 + Ôn tập HK I
 * without duplicate questions.
 */
export function buildBalancedHK1Exam(
  allQuestions: Question[],
  totalCount = 20,
): Question[] {
  const buckets: Record<ThemeId, Question[]> = {
    'chu-de-1': shuffleArray(allQuestions.filter((q) => q.themeId === 'chu-de-1')),
    'chu-de-2': shuffleArray(allQuestions.filter((q) => q.themeId === 'chu-de-2')),
    'chu-de-3': shuffleArray(allQuestions.filter((q) => q.themeId === 'chu-de-3')),
    'chu-de-4': shuffleArray(allQuestions.filter((q) => q.themeId === 'chu-de-4')),
    'on-tap-hki': shuffleArray(allQuestions.filter((q) => q.themeId === 'on-tap-hki')),
  };

  // Proportional quotas for 20 questions: 5 + 4 + 5 + 4 + 2 = 20
  const quotas: [ThemeId, number][] =
    totalCount <= 15
      ? [
          ['chu-de-1', 4],
          ['chu-de-2', 3],
          ['chu-de-3', 4],
          ['chu-de-4', 3],
          ['on-tap-hki', 1],
        ]
      : [
          ['chu-de-1', 5],
          ['chu-de-2', 4],
          ['chu-de-3', 5],
          ['chu-de-4', 4],
          ['on-tap-hki', 2],
        ];

  const selected: Question[] = [];
  const selectedIds = new Set<string>();

  for (const [themeId, quota] of quotas) {
    const pool = buckets[themeId];
    // Prefer a mix of image/audio/combined and text inside each theme
    const visualOrAudio = pool.filter((q) => q.type !== 'text');
    const textOnly = pool.filter((q) => q.type === 'text');
    const mixed: Question[] = [];
    let vi = 0;
    let ti = 0;
    while (mixed.length < quota && (vi < visualOrAudio.length || ti < textOnly.length)) {
      if (vi < visualOrAudio.length) {
        mixed.push(visualOrAudio[vi++]);
      }
      if (mixed.length < quota && ti < textOnly.length) {
        mixed.push(textOnly[ti++]);
      }
    }
    for (const q of mixed) {
      if (!selectedIds.has(q.id)) {
        selected.push(q);
        selectedIds.add(q.id);
      }
    }
  }

  if (selected.length < totalCount) {
    const remaining = shuffleArray(
      allQuestions.filter((q) => !selectedIds.has(q.id)),
    );
    for (const q of remaining) {
      if (selected.length >= totalCount) break;
      selected.push(q);
      selectedIds.add(q.id);
    }
  }

  return shuffleArray(selected);
}

const STORAGE_RESULTS_KEY = 'amnhac4_hki_results_v1';
const STORAGE_MISSED_KEY = 'amnhac4_hki_missed_ids_v1';
const STORAGE_VERIFICATION_KEY = 'amnhac4_hki_verification_v1';
const STORAGE_CUSTOM_QUESTIONS_KEY = 'amnhac4_hki_custom_questions_v1';

export function loadQuizResults(): QuizResult[] {
  try {
    const raw = localStorage.getItem(STORAGE_RESULTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveQuizResult(result: QuizResult): QuizResult[] {
  const existing = loadQuizResults();
  const updated = [result, ...existing].slice(0, 50);
  try {
    localStorage.setItem(STORAGE_RESULTS_KEY, JSON.stringify(updated));
  } catch {
    // Ignore quota errors
  }
  return updated;
}

export function clearQuizResults(): void {
  try {
    localStorage.removeItem(STORAGE_RESULTS_KEY);
    localStorage.removeItem(STORAGE_MISSED_KEY);
  } catch {
    // Ignore
  }
}

export function loadMissedQuestionIds(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_MISSED_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function updateMissedQuestionIds(
  correctIds: string[],
  wrongIds: string[],
): string[] {
  const current = new Set(loadMissedQuestionIds());
  for (const id of wrongIds) {
    current.add(id);
  }
  for (const id of correctIds) {
    current.delete(id);
  }
  const arr = Array.from(current);
  try {
    localStorage.setItem(STORAGE_MISSED_KEY, JSON.stringify(arr));
  } catch {
    // Ignore
  }
  return arr;
}

export function loadVerificationOverrides(): Record<string, VerificationStatus> {
  try {
    const raw = localStorage.getItem(STORAGE_VERIFICATION_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function saveVerificationOverrides(
  overrides: Record<string, VerificationStatus>,
): void {
  try {
    localStorage.setItem(STORAGE_VERIFICATION_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore
  }
}

export function classifyStandardQuestionAudio(q: Question): {
  requiresAudio: boolean;
  backgroundMusic: boolean;
  audioFile?: string;
} {
  const requiresAudio =
    Boolean(q.audio) ||
    q.type === 'audio' ||
    Boolean(q.audioFile?.trim()) ||
    q.requiresAudio === true;
  return {
    requiresAudio,
    backgroundMusic: !requiresAudio,
    ...(q.audioFile ? { audioFile: q.audioFile } : {}),
  };
}

export function classifyMelodyQuestionAudio(mq: MelodyQuestion): {
  requiresAudio: boolean;
  backgroundMusic: boolean;
  audioFile: string;
} {
  return {
    requiresAudio: true,
    backgroundMusic: false,
    audioFile: mq.audioFile,
  };
}

export function loadCustomQuestions(): Question[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_QUESTIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as Question[]).map((q) => ({
      ...q,
      ...classifyStandardQuestionAudio(q),
    }));
  } catch {
    return [];
  }
}

export function saveCustomQuestions(questions: Question[]): void {
  try {
    const normalized = questions.map((q) => ({
      ...q,
      ...classifyStandardQuestionAudio(q),
    }));
    localStorage.setItem(
      STORAGE_CUSTOM_QUESTIONS_KEY,
      JSON.stringify(normalized),
    );
  } catch {
    // Ignore
  }
}

export function formatDuration(seconds: number): string {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export interface ShuffledMelodyQuestion {
  question: MelodyQuestion;
  shuffledOptions: string[];
  indexMap: number[];
  correctDisplayedIndex: number;
}

export function prepareShuffledMelodyQuestions(
  questions: MelodyQuestion[],
): ShuffledMelodyQuestion[] {
  const ordered = shuffleArray(questions);
  return ordered.map((question) => {
    const indices = shuffleArray([0, 1, 2, 3]);
    const shuffledOptions = indices.map((origIdx) => question.options[origIdx]);
    const correctDisplayedIndex = indices.indexOf(question.correctIndex);
    return {
      question,
      shuffledOptions,
      indexMap: indices,
      correctDisplayedIndex,
    };
  });
}

export type ShuffledUnifiedItem =
  | {
      kind: 'standard';
      id: string;
      lessonTitle: string;
      requiresAudio: boolean;
      backgroundMusic: boolean;
      data: ShuffledQuestion;
    }
  | {
      kind: 'melody';
      id: string;
      lessonTitle: string;
      requiresAudio: boolean;
      backgroundMusic: boolean;
      data: ShuffledMelodyQuestion;
    };

export function toUnifiedStandard(q: Question): UnifiedQuizItem {
  const { requiresAudio, backgroundMusic } = classifyStandardQuestionAudio(q);
  return {
    kind: 'standard',
    id: q.id,
    lessonTitle: q.lessonTitle,
    requiresAudio,
    backgroundMusic,
    question: { ...q, requiresAudio, backgroundMusic },
  };
}

export function toUnifiedMelody(mq: MelodyQuestion): UnifiedQuizItem {
  return {
    kind: 'melody',
    id: mq.id,
    lessonTitle: `Nghe giai điệu: ${mq.songTitle}`,
    requiresAudio: true,
    backgroundMusic: false,
    question: { ...mq, requiresAudio: true, backgroundMusic: false },
  };
}

export function prepareUnifiedShuffledItems(
  items: UnifiedQuizItem[],
): ShuffledUnifiedItem[] {
  const ordered = shuffleArray(items).slice(0, QUESTIONS_PER_ROUND);
  return ordered.map((item) => {
    const indices = shuffleArray([0, 1, 2, 3]);
    if (item.kind === 'standard') {
      const { requiresAudio, backgroundMusic } =
        classifyStandardQuestionAudio(item.question);
      const shuffledOptions = indices.map(
        (origIdx) => item.question.options[origIdx],
      );
      const correctDisplayedIndex = indices.indexOf(item.question.correctIndex);
      return {
        kind: 'standard',
        id: item.id,
        lessonTitle: item.lessonTitle,
        requiresAudio,
        backgroundMusic,
        data: {
          question: { ...item.question, requiresAudio, backgroundMusic },
          shuffledOptions,
          indexMap: indices,
          correctDisplayedIndex,
        },
      };
    }
    const shuffledOptions = indices.map(
      (origIdx) => item.question.options[origIdx],
    );
    const correctDisplayedIndex = indices.indexOf(item.question.correctIndex);
    return {
      kind: 'melody',
      id: item.id,
      lessonTitle: item.lessonTitle,
      requiresAudio: true,
      backgroundMusic: false,
      data: {
        question: { ...item.question, requiresAudio: true, backgroundMusic: false },
        shuffledOptions,
        indexMap: indices,
        correctDisplayedIndex,
      },
    };
  });
}

/**
 * Builds a guaranteed 20-question non-duplicate round combining standard SGK questions
 * and valid melody questions from the existing bank.
 */
export function buildBalancedUnified20Round(
  allQuestions: Question[],
  allMelodyQuestions: MelodyQuestion[],
  options?: {
    themeId?: ThemeId;
    melodyTargetCount?: number;
  },
): UnifiedQuizItem[] {
  const targetMelody = options?.melodyTargetCount ?? 4;
  const themeId = options?.themeId;

  const validMelodyPool = allMelodyQuestions.filter(
    (m) => m.audioFile.trim() && m.lyrics.trim() && m.songTitle.trim(),
  );

  if (themeId) {
    const themeStandard = shuffleArray(
      allQuestions.filter((q) => q.themeId === themeId),
    );
    const themeMelody = shuffleArray(
      validMelodyPool.filter((m) => m.themeId === themeId),
    );
    const chosenMelody = themeMelody.slice(
      0,
      Math.min(targetMelody, themeMelody.length),
    );
    const neededStandard = QUESTIONS_PER_ROUND - chosenMelody.length;
    const chosenStandard = themeStandard.slice(0, neededStandard);

    const combined: UnifiedQuizItem[] = [
      ...chosenStandard.map(toUnifiedStandard),
      ...chosenMelody.map(toUnifiedMelody),
    ];

    if (combined.length < QUESTIONS_PER_ROUND) {
      const usedIds = new Set(combined.map((item) => item.id));
      const extraStandard = shuffleArray(
        allQuestions.filter((q) => !usedIds.has(q.id)),
      );
      for (const q of extraStandard) {
        if (combined.length >= QUESTIONS_PER_ROUND) break;
        combined.push(toUnifiedStandard(q));
      }
    }

    return shuffleArray(combined).slice(0, QUESTIONS_PER_ROUND);
  }

  // Full HK I round: take up to targetMelody distinct-song melody questions + balanced standard questions
  const shuffledMelodies = shuffleArray(validMelodyPool);
  const chosenMelodies: MelodyQuestion[] = [];
  const usedSongs = new Set<string>();
  for (const mq of shuffledMelodies) {
    if (chosenMelodies.length >= targetMelody) break;
    if (!usedSongs.has(mq.songTitle)) {
      chosenMelodies.push(mq);
      usedSongs.add(mq.songTitle);
    }
  }
  for (const mq of shuffledMelodies) {
    if (chosenMelodies.length >= targetMelody) break;
    if (!chosenMelodies.some((c) => c.id === mq.id)) {
      chosenMelodies.push(mq);
    }
  }

  const neededStandard = QUESTIONS_PER_ROUND - chosenMelodies.length;
  const chosenStandard = buildBalancedHK1Exam(allQuestions, neededStandard);

  return shuffleArray([
    ...chosenStandard.map(toUnifiedStandard),
    ...chosenMelodies.map(toUnifiedMelody),
  ]).slice(0, QUESTIONS_PER_ROUND);
}

const STORAGE_CUSTOM_MELODY_KEY = 'amnhac4_hki_custom_melody_v1';
const STORAGE_PENDING_AUDIO_KEY = 'amnhac4_hki_pending_audio_v1';

export function loadCustomMelodyQuestions(): MelodyQuestion[] {
  try {
    const raw = localStorage.getItem(STORAGE_CUSTOM_MELODY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return (parsed as MelodyQuestion[]).map((mq) => ({
      ...mq,
      requiresAudio: true,
      backgroundMusic: false,
    }));
  } catch {
    return [];
  }
}

export function saveCustomMelodyQuestions(questions: MelodyQuestion[]): void {
  try {
    const normalized = questions.map((mq) => ({
      ...mq,
      requiresAudio: true,
      backgroundMusic: false,
    }));
    localStorage.setItem(STORAGE_CUSTOM_MELODY_KEY, JSON.stringify(normalized));
  } catch {
    // Ignore quota errors
  }
}

export function loadPendingAudioFiles(): PendingAudioFile[] {
  try {
    const raw = localStorage.getItem(STORAGE_PENDING_AUDIO_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function savePendingAudioFiles(files: PendingAudioFile[]): void {
  try {
    localStorage.setItem(STORAGE_PENDING_AUDIO_KEY, JSON.stringify(files));
  } catch {
    // Ignore quota errors
  }
}

