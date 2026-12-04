import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  Music,
  Sparkles,
  Star,
} from 'lucide-react';
import type { QuizAttemptAnswer, QuizResult } from '../types/music';
import {
  playFeedbackChime,
  playVictorySound,
  stopAudioPlayback,
} from '../utils/audioSynth';
import { setBgmSceneAllowed } from '../utils/mcVoiceEngine';
import { getMelodyQuestionBackdrop } from '../utils/questionBackdrop';
import {
  calculateScore10,
  formatDuration,
  formatScoreVi,
  QUESTIONS_PER_ROUND,
  type ShuffledMelodyQuestion,
} from '../utils/quizEngine';
import { MelodyAudioPlayer } from './MelodyAudioPlayer';
import { MusicMascot, type MascotMood } from './MusicMascot';
import { QuestionStageBackdrop } from './visuals/QuestionStageBackdrop';

interface MelodyQuizViewProps {
  modeTitle: string;
  questions: ShuffledMelodyQuestion[];
  maxListens: number | null;
  onFinish: (result: QuizResult) => void;
  onExit: () => void;
  onOpenAudioManager: () => void;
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

const MELODY_TYPE_LABEL: Record<string, string> = {
  listen_song_title: 'Nghe giai điệu – Chọn tên bài hát',
  listen_next_lyric: 'Nghe giai điệu – Chọn lời ca tiếp theo',
  listen_fill_blank: 'Nghe giai điệu – Điền từ còn thiếu',
  listen_content: 'Nghe giai điệu – Nhận biết nội dung bài hát',
};

const CONFETTI_PARTICLES = [
  { tx: '-68px', ty: '-54px', rot: '-130deg', color: '#facc15', sym: '♪' },
  { tx: '-30px', ty: '-78px', rot: '105deg', color: '#38bdf8', sym: '★' },
  { tx: '16px', ty: '-82px', rot: '-75deg', color: '#fb7185', sym: '♫' },
  { tx: '60px', ty: '-62px', rot: '145deg', color: '#14b8a6', sym: '★' },
  { tx: '82px', ty: '-40px', rot: '185deg', color: '#a855f7', sym: '♬' },
];

export function MelodyQuizView({
  modeTitle,
  questions,
  maxListens,
  onFinish,
  onExit,
  onOpenAudioManager,
}: MelodyQuizViewProps) {
  const roundQuestions = questions.slice(0, QUESTIONS_PER_ROUND);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedDisplayedIdx, setSelectedDisplayedIdx] = useState<number | null>(
    null,
  );
  const [answers, setAnswers] = useState<QuizAttemptAnswer[]>([]);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);

  const scoredIdsRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setBgmSceneAllowed(false);
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => {
      window.clearInterval(timer);
      stopAudioPlayback();
    };
  }, []);

  useEffect(() => {
    stopAudioPlayback();
    setIsAudioPlaying(false);
  }, [currentIndex]);

  const currentItem = roundQuestions[currentIndex];
  const backdropSpec = useMemo(
    () => (currentItem ? getMelodyQuestionBackdrop(currentItem.question) : null),
    [currentItem],
  );

  if (
    !currentItem ||
    !backdropSpec ||
    roundQuestions.length !== QUESTIONS_PER_ROUND
  ) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-3xl border-2 border-amber-300 bg-white p-6 text-center shadow-lg space-y-4">
          <AlertTriangle className="h-10 w-10 text-amber-500 mx-auto" />
          <h2 className="font-display text-xl font-bold text-slate-900">
            Ngân hàng nghe giai điệu chưa đủ 20 câu hợp lệ
          </h2>
          <p className="text-sm text-slate-600">
            Mỗi lượt chơi chuẩn cần đủ 20 câu hỏi không trùng lặp. Em có thể chọn chế độ Tổng hợp 20 câu hoặc nhờ giáo viên bổ sung thêm câu hỏi nghe nhạc.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="game-btn-3d rounded-2xl bg-violet-600 px-5 py-2.5 text-sm font-bold text-white"
          >
            Quay lại
          </button>
        </div>
      </main>
    );
  }

  const { question, shuffledOptions, indexMap, correctDisplayedIndex } =
    currentItem;
  const hasMissingData =
    !question.audioFile.trim() ||
    !question.lyrics.trim() ||
    !question.songTitle.trim();

  const displayQuestionNum = Math.min(QUESTIONS_PER_ROUND, currentIndex + 1);
  const formattedQuestionNum = String(displayQuestionNum).padStart(2, '0');
  const hasAnswered = selectedDisplayedIdx !== null;
  const isCorrect =
    hasAnswered && selectedDisplayedIdx === correctDisplayedIndex;
  const correctSoFar = answers.filter((a) => a.isCorrect).length;
  const liveScore10 = calculateScore10(correctSoFar);
  const completedCount = Math.min(
    QUESTIONS_PER_ROUND,
    currentIndex + (hasAnswered ? 1 : 0),
  );
  const progressPercent = Math.round(
    (completedCount / QUESTIONS_PER_ROUND) * 100,
  );

  const effectiveMaxListens =
    question.maxListens !== null ? question.maxListens : maxListens;

  const mascotMood: MascotMood = hasAnswered
    ? isCorrect
      ? 'celebrating'
      : 'encouraging'
    : isAudioPlaying
      ? 'cheering'
      : 'happy';

  const mascotMessage = hasAnswered
    ? isCorrect
      ? 'Hoan hô! Em vừa được cộng +0,5 điểm cho câu trả lời chính xác!'
      : 'Em hãy lắng nghe lại giai điệu nhé! Đáp án đúng và lời ca SGK đã được hiển thị bên trên.'
    : isAudioPlaying
      ? 'Đang phát giai điệu bài hát… Em hãy lắng nghe thật chăm chú theo nhịp nhé!'
      : 'Bấm nút Play để nghe giai điệu bài hát, sau đó chọn đáp án A, B, C hoặc D nhé!';

  const handleSelectOption = (displayedIdx: number) => {
    if (hasAnswered || hasMissingData) return;
    if (scoredIdsRef.current.has(question.id)) return;
    if (answers.some((a) => a.questionId === question.id)) return;

    scoredIdsRef.current.add(question.id);
    setSelectedDisplayedIdx(displayedIdx);

    const correct = displayedIdx === correctDisplayedIndex;
    playFeedbackChime(correct);

    const selectedOriginalIndex = indexMap[displayedIdx];
    const nextAnswer: QuizAttemptAnswer = {
      questionId: question.id,
      selectedOriginalIndex,
      correctOriginalIndex: question.correctIndex,
      isCorrect: correct,
    };
    setAnswers((prev) => [...prev, nextAnswer]);
  };

  const handleNext = () => {
    if (!hasAnswered && !hasMissingData) return;
    if (currentIndex + 1 < QUESTIONS_PER_ROUND) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedDisplayedIdx(null);
      return;
    }

    stopAudioPlayback();
    playVictorySound();
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const totalQuestions = QUESTIONS_PER_ROUND;
    const wrongCount = totalQuestions - correctCount;
    const percentage = Math.round((correctCount / totalQuestions) * 100);
    const score10 = calculateScore10(correctCount);

    const weakSet = new Set<string>();
    answers.forEach((ans, idx) => {
      if (!ans.isCorrect && roundQuestions[idx]) {
        weakSet.add(`Bài hát: ${roundQuestions[idx].question.songTitle}`);
      }
    });

    const result: QuizResult = {
      id: `res-mel-${Date.now()}`,
      mode: 'melody',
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

  return (
    <QuestionStageBackdrop spec={backdropSpec}>
      <main className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-8 space-y-5">
        {/* Top Game HUD */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-white/95 bg-white/90 px-4 py-3 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={() => {
              stopAudioPlayback();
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
              <span className="rounded-lg bg-violet-100 px-2 py-0.5 font-mono font-extrabold text-violet-800 tabular-nums">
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

          <div className="relative flex items-center">
            <motion.div
              key={correctSoFar}
              initial={{ scale: correctSoFar > 0 ? 1.14 : 1 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 18 }}
              className="flex items-center gap-2 rounded-2xl border-2 border-amber-300 bg-gradient-to-r from-amber-50 to-yellow-50 px-3.5 py-2 text-xs sm:text-sm font-extrabold text-amber-950 shadow-[0_3px_0_0_#fcd34d] tabular-nums"
            >
              <Star className="h-4 w-4 sm:h-5 sm:w-5 fill-amber-400 text-amber-500" aria-hidden="true" />
              <span>ĐIỂM HIỆN TẠI: {formatScoreVi(liveScore10)} / 10</span>
            </motion.div>

            <AnimatePresence>
              {hasAnswered && isCorrect && (
                <motion.span
                  key={`mel-gain-${currentIndex}`}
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

        {/* 20-Star Progress Strip */}
        <div className="rounded-2xl border border-white/90 bg-white/85 px-4 py-3 shadow-xs backdrop-blur-sm space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold text-slate-700">
            <span>Tiến trình lượt chơi: Câu {displayQuestionNum}/20</span>
            <span className="text-emerald-700 tabular-nums">
              Đúng: {correctSoFar} · Đã xong: {answers.length}/20
            </span>
          </div>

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
                      ? 'bg-violet-100 ring-2 ring-violet-400 scale-110'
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
                            ? 'fill-violet-300 text-violet-600'
                            : 'text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                </div>
              );
            })}
          </div>

          <div className="relative pt-0.5">
            <div
              className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 shadow-inner"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-sky-500 to-amber-400 transition-all duration-300"
                style={{ width: `${Math.max(4, progressPercent)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Melody Question Card */}
        <AnimatePresence mode="wait">
          <motion.section
            key={question.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className={`relative rounded-3xl border-2 bg-white/95 p-5 sm:p-8 shadow-xl backdrop-blur-md space-y-6 ${backdropSpec.cardBorderClass}`}
          >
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

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-600">
                {MELODY_TYPE_LABEL[question.type]} · {question.sgkPage}
              </span>
              <span
                className={`rounded-lg px-2.5 py-0.5 text-[11px] font-bold ${backdropSpec.badgeBgClass} ${backdropSpec.badgeTextClass}`}
              >
                {backdropSpec.sceneLabel}
              </span>
            </div>

            {hasMissingData ? (
              <div className="rounded-2xl border-2 border-amber-300 bg-amber-50 p-5 space-y-3">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="h-6 w-6 text-amber-600 shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-display text-base font-bold text-amber-950">
                      Thiếu dữ liệu file âm thanh hoặc lời bài hát
                    </p>
                    <p className="text-sm text-amber-900">
                      Câu hỏi này chưa có đủ file âm thanh, tên bài hát hoặc lời
                      ca xác nhận từ SGK. Vui lòng bổ sung dữ liệu trong mục Quản
                      lý file âm thanh.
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
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
                  <div className="md:col-span-4 flex flex-col items-center justify-center rounded-2xl border-2 border-slate-100 bg-slate-50/70 p-2.5">
                    <img
                      src={question.imageSrc}
                      alt={question.imageAlt}
                      referrerPolicy="no-referrer"
                      className="max-h-40 w-full rounded-xl object-contain"
                    />
                    <p className="mt-1.5 text-center text-[11px] font-semibold text-slate-500">
                      Minh họa chủ đề SGK Âm nhạc 4
                    </p>
                  </div>

                  <div className="md:col-span-8">
                    <MelodyAudioPlayer
                      key={question.id}
                      audioUrl={question.audioFile}
                      durationHintSeconds={question.durationSeconds}
                      maxListens={effectiveMaxListens}
                      onPlayStateChange={setIsAudioPlaying}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
                    <span className="mr-2 inline-flex h-7 items-center justify-center rounded-lg bg-violet-100 px-2.5 text-sm font-bold text-violet-800 align-middle">
                      Câu {displayQuestionNum}/20
                    </span>
                    {question.question}
                  </h2>

                  {question.lyricPrompt && (
                    <div className="rounded-2xl border-2 border-violet-200 bg-violet-50/70 px-5 py-3.5 text-center">
                      <p className="font-display text-base sm:text-lg font-bold text-violet-950">
                        {question.lyricPrompt}
                      </p>
                    </div>
                  )}
                </div>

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
                          'border-rose-400 bg-rose-50 text-rose-950 shadow-[0_3px_0_0_#fda4af]';
                        badgeStyle = 'bg-rose-500 text-white';
                      } else {
                        cardStyle =
                          'border-slate-200 bg-slate-50/70 text-slate-400 shadow-none';
                        badgeStyle = 'bg-slate-100 text-slate-400';
                      }
                    }

                    return (
                      <motion.button
                        key={`${question.id}-${idx}`}
                        type="button"
                        initial={{ opacity: 0, y: 8 }}
                        animate={
                          hasAnswered && isSelected && !isOptionCorrect
                            ? { opacity: 1, y: 0, x: [0, -6, 6, -3, 3, 0] }
                            : { opacity: 1, y: 0, x: 0 }
                        }
                        transition={{ duration: 0.28 }}
                        onClick={() => handleSelectOption(idx)}
                        disabled={hasAnswered}
                        className={`group flex items-start justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-all duration-150 min-h-[60px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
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

                {hasAnswered && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className={`rounded-2xl border-2 p-4 sm:p-5 space-y-4 ${
                      isCorrect
                        ? 'border-emerald-300 bg-gradient-to-r from-emerald-50 to-teal-50/80'
                        : 'border-rose-200 bg-gradient-to-r from-rose-50/80 to-amber-50/70'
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
                              isCorrect ? 'text-emerald-900' : 'text-rose-900'
                            }`}
                          >
                            {isCorrect
                              ? 'CHÍNH XÁC! EM ĐƯỢC CỘNG 0,5 ĐIỂM!'
                              : 'Em hãy lắng nghe lại giai điệu nhé! (+0 điểm)'}
                          </p>
                          {isCorrect && (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                              Giỏi lắm! +0,5 điểm
                            </span>
                          )}
                        </div>

                        {!isCorrect && (
                          <p className="text-sm font-bold text-emerald-800">
                            Đáp án đúng là {OPTION_LETTERS[correctDisplayedIndex]}: “
                            {shuffledOptions[correctDisplayedIndex]}”
                          </p>
                        )}

                        <p className="text-sm text-slate-700 leading-relaxed">
                          {question.explanation}
                        </p>

                        <div className="rounded-xl border border-slate-200/80 bg-white/80 px-3.5 py-2.5 text-xs text-slate-700">
                          <p className="font-bold text-slate-900 flex items-center gap-1.5">
                            <Music className="h-3.5 w-3.5 text-sky-600" />
                            <span>
                              Lời bài hát “{question.songTitle}” ({question.author}):
                            </span>
                          </p>
                          <p className="mt-1 italic leading-relaxed">
                            “{question.lyrics}”
                          </p>
                        </div>

                        <p className="text-xs font-medium text-slate-500">
                          Nguồn: {question.source} · Mã câu: {question.id}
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

        <MusicMascot mood={mascotMood} message={mascotMessage} compact />
      </main>
    </QuestionStageBackdrop>
  );
}
