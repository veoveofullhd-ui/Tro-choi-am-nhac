export type ThemeId =
  | 'chu-de-1'
  | 'chu-de-2'
  | 'chu-de-3'
  | 'chu-de-4'
  | 'on-tap-hki';

export type QuestionType = 'text' | 'image' | 'audio' | 'combined';

export type NotePitch =
  | 'C4'
  | 'D4'
  | 'E4'
  | 'F4'
  | 'G4'
  | 'A4'
  | 'B4'
  | 'C5';

export type VisualSpec = {
  kind: 'sgk-image';
  src: string;
  alt: string;
  caption?: string;
  pointerXPercent?: number;
  pointerLabel?: string;
};

export type AudioSpec =
  | {
      kind: 'single-note';
      note: NotePitch;
      durationBeats?: number;
      label?: string;
    }
  | {
      kind: 'pitch-direction';
      notes: [NotePitch, NotePitch];
      label?: string;
    }
  | {
      kind: 'melody';
      notes: { pitch: NotePitch; beats: number }[];
      tempoBpm?: number;
      label?: string;
    }
  | {
      kind: 'rhythm';
      beats: { durationBeats: number; accent?: boolean }[];
      tempoBpm?: number;
      label?: string;
    };

export type VerificationStatus = 'verified-kntt' | 'needs-pdf-check';

export interface Question {
  id: string;
  themeId: ThemeId;
  lessonId: string;
  lessonTitle: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  sgkPage: string;
  type: QuestionType;
  visual?: VisualSpec;
  audio?: AudioSpec;
  verificationStatus: VerificationStatus;
  verificationNote?: string;
  isCustom?: boolean;
  requiresAudio?: boolean;
  backgroundMusic?: boolean;
  audioFile?: string;
}

export interface LessonInfo {
  id: string;
  title: string;
  category:
    | 'Hát'
    | 'Lí thuyết âm nhạc'
    | 'Đọc nhạc'
    | 'Nhạc cụ'
    | 'Thường thức âm nhạc'
    | 'Nghe nhạc'
    | 'Vận dụng – Sáng tạo'
    | 'Ôn tập';
  sgkPage: string;
  summary: string;
}

export interface ThemeInfo {
  id: ThemeId;
  title: string;
  subtitle: string;
  sgkPages: string;
  coverImage: string;
  accentColor: string;
  lessons: LessonInfo[];
}

export interface QuizAttemptAnswer {
  questionId: string;
  selectedOriginalIndex: number;
  correctOriginalIndex: number;
  isCorrect: boolean;
}

export interface QuizResult {
  id: string;
  mode: 'topic' | 'lesson' | 'quick' | 'exam' | 'wrong-review' | 'melody';
  modeTitle: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  percentage: number;
  score10: number;
  durationSeconds: number;
  completedAt: string;
  answers: QuizAttemptAnswer[];
  weakLessons: string[];
}

export type MelodyQuestionType =
  | 'listen_song_title'
  | 'listen_next_lyric'
  | 'listen_fill_blank'
  | 'listen_content';

export interface MelodyQuestion {
  id: string;
  type: MelodyQuestionType;
  themeId: ThemeId;
  lessonId: string;
  songTitle: string;
  author: string;
  audioFile: string;
  audioFileName: string;
  imageSrc: string;
  imageAlt: string;
  question: string;
  lyricPrompt?: string;
  lyrics: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  correctAnswer: string;
  explanation: string;
  source: string;
  sgkPage: string;
  durationSeconds: number;
  maxListens: number | null;
  isCustom?: boolean;
  requiresAudio?: boolean;
  backgroundMusic?: boolean;
}

export interface PendingAudioFile {
  id: string;
  fileName: string;
  audioUrl: string;
  durationSeconds: number;
  addedAt: string;
  note?: string;
}

export type AppView =
  | 'intro'
  | 'rules'
  | 'home'
  | 'topics'
  | 'quiz'
  | 'results'
  | 'history'
  | 'verification'
  | 'melody-hub'
  | 'melody-quiz'
  | 'audio-manager';

export type UnifiedQuizItem =
  | {
      kind: 'standard';
      id: string;
      lessonTitle: string;
      requiresAudio: boolean;
      backgroundMusic: boolean;
      question: Question;
    }
  | {
      kind: 'melody';
      id: string;
      lessonTitle: string;
      requiresAudio: boolean;
      backgroundMusic: boolean;
      question: MelodyQuestion;
    };

export interface InsufficientPoolNotice {
  modeTitle: string;
  availableCount: number;
  requiredCount: number;
  kind: 'standard' | 'melody' | 'wrong-review';
  supplementActionLabel: string;
  onSupplementRound: () => void;
  manageTargetView: 'verification' | 'audio-manager';
  manageButtonLabel: string;
}

