import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Music,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import type { QuizAttemptAnswer, QuizResult } from '../types/music';
import {
  playAudioSpec,
  playFeedbackChime,
  playVictorySound,
  stopAudioPlayback,
} from '../utils/audioSynth';
import {
  getMelodyQuestionBackdrop,
  getQuestionBackdrop,
} from '../utils/questionBackdrop';
import {
  calculateScore10,
  formatDuration,
  formatScoreVi,
  QUESTIONS_PER_ROUND,
  type ShuffledUnifiedItem,
} from '../utils/quizEngine';
import type { McGesture, McVoiceState } from '../data/mcVoiceScripts';
import { setBgmSceneAllowed, useMcVoiceEngine } from '../utils/mcVoiceEngine';
import { McAvatar } from './McAvatar';
import { MelodyAudioPlayer } from './MelodyAudioPlayer';
import { QuestionStageBackdrop } from './visuals/QuestionStageBackdrop';
import { QuestionVisual } from './visuals/QuestionVisual';

interface QuizViewProps {
  mode: 'topic' | 'lesson' | 'quick' | 'exam' | 'wrong-review' | 'melody';
  modeTitle: string;
  items: ShuffledUnifiedItem[];
  maxListens: number | null;
  onFinish: (result: QuizResult) => void;
  onExit: () => void;
  onOpenAudioManager: () => void;
  onOpenVoiceSettings?: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const OPTION_SYMBOLS = ['𝄞', '♫', '♩', '♬'] as const;

const OPTION_THEMES = [
  {
    card: 'border-sky-200 bg-white text-slate-800 shadow-[0_4px_0_0_#bae6fd] hover:border-sky-400 hover:bg-sky-50/70',
    badge: 'bg-sky-100 text-sky-800',
    noteColor: 'text-sky-400',
  },
  {
    card: 'border-violet-200 bg-white text-slate-800 shadow-[0_4px_0_0_#ddd6fe] hover:border-violet-400 hover:bg-violet-50/70',
    badge: 'bg-violet-100 text-violet-800',
    noteColor: 'text-violet-400',
  },
  {
    card: 'border-rose-200 bg-white text-slate-800 shadow-[0_4px_0_0_#fecdd3] hover:border-rose-400 hover:bg-rose-50/70',
    badge: 'bg-rose-100 text-rose-800',
    noteColor: 'text-rose-400',
  },
  {
    card: 'border-teal-200 bg-white text-slate-800 shadow-[0_4px_0_0_#99f6e4] hover:border-teal-400 hover:bg-teal-50/70',
    badge: 'bg-teal-100 text-teal-800',
    noteColor: 'text-teal-500',
  },
] as const;

const ENCOURAGEMENT_PHRASES = [
  'Giỏi lắm! +0,5 điểm',
  'Em thật tuyệt! +0,5 điểm',
  'Chuẩn xác rồi! +0,5 điểm',
  'Tiếp tục phát huy nhé! +0,5 điểm',
];

const TYPE_LABEL: Record<string, string> = {
  text: 'Nhận biết kiến thức',
  image: 'Nhận biết qua hình ảnh',
  audio: 'Nghe và cảm nhận âm nhạc',
  combined: 'Kết hợp hình ảnh và âm thanh',
};

const MELODY_TYPE_LABEL: Record<string, string> = {
  listen_song_title: 'Nghe giai điệu – Chọn tên bài hát',
  listen_next_lyric: 'Nghe giai điệu – Chọn lời ca tiếp theo',
  listen_fill_blank: 'Nghe giai điệu – Điền từ còn thiếu',
  listen_content: 'Nghe giai điệu – Nhận biết nội dung bài hát',
};

const CONFETTI_PARTICLES = [
  { tx: '-72px', ty: '-58px', rot: '-140deg', color: '#facc15', sym: '♪' },
  { tx: '-36px', ty: '-82px', rot: '110deg', color: '#38bdf8', sym: '★' },
  { tx: '12px', ty: '-86px', rot: '-80deg', color: '#fb7185', sym: '♫' },
  { tx: '58px', ty: '-68px', rot: '150deg', color: '#14b8a6', sym: '★' },
  { tx: '84px', ty: '-44px', rot: '190deg', color: '#a855f7', sym: '♬' },
  { tx: '-54px', ty: '-36px', rot: '-60deg', color: '#fb923c', sym: '•' },
  { tx: '42px', ty: '-38px', rot: '85deg', color: '#22c55e', sym: '•' },
];

export function QuizView({
  mode,
  modeTitle,
  items,
  maxListens,
  onFinish,
  onExit,
  onOpenAudioManager,
  onOpenVoiceSettings,
}: QuizViewProps) {
  const roundItems = items.slice(0, QUESTIONS_PER_ROUND);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedDisplayedIdx, setSelectedDisplayedIdx] = useState<number | null>(
    null,
  );
  const [answers, setAnswers] = useState<QuizAttemptAnswer[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [scoreGainTick, setScoreGainTick] = useState(0);

  const { prefs, speakMcState, stopMcVoice } = useMcVoiceEngine();

  // Strict ref lock preventing duplicate scoring on rapid double-clicks & cross-question voice bleed
  const scoredQuestionIdsRef = useRef<Set<string>>(new Set());
  const activeQuestionIdRef = useRef<string>('');
  const questionTimersRef = useRef<number[]>([]);
  const melodyCueCountRef = useRef<number>(0);

  const currentItem = roundItems[currentIndex];
  activeQuestionIdRef.current = currentItem?.id ?? '';

  const clearQuestionVoiceTimers = () => {
    questionTimersRef.current.forEach((t) => window.clearTimeout(t));
    questionTimersRef.current = [];
  };

  useEffect(() => {
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      window.clearInterval(timer);
      clearQuestionVoiceTimers();
      stopAudioPlayback();
      stopMcVoice();
    };
  }, [stopMcVoice]);

  useEffect(() => {
    clearQuestionVoiceTimers();
    stopAudioPlayback();
    stopMcVoice();
    setIsPlayingAudio(false);

    if (!currentItem) return;

    const itemRequiresAudio = Boolean(
      currentItem.requiresAudio ||
        currentItem.kind === 'melody' ||
        currentItem.data.question.audio ||
        currentItem.data.question.type === 'audio',
    );
    // Immediately turn OFF background music for audio-required questions; allow softly for knowledge questions
    setBgmSceneAllowed(!itemRequiresAudio);

    if (!prefs.mcVoiceEnabled) return;
    const itemId = currentItem.id;
    const qNumber = currentIndex + 1;
    const rawPrompt =
      currentItem.kind === 'standard'
        ? currentItem.data.question.prompt
        : currentItem.data.question.question;
    const cleanPrompt = rawPrompt.replace(/_{2,}/g, ' chỗ trống ').trim();

    const buildQuestionSpeech = (): { state: McVoiceState; text: string } => {
      if (currentIndex === 0) {
        if (itemRequiresAudio) {
          return {
            state: 'listen_music',
            text: `Chúng ta cùng bắt đầu lượt chơi nhé! Câu một: ${cleanPrompt}. Các em hãy bấm nút phát nhạc, lắng nghe thật chăm chú rồi chọn đáp án đúng nha.`,
          };
        }
        return {
          state: 'intro_game',
          text: `Chúng ta cùng bắt đầu lượt chơi nhé! Câu một: ${cleanPrompt}. Các em hãy đọc thật kĩ rồi chọn một đáp án mà mình cho là đúng nhé!`,
        };
      }

      if (itemRequiresAudio) {
        const cueIdx = melodyCueCountRef.current;
        melodyCueCountRef.current += 1;
        const listenTransitions = [
          `Câu ${qNumber}: ${cleanPrompt}. Các em hãy bấm phát nhạc và lắng nghe giai điệu thật chăm chú nhé.`,
          `Mình cùng đến với câu ${qNumber}: ${cleanPrompt}. Các em nghe giai điệu rồi chọn đáp án đúng nha.`,
          `Câu ${qNumber}: ${cleanPrompt}. Bây giờ, các em hãy lắng nghe thật tinh tế giai điệu này nhé.`,
        ];
        return {
          state: 'listen_music',
          text: listenTransitions[cueIdx % listenTransitions.length],
        };
      }

      const standardTransitions = [
        `Câu tiếp theo nhé. Câu ${qNumber}: ${cleanPrompt}`,
        `Mình cùng đến với câu ${qNumber} nào. ${cleanPrompt}`,
        `Câu ${qNumber}: ${cleanPrompt}. Các em hãy đọc thật kĩ để chọn đáp án đúng nhé.`,
        `Cùng khám phá câu ${qNumber} nha các em. ${cleanPrompt}`,
      ];
      const text =
        standardTransitions[currentIndex % standardTransitions.length];
      const state: McVoiceState =
        currentIndex === 6 ? 'curiosity' : 'focus_question';
      return { state, text };
    };

    const { state: questionVoiceState, text: questionSpeechText } =
      buildQuestionSpeech();

    const speakTimer = window.setTimeout(() => {
      if (activeQuestionIdRef.current !== itemId) return;
      void speakMcState(questionVoiceState, {
        customText: questionSpeechText.slice(0, 820),
      });
    }, 480);
    questionTimersRef.current.push(speakTimer);

    // Gentle reminder after 28s idle when student hasn't answered yet
    const reminderTimer = window.setTimeout(() => {
      if (
        activeQuestionIdRef.current !== itemId ||
        scoredQuestionIdsRef.current.has(itemId)
      ) {
        return;
      }
      void speakMcState('gentle_reminder');
    }, 28000);
    questionTimersRef.current.push(reminderTimer);

    return () => {
      clearQuestionVoiceTimers();
    };
    // Intentionally trigger per question transition
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex]);

  const backdropSpec = useMemo(() => {
    if (!currentItem) return null;
    return currentItem.kind === 'standard'
      ? getQuestionBackdrop(currentItem.data.question)
      : getMelodyQuestionBackdrop(currentItem.data.question);
  }, [currentItem]);

  if (!currentItem || !backdropSpec || roundItems.length !== QUESTIONS_PER_ROUND) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-3xl border-2 border-amber-300 bg-white p-6 text-center shadow-lg space-y-4">
          <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto" />
          <h2 className="font-display text-xl font-bold text-slate-900">
            Ngân hàng câu hỏi chưa đủ 20 câu hợp lệ
          </h2>
          <p className="text-sm text-slate-600">
            Theo quy định mới, mỗi lượt chơi cần đủ 20 câu hỏi không trùng lặp từ SGK.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="game-btn-3d rounded-2xl bg-sky-600 px-5 py-2.5 text-sm font-bold text-white"
          >
            Quay lại
          </button>
        </div>
      </main>
    );
  }

  const displayQuestionNum = Math.min(QUESTIONS_PER_ROUND, currentIndex + 1);
  const formattedQuestionNum = String(displayQuestionNum).padStart(2, '0');
  const hasAnswered = selectedDisplayedIdx !== null;
  const correctDisplayedIndex = currentItem.data.correctDisplayedIndex;
  const shuffledOptions = currentItem.data.shuffledOptions;
  const indexMap = currentItem.data.indexMap;
  const isCorrect =
    hasAnswered && selectedDisplayedIdx === correctDisplayedIndex;

  // Exact scoring formula: 0.5 pt per correct answer, max 10.0
  const correctSoFar = answers.filter((a) => a.isCorrect).length;
  const liveScore10 = calculateScore10(correctSoFar);
  const completedCount = Math.min(
    QUESTIONS_PER_ROUND,
    currentIndex + (hasAnswered ? 1 : 0),
  );
  const progressPercent = Math.round(
    (completedCount / QUESTIONS_PER_ROUND) * 100,
  );

  const praiseLine =
    ENCOURAGEMENT_PHRASES[currentIndex % ENCOURAGEMENT_PHRASES.length];

  const isMelodyItem = currentItem.kind === 'melody';
  const melodyQ = isMelodyItem ? currentItem.data.question : null;
  const standardQ = !isMelodyItem ? currentItem.data.question : null;

  const hasMissingMelodyData = Boolean(
    melodyQ &&
      (!melodyQ.audioFile.trim() ||
        !melodyQ.lyrics.trim() ||
        !melodyQ.songTitle.trim()),
  );

  const mcFallbackGesture: McGesture = hasAnswered
    ? isCorrect
      ? 'praise'
      : 'encourage'
    : isPlayingAudio || isMelodyItem
      ? 'listen'
      : standardQ?.audio
        ? 'listen'
        : 'focus';

  const mcReplayState: McVoiceState = hasAnswered
    ? isCorrect
      ? 'praise_correct'
      : 'encourage_wrong'
    : isMelodyItem || standardQ?.audio
      ? 'listen_music'
      : 'focus_question';

  const mascotMessage = hasAnswered
    ? isCorrect
      ? 'Đúng rồi em ơi! Cô rất vui vì em đã trả lời chính xác và ghi thêm 0,5 điểm!'
      : 'Chưa đúng rồi em nhé... Không sao đâu, mình cùng đọc lại giải thích từ sách giáo khoa nhé!'
    : isMelodyItem
      ? isPlayingAudio
        ? 'Giai điệu đang phát rồi, các em hãy lắng nghe thật chăm chú nhé!'
        : 'Các em bấm nút Phát nhạc để nghe giai điệu bài hát, rồi chọn đáp án đúng nhé!'
      : standardQ?.audio
        ? 'Các em hãy bấm nút Phát âm thanh, lắng nghe thật kĩ rồi chọn đáp án đúng nhé!'
        : 'Các em hãy đọc thật kĩ câu hỏi... rồi chọn đáp án mà mình cho là đúng nhé!';

  const rawPromptText = standardQ
    ? standardQ.prompt
    : melodyQ
      ? melodyQ.question
      : '';
  const spokenQuestionPrompt = rawPromptText.replace(/_{2,}/g, ' chỗ trống ').trim();
  const mcReplayCustomText = hasAnswered
    ? `${mascotMessage} ${standardQ ? standardQ.explanation : melodyQ?.explanation ?? ''}`.slice(0, 820)
    : `Câu ${displayQuestionNum}: ${spokenQuestionPrompt}. ${mascotMessage}`.slice(0, 820);

  const handleSelectOption = (displayedIdx: number) => {
    if (hasAnswered || hasMissingMelodyData) return;
    if (scoredQuestionIdsRef.current.has(currentItem.id)) return;
    if (answers.some((a) => a.questionId === currentItem.id)) return;

    clearQuestionVoiceTimers();
    stopMcVoice();

    scoredQuestionIdsRef.current.add(currentItem.id);
    setSelectedDisplayedIdx(displayedIdx);

    const questionIdAtSelection = currentItem.id;
    const correct = displayedIdx === correctDisplayedIndex;
    playFeedbackChime(correct, () => {
      if (activeQuestionIdRef.current !== questionIdAtSelection) return;
      if (prefs.mcVoiceEnabled) {
        void speakMcState(correct ? 'praise_correct' : 'encourage_wrong');
      }
    });
    if (correct) {
      setScoreGainTick((t) => t + 1);
    }

    const selectedOriginalIndex = indexMap[displayedIdx];
    const correctOriginalIndex = currentItem.data.question.correctIndex;

    const nextAnswer: QuizAttemptAnswer = {
      questionId: currentItem.id,
      selectedOriginalIndex,
      correctOriginalIndex,
      isCorrect: correct,
    };
    setAnswers((prev) => [...prev, nextAnswer]);
  };

  const handleNext = () => {
    if (!hasAnswered && !hasMissingMelodyData) return;
    clearQuestionVoiceTimers();
    stopMcVoice();
    if (currentIndex + 1 < QUESTIONS_PER_ROUND) {
      const nextItem = roundItems[currentIndex + 1];
      const nextRequiresAudio = Boolean(
        nextItem?.requiresAudio ||
          nextItem?.kind === 'melody' ||
          nextItem?.data.question.audio ||
          nextItem?.data.question.type === 'audio',
      );
      setBgmSceneAllowed(!nextRequiresAudio);
      setCurrentIndex((prev) => prev + 1);
      setSelectedDisplayedIdx(null);
      return;
    }

    // Question 20 finished -> disable quiz BGM first so Chiến Thắng.mp3 never overlaps BGM
    setBgmSceneAllowed(false);
    stopAudioPlayback();
    playVictorySound();
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const totalQuestions = QUESTIONS_PER_ROUND;
    const wrongCount = totalQuestions - correctCount;
    const percentage = Math.round((correctCount / totalQuestions) * 100);
    const score10 = calculateScore10(correctCount);

    const weakSet = new Set<string>();
    answers.forEach((ans, idx) => {
      if (!ans.isCorrect && roundItems[idx]) {
        weakSet.add(roundItems[idx].lessonTitle);
      }
    });

    const result: QuizResult = {
      id: `res-${Date.now()}`,
      mode,
      modeTitle,
      totalQuestions,
      correctCount,
      wrongCount,
      percentage,
      score10,
      durationSeconds: elapsedSeconds,
      completedAt: new Date().toISOString(),
      answers,
      weakLessons: Array.from(weakSet),
    };
    onFinish(result);
  };

  const handlePlayStandardAudio = () => {
    if (!standardQ?.audio) return;
    clearQuestionVoiceTimers();
    stopMcVoice();
    setIsPlayingAudio(true);
    playAudioSpec(standardQ.audio, () => setIsPlayingAudio(false));
  };

  const transitionInitial =
    backdropSpec.transitionKind === 'slide-down'
      ? { opacity: 0, y: -18 }
      : backdropSpec.transitionKind === 'wave-in'
        ? { opacity: 0, x: 20 }
        : backdropSpec.transitionKind === 'note-pop'
          ? { opacity: 0, scale: 0.96, y: 10 }
          : { opacity: 0, y: 18 };

  const effectiveMaxListens =
    melodyQ && melodyQ.maxListens !== null ? melodyQ.maxListens : maxListens;

  return (
    <QuestionStageBackdrop spec={backdropSpec}>
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 space-y-5">
        {/* Top Game HUD Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-white/95 bg-white/90 px-4 py-3 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              clearQuestionVoiceTimers();
              stopAudioPlayback();
              stopMcVoice();
              onExit();
            }}
            className="game-btn-3d inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 shadow-[0_2px_0_0_#cbd5e1] hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Thoát</span>
          </button>

          <div className="text-center">
            <p className="text-xs sm:text-sm font-bold text-slate-900">
              {modeTitle}
            </p>
            <div className="mt-0.5 flex flex-wrap items-center justify-center gap-2 text-xs text-slate-600">
              <span className="rounded-lg bg-sky-100 px-2 py-0.5 font-mono font-extrabold text-sky-800 tabular-nums">
                CÂU {formattedQuestionNum} / 20
              </span>
              <span className="font-mono text-slate-500 tabular-nums">
                (Câu {displayQuestionNum}/20)
              </span>
              <span>·</span>
              <span className="font-mono font-semibold text-slate-800 tabular-nums">
                {formatDuration(elapsedSeconds)}
              </span>
            </div>
          </div>

          {/* Live Scoreboard: ĐIỂM HIỆN TẠI: X,X / 10 */}
          <div className="relative flex items-center">
            <motion.div
              key={correctSoFar}
              initial={{ scale: correctSoFar > 0 ? 1.14 : 1 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              className="flex items-center gap-2 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-50 px-3.5 py-2 text-xs sm:text-sm font-extrabold text-amber-950 shadow-[0_3px_0_0_#fcd34d] tabular-nums"
            >
              <Star
                className={`h-4 w-4 sm:h-5 sm:w-5 fill-amber-400 text-amber-500 ${
                  scoreGainTick > 0 ? 'drop-shadow-[0_0_6px_rgba(245,158,11,0.7)]' : ''
                }`}
                aria-hidden="true"
              />
              <span>ĐIỂM HIỆN TẠI: {formatScoreVi(liveScore10)} / 10</span>
            </motion.div>

            {/* Non-blocking gentle +0,5 note pop */}
            <AnimatePresence>
              {hasAnswered && isCorrect && (
                <motion.span
                  key={`gain-${currentIndex}`}
                  initial={{ opacity: 0, y: 6, scale: 0.85 }}
                  animate={{ opacity: 1, y: -18, scale: 1 }}
                  exit={{ opacity: 0, y: -28 }}
                  transition={{ duration: 0.7 }}
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 right-2 rounded-lg bg-emerald-500 px-2 py-0.5 text-[11px] font-extrabold text-white shadow-sm"
                >
                  +0,5 ♪
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* 20-Star Musical Progress Strip & Bar */}
        <div className="rounded-2xl border border-white/90 bg-white/85 px-4 py-3 shadow-xs backdrop-blur-sm space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span>Tiến trình lượt chơi: Câu {displayQuestionNum}/20</span>
            <span className="text-emerald-700 tabular-nums">
              Đúng: {correctSoFar} · Đã xong: {answers.length}/20
            </span>
          </div>

          {/* 20 Stars Row */}
          <div
            className="grid grid-cols-10 sm:grid-cols-[repeat(20,minmax(0,1fr))] gap-1 items-center"
            aria-label={`Tiến trình ${displayQuestionNum} trên 20 câu hỏi`}
          >
            {Array.from({ length: QUESTIONS_PER_ROUND }).map((_, idx) => {
              const ans = answers[idx];
              const isCurrent = idx === currentIndex;
              return (
                <div
                  key={idx}
                  title={`Câu ${idx + 1}/20`}
                  className={`flex h-6 items-center justify-center rounded-lg transition-all ${
                    isCurrent
                      ? 'bg-sky-100 ring-2 ring-sky-400 scale-110'
                      : ans?.isCorrect
                        ? 'bg-amber-50'
                        : ans && !ans.isCorrect
                          ? 'bg-orange-50'
                          : 'bg-slate-50'
                  }`}
                >
                  <Star
                    className={`h-3.5 w-3.5 ${
                      ans?.isCorrect
                        ? 'fill-amber-400 text-amber-500'
                        : ans && !ans.isCorrect
                          ? 'fill-orange-200 text-orange-400'
                          : isCurrent
                            ? 'fill-sky-300 text-sky-600'
                            : 'text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              );
            })}
          </div>

          {/* Smooth Progress Bar */}
          <div className="relative pt-0.5">
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 shadow-inner"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-sky-400 via-violet-500 to-amber-400 transition-all duration-300"
                style={{ width: `${Math.max(4, progressPercent)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Question Quest Card */}
        <AnimatePresence mode="wait">
          <motion.section
            key={currentItem.id}
            initial={transitionInitial}
            animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={`relative rounded-3xl border-2 bg-white/95 p-5 sm:p-8 shadow-xl backdrop-blur-md space-y-6 ${backdropSpec.cardBorderClass}`}
          >
            {/* Correct Answer Celebration Burst (non-blocking) */}
            {hasAnswered && isCorrect && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-6 z-20 flex justify-center overflow-visible"
              >
                <div className="relative">
                  {CONFETTI_PARTICLES.map((p, idx) => (
                    <span
                      key={idx}
                      className="animate-confetti-pop absolute left-0 top-0 text-lg font-bold"
                      style={
                        {
                          color: p.color,
                          '--tx': p.tx,
                          '--ty': p.ty,
                          '--rot': p.rot,
                        } as React.CSSProperties
                      }
                    >
                      {p.sym}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Header Context */}
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-slate-500">
                  {standardQ
                    ? `${standardQ.lessonTitle} · ${TYPE_LABEL[standardQ.type]} · ${standardQ.sgkPage}`
                    : melodyQ
                      ? `${MELODY_TYPE_LABEL[melodyQ.type]} · ${melodyQ.sgkPage}`
                      : ''}
                </span>
                <span
                  className={`rounded-lg px-2.5 py-0.5 text-[11px] font-bold ${backdropSpec.badgeBgClass} ${backdropSpec.badgeTextClass}`}
                >
                  {backdropSpec.sceneLabel}
                </span>
              </div>

              {standardQ && (
                <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                  <span className="mr-2 inline-flex h-7 items-center justify-center rounded-lg bg-sky-100 px-2.5 text-sm font-bold text-sky-800 align-middle">
                    Câu {displayQuestionNum}/20
                  </span>
                  {standardQ.prompt}
                </h2>
              )}
            </div>

            {/* Missing Melody Data Guard */}
            {hasMissingMelodyData && melodyQ ? (
              <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 space-y-3">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-display text-base font-bold text-amber-950">
                      Thiếu dữ liệu file âm thanh hoặc lời bài hát
                    </p>
                    <p className="text-sm text-amber-900">
                      Câu hỏi này chưa có đủ dữ liệu xác thực từ SGK. Vui lòng kiểm tra mục Quản lý file âm thanh.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 justify-end">
                  <button
                    type="button"
                    onClick={onOpenAudioManager}
                    className="rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
                  >
                    Mở Quản lý file âm thanh
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50"
                  >
                    Bỏ qua câu này
                  </button>
                </div>
              </div>
            ) : (
              <>
                {/* Standard Visual Stage */}
                {standardQ?.visual && (
                  <div className="flex justify-center rounded-2xl border-2 border-slate-100 bg-white p-4 sm:p-5 shadow-xs">
                    <QuestionVisual visual={standardQ.visual} />
                  </div>
                )}

                {/* Standard Audio Stage */}
                {standardQ?.audio && (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border-2 border-sky-200 bg-gradient-to-r from-sky-50 to-violet-50 p-4">
                    <div className="space-y-0.5">
                      <p className="text-sm font-bold text-slate-900">
                        {standardQ.audio.label ?? 'Nghe âm thanh minh họa'}
                      </p>
                      <p className="text-xs text-slate-600">
                        Âm thanh mô phỏng cao độ và tiết tấu phục vụ ôn tập lí thuyết.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={handlePlayStandardAudio}
                        className="game-btn-3d inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-sky-400 to-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_0_#0369a1] hover:brightness-105 whitespace-nowrap"
                      >
                        {isPlayingAudio ? (
                          <>
                            <RotateCcw className="h-4 w-4 animate-spin" />
                            <span>Đang phát...</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="h-4 w-4" />
                            <span>Phát âm thanh / Nghe lại</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Melody Audio Stage + Song Prompt */}
                {melodyQ && (
                  <>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
                      <div className="md:col-span-4 flex flex-col items-center justify-center rounded-2xl border-2 border-slate-100 bg-slate-50/70 p-2.5">
                        <img
                          src={melodyQ.imageSrc}
                          alt={melodyQ.imageAlt}
                          referrerPolicy="no-referrer"
                          className="max-h-40 w-full rounded-xl object-contain"
                        />
                        <p className="mt-1.5 text-center text-[11px] font-semibold text-slate-500">
                          Minh họa chủ đề SGK Âm nhạc 4
                        </p>
                      </div>

                      <div className="md:col-span-8">
                        <MelodyAudioPlayer
                          key={melodyQ.id}
                          audioUrl={melodyQ.audioFile}
                          durationHintSeconds={melodyQ.durationSeconds}
                          maxListens={effectiveMaxListens}
                          onPlayStateChange={(playing) => {
                            if (playing) {
                              clearQuestionVoiceTimers();
                              stopMcVoice();
                            }
                            setIsPlayingAudio(playing);
                          }}
                        />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                        <span className="mr-2 inline-flex h-7 items-center justify-center rounded-lg bg-violet-100 px-2.5 text-sm font-bold text-violet-800 align-middle">
                          Câu {displayQuestionNum}/20
                        </span>
                        {melodyQ.question}
                      </h2>

                      {melodyQ.lyricPrompt && (
                        <div className="rounded-2xl border-2 border-violet-200 bg-violet-50/70 px-5 py-3.5 text-center">
                          <p className="font-display text-base sm:text-lg font-bold text-violet-950">
                            {melodyQ.lyricPrompt}
                          </p>
                        </div>
                      )}
                    </div>
                  </>
                )}

                {/* 4 Tactile 3D Answer Cards */}
                <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {shuffledOptions.map((optionText, idx) => {
                    const letter = OPTION_LETTERS[idx];
                    const symbol = OPTION_SYMBOLS[idx];
                    const theme = OPTION_THEMES[idx];
                    const isSelected = selectedDisplayedIdx === idx;
                    const isOptionCorrect = idx === correctDisplayedIndex;

                    let cardStyle: string = theme.card;
                    let badgeStyle: string = theme.badge;

                    if (hasAnswered) {
                      if (isOptionCorrect) {
                        cardStyle =
                          'border-emerald-500 bg-emerald-50 text-emerald-950 font-bold shadow-[0_4px_0_0_#10b981] ring-2 ring-emerald-200';
                        badgeStyle = 'bg-emerald-600 text-white';
                      } else if (isSelected) {
                        cardStyle =
                          'border-orange-400 bg-orange-50 text-orange-950 shadow-[0_3px_0_0_#fb923c]';
                        badgeStyle = 'bg-orange-500 text-white';
                      } else {
                        cardStyle =
                          'border-slate-200 bg-slate-50/70 text-slate-400 shadow-none';
                        badgeStyle = 'bg-slate-100 text-slate-400';
                      }
                    }

                    return (
                      <motion.button
                        key={`${currentItem.id}-${idx}`}
                        type="button"
                        initial={{ opacity: 0, y: 10 }}
                        animate={
                          hasAnswered && isSelected && !isOptionCorrect
                            ? { opacity: 1, y: 0, x: [0, -7, 7, -4, 4, 0] }
                            : { opacity: 1, y: 0, x: 0 }
                        }
                        transition={{
                          duration:
                            hasAnswered && isSelected && !isOptionCorrect
                              ? 0.35
                              : 0.25,
                          delay: hasAnswered ? 0 : idx * 0.04,
                        }}
                        onClick={() => handleSelectOption(idx)}
                        disabled={hasAnswered}
                        className={`group flex items-start justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all duration-150 min-h-[60px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                          !hasAnswered
                            ? 'hover:-translate-y-0.5 hover:scale-[1.02] active:translate-y-0.5'
                            : 'cursor-default'
                        } ${cardStyle}`}
                      >
                        <div className="flex items-start gap-3">
                          <span
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-bold shadow-xs ${badgeStyle}`}
                          >
                            {letter}
                          </span>
                          <span className="text-sm sm:text-base leading-snug pt-0.5">
                            {optionText}
                          </span>
                        </div>
                        <span
                          aria-hidden="true"
                          className={`text-sm font-bold pt-1 shrink-0 ${
                            hasAnswered ? 'opacity-30' : theme.noteColor
                          }`}
                        >
                          {symbol}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                {/* Immediate Educational Feedback Banner */}
                {hasAnswered && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className={`rounded-2xl border-2 p-4 sm:p-5 space-y-4 ${
                      isCorrect
                        ? 'border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50/80'
                        : 'border-amber-300 bg-gradient-to-r from-amber-50 to-orange-50/80'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {isCorrect ? (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500 text-white shadow-sm">
                          <CheckCircle2 className="h-6 w-6" />
                        </span>
                      ) : (
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-white shadow-sm">
                          <Lightbulb className="h-6 w-6" />
                        </span>
                      )}

                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p
                            className={`font-display text-base sm:text-lg font-bold ${
                              isCorrect ? 'text-emerald-900' : 'text-amber-950'
                            }`}
                          >
                            {isCorrect
                              ? 'CHÍNH XÁC! EM ĐƯỢC CỘNG 0,5 ĐIỂM!'
                              : 'CHƯA CHÍNH XÁC! (+0 ĐIỂM) EM HÃY XEM LỜI GIẢI THÍCH NHÉ!'}
                          </p>
                          {isCorrect && (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                              {praiseLine}
                            </span>
                          )}
                        </div>

                        {!isCorrect && (
                          <p className="text-sm font-semibold text-emerald-800">
                            Đáp án đúng là {OPTION_LETTERS[correctDisplayedIndex]}: “
                            {shuffledOptions[correctDisplayedIndex]}”
                          </p>
                        )}

                        <p className="text-sm text-slate-700 leading-relaxed">
                          {standardQ ? standardQ.explanation : melodyQ?.explanation}
                        </p>

                        {melodyQ && (
                          <div className="rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-xs text-slate-700">
                            <p className="font-bold text-slate-900 flex items-center gap-1.5">
                              <Music className="h-3.5 w-3.5 text-sky-600" />
                              <span>
                                Lời bài hát “{melodyQ.songTitle}” ({melodyQ.author}):
                              </span>
                            </p>
                            <p className="mt-1 italic leading-relaxed">
                              “{melodyQ.lyrics}”
                            </p>
                          </div>
                        )}

                        <p className="text-xs font-medium text-slate-500">
                          Tham chiếu SGK Âm nhạc 4 – Kết nối tri thức:{' '}
                          {standardQ ? standardQ.sgkPage : melodyQ?.sgkPage} · Mã câu:{' '}
                          {currentItem.id}
                        </p>
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleNext}
                        className={`game-btn-3d inline-flex items-center gap-2 rounded-2xl px-6 py-3 text-sm font-bold text-white whitespace-nowrap ${
                          isCorrect
                            ? 'bg-gradient-to-b from-emerald-400 to-emerald-600 shadow-[0_4px_0_0_#047857]'
                            : 'bg-gradient-to-b from-sky-400 to-sky-600 shadow-[0_4px_0_0_#0369a1]'
                        }`}
                      >
                        <span>
                          {currentIndex + 1 < QUESTIONS_PER_ROUND
                            ? `TIẾP TỤC (CÂU ${currentIndex + 2}/20)`
                            : 'HOÀN THÀNH – XEM KẾT QUẢ'}
                        </span>
                        <ArrowRight className="h-4 w-4" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </>
            )}
          </motion.section>
        </AnimatePresence>

        {/* Expressive Cô giáo Âm nhạc MC Companion Bar */}
        <McAvatar
          fallbackGesture={mcFallbackGesture}
          message={mascotMessage}
          replayState={mcReplayState}
          replayCustomText={mcReplayCustomText}
          compact
          onOpenSettings={onOpenVoiceSettings}
        />
      </main>
    </QuestionStageBackdrop>
  );
}
