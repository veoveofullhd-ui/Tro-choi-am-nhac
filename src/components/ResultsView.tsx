import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  History,
  Home,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Star,
  Target,
  Trophy,
  Volume2,
  XCircle,
} from 'lucide-react';
import type { MelodyQuestion, Question, QuizResult } from '../types/music';
import {
  stopVictorySound,
  subscribeVictoryAudioActive,
} from '../utils/audioSynth';
import { setBgmSceneAllowed, useMcVoiceEngine } from '../utils/mcVoiceEngine';
import {
  calculateScore10,
  formatDuration,
  formatScoreVi,
  getScoreClassificationRemark,
} from '../utils/quizEngine';

interface ResultsViewProps {
  result: QuizResult;
  allQuestions: Question[];
  allMelodyQuestions?: MelodyQuestion[];
  onRetrySame: () => void;
  onRetryWrong: () => void;
  onBackHome: () => void;
  onOpenHistory: () => void;
  onBackToTopics: () => void;
  onOpenVoiceSettings?: () => void;
}

const STAGE_IMAGE = '/src/assets/images/gameshow_stage_3d_1796346689145.jpg';
const MC_IMAGE = '/src/assets/images/gameshow_mc_character_1796346689208.jpg';

export function ResultsView({
  result,
  allQuestions,
  allMelodyQuestions = [],
  onRetrySame,
  onRetryWrong,
  onBackHome,
  onOpenHistory,
  onBackToTopics,
  onOpenVoiceSettings,
}: ResultsViewProps) {
  const [showFullBreakdown, setShowFullBreakdown] = useState(false);
  const [stageError, setStageError] = useState(false);
  const [mcError, setMcError] = useState(false);
  const breakdownRef = useRef<HTMLElement | null>(null);

  const { prefs, speaking, speakMcState, stopMcVoice } = useMcVoiceEngine();

  const questionMap = new Map(allQuestions.map((q) => [q.id, q]));
  const melodyMap = new Map(allMelodyQuestions.map((q) => [q.id, q]));

  const exactScore10 = calculateScore10(result.correctCount);
  const formattedScore = formatScoreVi(exactScore10);
  const remark = getScoreClassificationRemark(exactScore10);
  const isGreatScore = exactScore10 >= 7.0;
  const isMelodyMode = result.mode === 'melody';

  const resultVoiceState = isGreatScore ? 'high_score' : 'finish_game';

  const spokenScore = formattedScore.replace(',0', '').replace(',', ' phẩy ');
  const resultAnnouncementText = isGreatScore
    ? `Chúc mừng em đã hoàn thành ${result.totalQuestions} câu hỏi hôm nay! Em đã trả lời đúng ${result.correctCount} trên ${result.totalQuestions} câu, đạt ${spokenScore} trên 10 điểm! Xuất sắc lắm em ơi, cô rất tự hào về sự chăm chỉ và đôi tai âm nhạc của em. Cô cảm ơn em đã cùng tham gia sân chơi Em vui ôn tập Âm nhạc 4 nhé!`
    : `Chúc mừng em đã hoàn thành ${result.totalQuestions} câu hỏi hôm nay! Em đã trả lời đúng ${result.correctCount} trên ${result.totalQuestions} câu, đạt ${spokenScore} trên 10 điểm. Cô khen em đã cố gắng hết mình và cô cảm ơn em đã tham gia sân chơi âm nhạc hôm nay nhé!`;

  useEffect(() => {
    setBgmSceneAllowed(false);
    let wrapUpTimer: number | null = null;
    let spokeWrapUp = false;

    const triggerWrapUp = (delayMs: number) => {
      if (spokeWrapUp || !prefs.mcVoiceEnabled) return;
      if (wrapUpTimer !== null) {
        window.clearTimeout(wrapUpTimer);
      }
      wrapUpTimer = window.setTimeout(() => {
        if (spokeWrapUp) return;
        spokeWrapUp = true;
        void speakMcState(resultVoiceState, {
          customText: resultAnnouncementText,
        });
      }, delayMs);
    };

    const unsubscribeVictory = subscribeVictoryAudioActive((active) => {
      if (!active) {
        triggerWrapUp(320);
      }
    });

    // Safety fallback in case victory audio already ended before mount or failed to play
    triggerWrapUp(4800);

    return () => {
      unsubscribeVictory();
      if (wrapUpTimer !== null) {
        window.clearTimeout(wrapUpTimer);
      }
      stopVictorySound();
      stopMcVoice();
    };
    // Run once for this finished result screen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result.id]);

  const mouthScale = speaking.isSpeaking
    ? 0.35 + speaking.mouthLevel * 0.65
    : 0;

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (result.percentage / 100) * circumference;

  const correctBarPct =
    result.totalQuestions > 0
      ? Math.round((result.correctCount / result.totalQuestions) * 100)
      : 0;
  const wrongBarPct = 100 - correctBarPct;

  const handleToggleBreakdown = () => {
    setShowFullBreakdown(true);
    window.setTimeout(() => {
      breakdownRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
  };

  return (
    <main className="relative overflow-hidden mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* Gentle Floating Musical Notes & Stars */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden"
      >
        <span className="absolute top-6 left-[8%] text-3xl text-amber-400/75 animate-float-slow select-none">
          ★
        </span>
        <span className="absolute top-12 right-[10%] text-3xl text-sky-400/75 animate-float-drift select-none">
          ♫
        </span>
        <span className="absolute top-28 left-[88%] text-2xl text-rose-400/75 animate-float-slow select-none">
          ♬
        </span>
        <span className="absolute top-32 left-[4%] text-2xl text-violet-400/75 animate-float-drift select-none">
          ♪
        </span>
      </div>

      {/* Main Gameshow Victory Stage & Prominent Center Scoreboard */}
      <motion.section
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="relative overflow-hidden rounded-3xl border-4 border-amber-300 bg-gradient-to-br from-indigo-950 via-violet-900 to-sky-900 p-6 sm:p-8 text-white shadow-2xl space-y-7"
      >
        {/* Subtle Stage Image Banner Behind Header */}
        <div className="relative overflow-hidden rounded-2xl border-2 border-amber-300/60 bg-indigo-950/60">
          {!stageError && (
            <img
              src={STAGE_IMAGE}
              alt="Sân khấu âm nhạc 3D chúc mừng hoàn thành 20 câu hỏi"
              onError={() => setStageError(true)}
              className="h-44 sm:h-52 w-full object-cover opacity-55"
            />
          )}
          <div
            className={`${
              !stageError ? 'absolute inset-0' : 'py-8'
            } flex flex-col items-center justify-center bg-gradient-to-t from-indigo-950/90 via-indigo-950/55 to-transparent px-4 text-center space-y-2`}
          >
            <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-300/60 bg-amber-400/20 px-4 py-1 text-xs font-extrabold text-amber-200">
              <Trophy className="h-4 w-4 text-amber-300" aria-hidden="true" />
              <span>TỔNG KẾT LƯỢT CHƠI · {result.modeTitle}</span>
            </div>
            <h1 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-amber-200 drop-shadow">
              CHÚC MỪNG EM ĐÃ HOÀN THÀNH {result.totalQuestions} CÂU HỎI!
            </h1>
            <p className="text-xs sm:text-sm text-sky-100 max-w-2xl">
              “Em đã hoàn thành thử thách âm nhạc! Hãy tiếp tục luyện tập để khám phá thêm nhiều điều thú vị nhé!”
            </p>
          </div>
        </div>

        {/* Center Highlight: MC Character + Prominent Scoreboard */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          {/* MC Congratulating */}
          <div className="lg:col-span-4 flex flex-col items-center text-center rounded-3xl border border-white/20 bg-white/10 p-5 backdrop-blur-md space-y-3">
            <motion.div
              animate={
                speaking.isSpeaking
                  ? { y: [0, -2, 0], rotate: [-1, 1.5, -1] }
                  : { y: 0, rotate: 0 }
              }
              transition={{
                repeat: speaking.isSpeaking ? Infinity : 0,
                duration: 1.4,
                ease: 'easeInOut',
              }}
              className={`relative h-32 w-32 overflow-hidden rounded-3xl border-4 border-amber-300 bg-sky-100 shadow-lg ${
                speaking.isSpeaking ? 'ring-4 ring-amber-300/75' : ''
              }`}
            >
              {!mcError ? (
                <img
                  src={MC_IMAGE}
                  alt="Cô giáo Âm nhạc MC sân chơi chúc mừng em hoàn thành thử thách"
                  onError={() => setMcError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-sky-700">
                  <Sparkles className="h-12 w-12" />
                </div>
              )}
              {speaking.isSpeaking && (
                <div
                  aria-hidden="true"
                  className="absolute inset-x-2 bottom-2 flex h-4 items-end justify-center gap-1 rounded-xl bg-slate-950/65 px-2 py-0.5 backdrop-blur-xs"
                >
                  {[0.55, 0.9, 1.0, 0.85, 0.5].map((weight, i) => (
                    <span
                      key={i}
                      className="w-1 rounded-full bg-amber-300 transition-all duration-75"
                      style={{
                        height: `${Math.max(22, Math.round(mouthScale * weight * 100))}%`,
                      }}
                    />
                  ))}
                </div>
              )}
            </motion.div>
            <div className="flex items-center gap-1 text-amber-300">
              {[0, 1, 2].map((starIdx) => (
                <Star
                  key={starIdx}
                  className={`h-6 w-6 ${
                    exactScore10 >= 9.0 ||
                    (exactScore10 >= 7.0 && starIdx < 2) ||
                    (exactScore10 >= 5.0 && starIdx < 1)
                      ? 'fill-amber-400 text-amber-300'
                      : 'text-white/35'
                  }`}
                  aria-hidden="true"
                />
              ))}
            </div>
            <p className="font-display text-base font-bold text-amber-200">
              Cô giáo Âm nhạc · MC Sân chơi
            </p>
            <p className="text-sm text-sky-50 leading-relaxed">
              “
              {speaking.isSpeaking && speaking.currentLine
                ? speaking.currentLine
                : remark}
              ”
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  stopVictorySound();
                  if (speaking.isSpeaking) {
                    stopMcVoice();
                  } else {
                    void speakMcState(resultVoiceState, {
                      force: true,
                      customText: resultAnnouncementText,
                    });
                  }
                }}
                className="game-btn-3d inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-[0_2px_0_0_#b45309] hover:brightness-105"
              >
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {speaking.isSpeaking ? 'Dừng nói' : 'Nghe cô giáo chúc mừng'}
                </span>
              </button>
              {onOpenVoiceSettings && (
                <button
                  type="button"
                  onClick={onOpenVoiceSettings}
                  className="rounded-xl border border-white/25 bg-white/10 px-2.5 py-1.5 text-xs font-bold text-white hover:bg-white/20"
                  title="Cài đặt giọng MC & nhạc nền"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
          </div>

          {/* Center Scoreboard: KẾT QUẢ CỦA EM */}
          <div className="lg:col-span-8 rounded-3xl border-2 border-amber-300 bg-white p-6 sm:p-7 text-slate-900 shadow-xl space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                  Bảng tổng kết chính thức
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
                  KẾT QUẢ CỦA EM
                </h2>
              </div>

              <div className="flex items-center gap-3 rounded-2xl border-2 border-amber-300 bg-gradient-to-br from-amber-50 to-orange-50 px-5 py-3 shadow-sm">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 text-white shadow-sm">
                  {isGreatScore ? (
                    <Trophy className="h-6 w-6" />
                  ) : (
                    <Award className="h-6 w-6" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-slate-600">Tổng điểm</p>
                  <p className="font-display text-3xl sm:text-4xl font-extrabold text-orange-600 tabular-nums">
                    {formattedScore}/10
                  </p>
                </div>
              </div>
            </div>

            {/* Key Stats Grid */}
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5">
                <p className="text-xs font-semibold text-slate-500">Tổng số câu</p>
                <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 tabular-nums">
                  {result.totalQuestions}
                </p>
              </div>

              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3.5">
                <div className="flex items-center gap-1 text-xs font-bold text-emerald-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Số câu đúng</span>
                </div>
                <p className="mt-1 font-display text-2xl font-extrabold text-emerald-800 tabular-nums">
                  {result.correctCount}/{result.totalQuestions}
                </p>
              </div>

              <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3.5">
                <div className="flex items-center gap-1 text-xs font-bold text-amber-800">
                  <XCircle className="h-3.5 w-3.5" />
                  <span>Số câu sai</span>
                </div>
                <p className="mt-1 font-display text-2xl font-extrabold text-amber-900 tabular-nums">
                  {result.wrongCount}/{result.totalQuestions}
                </p>
              </div>

              <div className="rounded-2xl border border-violet-200 bg-violet-50 p-3.5">
                <div className="flex items-center gap-1 text-xs font-bold text-violet-700">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Thời gian</span>
                </div>
                <p className="mt-1 font-mono text-2xl font-extrabold text-violet-900 tabular-nums">
                  {formatDuration(result.durationSeconds)}
                </p>
              </div>
            </div>

            {/* Exact Formula & Classification */}
            <div className="rounded-2xl border border-sky-200 bg-sky-50/80 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm">
              <span className="font-semibold text-slate-700 tabular-nums">
                Quy tắc chấm: <strong>{result.correctCount}</strong> câu đúng ×{' '}
                <strong>0,5</strong> điểm ={' '}
                <strong className="text-sky-800">{formattedScore} / 10 điểm</strong>
              </span>
              <span className="font-bold text-indigo-700">{remark}</span>
            </div>

            {/* Action Controls (Section VIII) */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onRetrySame}
                className="game-btn-3d inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-sky-400 to-sky-600 px-5 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_0_#0369a1] hover:brightness-105 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" />
                <span>🔄 CHƠI LẠI</span>
              </button>

              <button
                type="button"
                onClick={onBackHome}
                className="game-btn-3d inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-emerald-400 to-teal-600 px-5 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_0_#047857] hover:brightness-105 whitespace-nowrap"
              >
                <Home className="h-4 w-4" />
                <span>🏠 VỀ MÀN HÌNH CHÍNH</span>
              </button>

              <button
                type="button"
                onClick={handleToggleBreakdown}
                className="game-btn-3d inline-flex items-center justify-center gap-2 rounded-2xl border-2 border-violet-300 bg-violet-50 px-5 py-3 text-sm font-extrabold text-violet-900 shadow-[0_4px_0_0_#ddd6fe] hover:bg-violet-100 whitespace-nowrap"
              >
                <BookOpen className="h-4 w-4 text-violet-700" />
                <span>📖 XEM LẠI KẾT QUẢ</span>
              </button>

              {result.wrongCount > 0 && (
                <button
                  type="button"
                  onClick={onRetryWrong}
                  className="game-btn-3d inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 px-4 py-3 text-sm font-bold text-white shadow-[0_4px_0_0_#c2410c] hover:brightness-105 whitespace-nowrap"
                >
                  <Target className="h-4 w-4" />
                  <span>Ôn câu sai ({result.wrongCount})</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.section>

      {/* Progress Chart & Weak Lessons */}
      <section className="rounded-3xl border-2 border-slate-200 bg-white/95 p-6 shadow-sm space-y-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-12 md:items-center">
          <div className="md:col-span-4 flex items-center gap-4">
            <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
              <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="10"
                />
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke={isGreatScore ? '#10b981' : '#0ea5e9'}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                />
              </svg>
              <span className="absolute font-display text-lg font-bold text-slate-900 tabular-nums">
                {result.percentage}%
              </span>
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900">Biểu đồ tỉ lệ đúng</p>
              <p className="text-xs text-slate-600">
                Điểm tối đa mỗi lượt chơi là 10,0 điểm (20 câu × 0,5 điểm)
              </p>
            </div>
          </div>

          <div className="md:col-span-8 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold">
              <span className="text-emerald-700 tabular-nums">
                Đúng: {result.correctCount} câu ({correctBarPct}%)
              </span>
              <span className="text-orange-700 tabular-nums">
                Sai: {result.wrongCount} câu ({wrongBarPct}%)
              </span>
            </div>
            <div className="flex h-4 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
                style={{ width: `${correctBarPct}%` }}
              />
              {wrongBarPct > 0 && (
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-orange-400 transition-all duration-500"
                  style={{ width: `${wrongBarPct}%` }}
                />
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-slate-600">
                {result.weakLessons.length === 0
                  ? 'Em đã trả lời chính xác toàn bộ các nội dung trong lượt chơi!'
                  : `Nội dung cần ôn lại: ${result.weakLessons.join(', ')}`}
              </span>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenHistory}
                  className="inline-flex items-center gap-1 font-bold text-sky-700 hover:underline"
                >
                  <History className="h-3.5 w-3.5" />
                  <span>Xem lịch sử điểm</span>
                </button>
                <button
                  type="button"
                  onClick={onBackToTopics}
                  className="font-bold text-violet-700 hover:underline"
                >
                  {isMelodyMode ? 'Nghe giai điệu' : 'Chọn chủ đề khác'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full 20-Question Answer Breakdown (toggled by 📖 XEM LẠI KẾT QUẢ or shown cleanly) */}
      <section
        ref={breakdownRef}
        className="rounded-3xl border-2 border-slate-200 bg-white/95 p-6 shadow-sm space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900">
              Bảng thống kê {result.answers.length} câu hỏi vừa hoàn thành
            </h2>
            <p className="text-xs text-slate-500">
              Mỗi câu đúng tính +0,5 điểm, câu sai 0 điểm. Tổng điểm: {formattedScore}/10.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowFullBreakdown((prev) => !prev)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            {showFullBreakdown
              ? 'Thu gọn bảng chi tiết'
              : `Mở toàn bộ ${result.answers.length} câu`}
          </button>
        </div>

        {(showFullBreakdown || result.wrongCount > 0) && (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold text-slate-600">
                <tr>
                  <th className="px-3 py-2.5">Câu</th>
                  <th className="px-3 py-2.5">Nội dung câu hỏi</th>
                  <th className="px-3 py-2.5">Em chọn</th>
                  <th className="px-3 py-2.5">Đáp án đúng</th>
                  <th className="px-3 py-2.5 text-right">Điểm</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {(showFullBreakdown
                  ? result.answers.map((ans, idx) => ({ ans, idx }))
                  : result.answers
                      .map((ans, idx) => ({ ans, idx }))
                      .filter(({ ans }) => !ans.isCorrect)
                ).map(({ ans, idx }) => {
                  const q = questionMap.get(ans.questionId);
                  const mq = melodyMap.get(ans.questionId);
                  const prompt = q
                    ? q.prompt
                    : mq
                      ? `[Nghe nhạc: ${mq.songTitle}] ${mq.question}`
                      : ans.questionId;
                  const chosen = q
                    ? q.options[ans.selectedOriginalIndex]
                    : mq
                      ? mq.options[ans.selectedOriginalIndex]
                      : '—';
                  const correct = q
                    ? q.options[q.correctIndex]
                    : mq
                      ? mq.options[mq.correctIndex]
                      : '—';
                  return (
                    <tr
                      key={`${ans.questionId}-${idx}`}
                      className={ans.isCorrect ? 'bg-emerald-50/30' : 'bg-amber-50/40'}
                    >
                      <td className="px-3 py-3 font-mono font-bold text-slate-700 tabular-nums">
                        {idx + 1}/20
                      </td>
                      <td className="px-3 py-3 font-medium text-slate-900 max-w-xs">
                        {prompt}
                      </td>
                      <td
                        className={`px-3 py-3 ${
                          ans.isCorrect
                            ? 'font-semibold text-emerald-700'
                            : 'text-orange-700'
                        }`}
                      >
                        {chosen}
                      </td>
                      <td className="px-3 py-3 font-semibold text-emerald-700">
                        {correct}
                      </td>
                      <td className="px-3 py-3 text-right font-mono font-bold tabular-nums">
                        {ans.isCorrect ? (
                          <span className="text-emerald-700">+0,5</span>
                        ) : (
                          <span className="text-slate-400">0,0</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
