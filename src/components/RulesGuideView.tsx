import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Home,
  Maximize2,
  Minimize2,
  Music,
  RotateCcw,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { stopAudioPlayback } from '../utils/audioSynth';
import { useMcVoiceEngine } from '../utils/mcVoiceEngine';
import { McAvatar } from './McAvatar';

interface RulesGuideViewProps {
  onEnterHome: () => void;
  onBackToIntro: () => void;
  onOpenVoiceSettings?: () => void;
}

interface RuleItem {
  number: number;
  title: string;
  body: string;
  spokenLine: string;
  accentBg: string;
  accentBorder: string;
  accentText: string;
  buttonGradient: string;
  buttonShadow: string;
}

const MC_IMAGE = '/src/assets/images/gameshow_mc_character_1796346689208.jpg';

const GAME_RULES: RuleItem[] = [
  {
    number: 1,
    title: 'Luật 1: SẴN SÀNG VÀO CUỘC',
    body: 'Em hãy chuẩn bị tinh thần thật vui vẻ, tập trung và sẵn sàng khám phá các thử thách âm nhạc!',
    spokenLine:
      'Bước một, sẵn sàng vào cuộc. Em hãy chuẩn bị tinh thần thật vui vẻ, tập trung và sẵn sàng khám phá các thử thách âm nhạc nhé!',
    accentBg: 'from-sky-50 via-white to-indigo-50',
    accentBorder: 'border-sky-300',
    accentText: 'text-sky-700',
    buttonGradient: 'from-sky-400 to-sky-600',
    buttonShadow: 'shadow-[0_4px_0_0_#0369a1]',
  },
  {
    number: 2,
    title: 'Luật 2: ĐỌC KĨ CÂU HỎI',
    body: 'Đọc kĩ câu hỏi trước khi lựa chọn đáp án.',
    spokenLine:
      'Bước hai, đọc kĩ câu hỏi. Các em nhớ đọc thật kĩ câu hỏi trước khi lựa chọn đáp án nha.',
    accentBg: 'from-violet-50 via-white to-purple-50',
    accentBorder: 'border-violet-300',
    accentText: 'text-violet-700',
    buttonGradient: 'from-violet-400 to-violet-600',
    buttonShadow: 'shadow-[0_4px_0_0_#6d28d9]',
  },
  {
    number: 3,
    title: 'Luật 3: LẮNG NGHE GIAI ĐIỆU',
    body: 'Ở phần nghe nhạc, em hãy bấm nút phát để lắng nghe giai điệu. Có thể nghe lại theo chức năng được thiết kế trong trò chơi.',
    spokenLine:
      'Bước ba, lắng nghe giai điệu. Ở phần nghe nhạc, em hãy bấm nút phát để lắng nghe thật chăm chú, và có thể nghe lại nếu cần nhé.',
    accentBg: 'from-rose-50 via-white to-pink-50',
    accentBorder: 'border-rose-300',
    accentText: 'text-rose-700',
    buttonGradient: 'from-rose-400 to-pink-600',
    buttonShadow: 'shadow-[0_4px_0_0_#be185d]',
  },
  {
    number: 4,
    title: 'Luật 4: CHỌN ĐÁP ÁN',
    body: 'Mỗi câu hỏi có 4 phương án. Em hãy chọn đáp án mà mình cho là đúng.',
    spokenLine:
      'Bước bốn, chọn đáp án. Mỗi câu hỏi có bốn phương án, em hãy chọn đáp án mà mình cho là đúng nhé!',
    accentBg: 'from-teal-50 via-white to-emerald-50',
    accentBorder: 'border-teal-300',
    accentText: 'text-teal-700',
    buttonGradient: 'from-teal-400 to-emerald-600',
    buttonShadow: 'shadow-[0_4px_0_0_#047857]',
  },
  {
    number: 5,
    title: 'Luật 5: TÍCH LŨY ĐIỂM',
    body: 'Mỗi câu trả lời đúng sẽ giúp em ghi thêm điểm theo hệ thống chấm điểm của trò chơi.',
    spokenLine:
      'Bước năm, tích lũy điểm. Mỗi câu trả lời đúng sẽ giúp em ghi thêm điểm vào bảng điểm của mình đấy.',
    accentBg: 'from-amber-50 via-white to-orange-50',
    accentBorder: 'border-amber-300',
    accentText: 'text-amber-700',
    buttonGradient: 'from-amber-400 to-orange-500',
    buttonShadow: 'shadow-[0_4px_0_0_#c2410c]',
  },
  {
    number: 6,
    title: 'Luật 6: HOÀN THÀNH THỬ THÁCH',
    body: 'Hoàn thành các câu hỏi, xem kết quả và tự hào về những kiến thức âm nhạc em đã khám phá!',
    spokenLine:
      'Bước sáu, hoàn thành thử thách. Khi hoàn thành hai mươi câu hỏi, các em sẽ được xem kết quả và tự hào về những kiến thức âm nhạc mình đã khám phá nhé!',
    accentBg: 'from-indigo-50 via-white to-amber-50',
    accentBorder: 'border-indigo-300',
    accentText: 'text-indigo-700',
    buttonGradient: 'from-indigo-500 to-purple-600',
    buttonShadow: 'shadow-[0_4px_0_0_#4338ca]',
  },
];

function RuleIllustration({ ruleNumber }: { ruleNumber: number }) {
  if (ruleNumber === 1) {
    return (
      <svg
        viewBox="0 0 260 190"
        className="h-44 w-full max-w-[260px] mx-auto drop-shadow-sm"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="stage1" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#6366f1" />
          </linearGradient>
        </defs>
        <ellipse cx="130" cy="158" rx="95" ry="20" fill="#bae6fd" />
        <ellipse cx="130" cy="152" rx="82" ry="15" fill="url(#stage1)" />
        {/* Cheerful student character */}
        <circle cx="130" cy="68" r="24" fill="#fde68a" stroke="#f59e0b" strokeWidth="3" />
        <circle cx="122" cy="66" r="3" fill="#1e293b" />
        <circle cx="138" cy="66" r="3" fill="#1e293b" />
        <path d="M121 76 Q130 84 139 76" fill="none" stroke="#be123c" strokeWidth="3" strokeLinecap="round" />
        {/* Backpack & shirt */}
        <rect x="108" y="92" width="44" height="44" rx="14" fill="#0ea5e9" />
        <rect x="97" y="96" width="12" height="34" rx="6" fill="#f97316" />
        <rect x="151" y="96" width="12" height="34" rx="6" fill="#f97316" />
        {/* Floating music notes */}
        <text x="42" y="55" fontSize="28" fill="#6366f1" fontWeight="bold">♫</text>
        <text x="195" y="50" fontSize="28" fill="#f59e0b" fontWeight="bold">𝄞</text>
        <text x="58" y="115" fontSize="22" fill="#ec4899" fontWeight="bold">♪</text>
        <text x="188" y="118" fontSize="22" fill="#10b981" fontWeight="bold">♬</text>
      </svg>
    );
  }

  if (ruleNumber === 2) {
    return (
      <svg
        viewBox="0 0 260 190"
        className="h-44 w-full max-w-[260px] mx-auto drop-shadow-sm"
        aria-hidden="true"
      >
        <rect x="35" y="24" width="190" height="122" rx="18" fill="#ffffff" stroke="#8b5cf6" strokeWidth="4" />
        <rect x="52" y="42" width="156" height="22" rx="8" fill="#ede9fe" />
        <rect x="52" y="76" width="120" height="12" rx="6" fill="#cbd5e1" />
        <rect x="52" y="98" width="96" height="12" rx="6" fill="#cbd5e1" />
        {/* Glowing magnifying glass */}
        <circle cx="176" cy="118" r="28" fill="#fef3c7" stroke="#f59e0b" strokeWidth="5" />
        <text x="167" y="128" fontSize="28" fontWeight="bold" fill="#7c3aed">?</text>
        <line x1="196" y1="138" x2="218" y2="160" stroke="#d97706" strokeWidth="8" strokeLinecap="round" />
      </svg>
    );
  }

  if (ruleNumber === 3) {
    return (
      <svg
        viewBox="0 0 260 190"
        className="h-44 w-full max-w-[260px] mx-auto drop-shadow-sm"
        aria-hidden="true"
      >
        {/* Soundwaves */}
        <circle cx="130" cy="94" r="68" fill="none" stroke="#fbcfe8" strokeWidth="4" strokeDasharray="8 6" />
        <circle cx="130" cy="94" r="52" fill="none" stroke="#f472b6" strokeWidth="4" />
        {/* Headphones */}
        <path d="M84 102 C84 62 176 62 176 102" fill="none" stroke="#ec4899" strokeWidth="10" strokeLinecap="round" />
        <rect x="70" y="92" width="22" height="42" rx="10" fill="#be185d" />
        <rect x="168" y="92" width="22" height="42" rx="10" fill="#be185d" />
        {/* Play badge */}
        <circle cx="130" cy="108" r="22" fill="#f43f5e" />
        <polygon points="124,97 143,108 124,119" fill="#ffffff" />
        <text x="36" y="48" fontSize="24" fill="#db2777" fontWeight="bold">♪</text>
        <text x="204" y="54" fontSize="26" fill="#7c3aed" fontWeight="bold">♫</text>
      </svg>
    );
  }

  if (ruleNumber === 4) {
    return (
      <svg
        viewBox="0 0 260 190"
        className="h-44 w-full max-w-[260px] mx-auto drop-shadow-sm"
        aria-hidden="true"
      >
        {/* 4 Answer tiles A B C D */}
        <rect x="34" y="26" width="90" height="54" rx="14" fill="#e0f2fe" stroke="#0284c7" strokeWidth="3" />
        <text x="68" y="61" fontSize="22" fontWeight="bold" fill="#0369a1">A</text>
        <rect x="136" y="26" width="90" height="54" rx="14" fill="#d1fae5" stroke="#059669" strokeWidth="4" />
        <text x="170" y="61" fontSize="22" fontWeight="bold" fill="#047857">B ✓</text>
        <rect x="34" y="94" width="90" height="54" rx="14" fill="#fef3c7" stroke="#d97706" strokeWidth="3" />
        <text x="68" y="129" fontSize="22" fontWeight="bold" fill="#b45309">C</text>
        <rect x="136" y="94" width="90" height="54" rx="14" fill="#fce7f3" stroke="#db2777" strokeWidth="3" />
        <text x="170" y="129" fontSize="22" fontWeight="bold" fill="#be185d">D</text>
        {/* Pointer badge */}
        <circle cx="212" cy="70" r="14" fill="#10b981" />
        <path d="M206 70 L210 75 L219 65" fill="none" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (ruleNumber === 5) {
    return (
      <svg
        viewBox="0 0 260 190"
        className="h-44 w-full max-w-[260px] mx-auto drop-shadow-sm"
        aria-hidden="true"
      >
        {/* Golden Stars & Score Board */}
        <rect x="44" y="34" width="172" height="114" rx="22" fill="#fffbeb" stroke="#f59e0b" strokeWidth="4" />
        <polygon points="90,52 96,67 112,68 99,78 103,94 90,85 77,94 81,78 68,68 84,67" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
        <polygon points="130,44 137,62 156,63 141,75 146,93 130,83 114,93 119,75 104,63 123,62" fill="#f59e0b" stroke="#b45309" strokeWidth="2" />
        <polygon points="170,52 176,67 192,68 179,78 183,94 170,85 157,94 161,78 148,68 164,67" fill="#fbbf24" stroke="#d97706" strokeWidth="2" />
        <rect x="68" y="108" width="124" height="22" rx="11" fill="#fde68a" />
        <text x="92" y="124" fontSize="14" fontWeight="bold" fill="#92400e">GHI ĐIỂM +</text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 260 190"
      className="h-44 w-full max-w-[260px] mx-auto drop-shadow-sm"
      aria-hidden="true"
    >
      {/* Golden Trophy & Fireworks */}
      <circle cx="54" cy="48" r="6" fill="#f43f5e" />
      <circle cx="208" cy="44" r="6" fill="#0ea5e9" />
      <circle cx="42" cy="112" r="5" fill="#fbbf24" />
      <circle cx="218" cy="106" r="5" fill="#10b981" />
      <path d="M92 40 H168 V82 C168 108 150 124 130 124 C110 124 92 108 92 82 Z" fill="#fbbf24" stroke="#d97706" strokeWidth="4" />
      <path d="M92 54 H72 C66 54 64 78 78 86 L92 88" fill="none" stroke="#d97706" strokeWidth="5" strokeLinecap="round" />
      <path d="M168 54 H188 C194 54 196 78 182 86 L168 88" fill="none" stroke="#d97706" strokeWidth="5" strokeLinecap="round" />
      <rect x="120" y="124" width="20" height="22" fill="#d97706" />
      <rect x="92" y="144" width="76" height="18" rx="6" fill="#92400e" />
      <text x="119" y="92" fontSize="28" fill="#ffffff" fontWeight="bold">★</text>
    </svg>
  );
}

export function RulesGuideView({
  onEnterHome,
  onBackToIntro,
  onOpenVoiceSettings,
}: RulesGuideViewProps) {
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isReadyScreen, setIsReadyScreen] = useState<boolean>(false);
  const [isZoomed, setIsZoomed] = useState<boolean>(false);
  const [mcError, setMcError] = useState<boolean>(false);

  const { prefs, speaking, setMcVoiceEnabled, speakMcState, stopMcVoice } =
    useMcVoiceEngine();

  const currentRule = GAME_RULES[stepIndex];

  useEffect(() => {
    let mountVoiceTimer: number | null = null;
    if (prefs.mcVoiceEnabled) {
      mountVoiceTimer = window.setTimeout(() => {
        void speakMcState('rules_guide', {
          customText: GAME_RULES[0].spokenLine,
        });
      }, 320);
    }
    return () => {
      if (mountVoiceTimer !== null) {
        window.clearTimeout(mountVoiceTimer);
      }
      stopAudioPlayback();
      stopMcVoice();
    };
    // Speak initial rule overview once upon entering RulesGuideView
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const speakCurrentRule = (idx: number, ready: boolean, force = false) => {
    if (ready) {
      void speakMcState('intro_game', {
        force,
        customText:
          'Các em đã nắm rõ luật chơi chưa nào? Chúng ta cùng bước vào thế giới âm nhạc và chinh phục những thử thách thú vị nhé!',
      });
      return;
    }
    void speakMcState('rules_guide', {
      force,
      customText: GAME_RULES[idx].spokenLine,
    });
  };

  const handleToggleVoice = () => {
    if (prefs.mcVoiceEnabled && speaking.isSpeaking) {
      stopMcVoice();
      setMcVoiceEnabled(false);
      return;
    }
    if (!prefs.mcVoiceEnabled) {
      setMcVoiceEnabled(true);
    }
    speakCurrentRule(stepIndex, isReadyScreen, true);
  };

  const handleSelectStep = (idx: number) => {
    setIsReadyScreen(false);
    setStepIndex(idx);
    setIsZoomed(false);
    if (prefs.mcVoiceEnabled) {
      speakCurrentRule(idx, false);
    }
  };

  const handleNext = () => {
    setIsZoomed(false);
    if (stepIndex < GAME_RULES.length - 1) {
      const next = stepIndex + 1;
      setStepIndex(next);
      if (prefs.mcVoiceEnabled) {
        speakCurrentRule(next, false);
      }
    } else {
      setIsReadyScreen(true);
      if (prefs.mcVoiceEnabled) {
        speakCurrentRule(stepIndex, true);
      }
    }
  };

  const handlePrev = () => {
    setIsZoomed(false);
    if (isReadyScreen) {
      setIsReadyScreen(false);
      if (prefs.mcVoiceEnabled) {
        speakCurrentRule(stepIndex, false);
      }
      return;
    }
    if (stepIndex > 0) {
      const prev = stepIndex - 1;
      setStepIndex(prev);
      if (prefs.mcVoiceEnabled) {
        speakCurrentRule(prev, false);
      }
    }
  };

  const handleReviewFromStart = () => {
    setIsReadyScreen(false);
    setStepIndex(0);
    setIsZoomed(false);
    if (prefs.mcVoiceEnabled) {
      speakCurrentRule(0, false);
    }
  };

  const mouthScale = speaking.isSpeaking
    ? 0.35 + speaking.mouthLevel * 0.65
    : 0;

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10 space-y-6">
      {/* Top Header */}
      <div className="rounded-3xl border-2 border-sky-200 bg-white/95 p-5 sm:p-6 shadow-md flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
            Hướng dẫn dành cho học sinh lớp 4
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900">
            🎮 LUẬT CHƠI – BÍ QUYẾT CHINH PHỤC ÂM NHẠC
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleToggleVoice}
            className={`game-btn-3d inline-flex items-center gap-2 rounded-xl border-2 px-3.5 py-2 text-xs sm:text-sm font-bold ${
              prefs.mcVoiceEnabled && speaking.isSpeaking
                ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-[0_3px_0_0_#b45309]'
                : 'border-sky-200 bg-sky-50 text-sky-800 hover:bg-sky-100'
            }`}
          >
            {prefs.mcVoiceEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {speaking.isSpeaking
                ? 'Cô giáo đang hướng dẫn...'
                : prefs.mcVoiceEnabled
                  ? 'Nghe cô giáo đọc luật'
                  : 'Bật giọng cô giáo'}
            </span>
          </button>

          {onOpenVoiceSettings && (
            <button
              type="button"
              onClick={onOpenVoiceSettings}
              className="game-btn-3d inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-white px-3 py-2 text-xs sm:text-sm font-bold text-sky-700 hover:bg-sky-50"
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              <span>Giọng MC</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              stopAudioPlayback();
              stopMcVoice();
              onBackToIntro();
            }}
            className="game-btn-3d inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs sm:text-sm font-bold text-slate-700 hover:bg-slate-100"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Màn mở đầu</span>
          </button>

          <button
            type="button"
            onClick={() => {
              stopAudioPlayback();
              stopMcVoice();
              onEnterHome();
            }}
            className="game-btn-3d inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-b from-emerald-400 to-teal-600 px-3.5 py-2 text-xs sm:text-sm font-bold text-white shadow-[0_3px_0_0_#047857]"
          >
            <SkipForward className="h-4 w-4" aria-hidden="true" />
            <span>Vào trò chơi</span>
          </button>
        </div>
      </div>

      {/* Step Progress Bar */}
      <div className="rounded-2xl border border-sky-200 bg-white/95 p-4 shadow-xs space-y-3">
        <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-700">
          <span>
            {isReadyScreen
              ? 'Hoàn thành hướng dẫn (6 / 6)'
              : `Đang xem: Luật ${stepIndex + 1} / ${GAME_RULES.length}`}
          </span>
          <span className="text-sky-700">
            {isReadyScreen
              ? '100% sẵn sàng!'
              : `${Math.round(((stepIndex + 1) / GAME_RULES.length) * 100)}%`}
          </span>
        </div>

        <div className="h-3 w-full overflow-hidden rounded-full bg-sky-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-sky-500 via-violet-500 to-amber-500 transition-all duration-300"
            style={{
              width: isReadyScreen
                ? '100%'
                : `${((stepIndex + 1) / GAME_RULES.length) * 100}%`,
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          {GAME_RULES.map((rule, idx) => {
            const isActive = !isReadyScreen && idx === stepIndex;
            const isDone = isReadyScreen || idx < stepIndex;
            return (
              <button
                key={rule.number}
                type="button"
                onClick={() => handleSelectStep(idx)}
                className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-sky-600 text-white shadow-sm scale-105'
                    : isDone
                      ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {isDone && !isActive ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                ) : (
                  <span>{rule.number}</span>
                )}
                <span className="hidden sm:inline">Luật {rule.number}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Interactive Rule Card OR Final Ready Screen */}
      <AnimatePresence mode="wait">
        {!isReadyScreen ? (
          <motion.section
            key={`rule-${currentRule.number}`}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -24 }}
            transition={{ duration: 0.3 }}
            className={`rounded-3xl border-2 bg-gradient-to-br ${currentRule.accentBg} ${currentRule.accentBorder} p-6 sm:p-8 shadow-lg transition-transform duration-200 ${
              isZoomed ? 'ring-4 ring-amber-300 scale-[1.015]' : ''
            }`}
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
              {/* Custom Animated Illustration Box (Click to zoom) */}
              <div className="md:col-span-5">
                <button
                  type="button"
                  onClick={() => setIsZoomed((z) => !z)}
                  title="Bấm để phóng to hoặc thu nhỏ thẻ luật chơi"
                  className="group w-full rounded-3xl border-2 border-white bg-white/90 p-5 shadow-md transition-all hover:-translate-y-1 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
                >
                  <RuleIllustration ruleNumber={currentRule.number} />
                  <div className="mt-2 flex items-center justify-center gap-1.5 text-xs font-bold text-slate-500 group-hover:text-sky-700">
                    {isZoomed ? (
                      <>
                        <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Bấm để thu gọn</span>
                      </>
                    ) : (
                      <>
                        <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Bấm vào thẻ để phóng to</span>
                      </>
                    )}
                  </div>
                </button>
              </div>

              {/* Rule Details */}
              <div className="md:col-span-7 space-y-5">
                <div className="space-y-2">
                  <span
                    className={`inline-block rounded-xl bg-white px-3 py-1 text-xs font-extrabold shadow-xs ${currentRule.accentText}`}
                  >
                    BƯỚC {currentRule.number} / {GAME_RULES.length}
                  </span>
                  <h2
                    className={`font-display font-extrabold text-slate-900 leading-tight ${
                      isZoomed ? 'text-2xl sm:text-4xl' : 'text-2xl sm:text-3xl'
                    }`}
                  >
                    {currentRule.title}
                  </h2>
                </div>

                <p
                  className={`rounded-2xl border border-white bg-white/90 p-5 text-slate-800 leading-relaxed shadow-xs ${
                    isZoomed ? 'text-lg sm:text-xl font-medium' : 'text-base sm:text-lg'
                  }`}
                >
                  {currentRule.body}
                </p>

                {/* Step Navigation Buttons */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    disabled={stepIndex === 0}
                    onClick={handlePrev}
                    className="game-btn-3d inline-flex items-center gap-2 rounded-2xl border-2 border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-[0_3px_0_0_#cbd5e1] hover:bg-slate-50 disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                    <span>Quay lại</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleNext}
                    className={`game-btn-3d inline-flex items-center gap-2 rounded-2xl bg-gradient-to-b ${currentRule.buttonGradient} px-6 py-3 text-sm font-extrabold text-white ${currentRule.buttonShadow} hover:brightness-105`}
                  >
                    <span>
                      {stepIndex === GAME_RULES.length - 1
                        ? 'Hoàn tất Luật chơi'
                        : 'Tiếp theo'}
                    </span>
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </motion.section>
        ) : (
          <motion.section
            key="ready-screen"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.35 }}
            className="rounded-3xl border-4 border-amber-300 bg-gradient-to-br from-indigo-900 via-purple-900 to-sky-900 p-6 sm:p-10 text-white shadow-2xl"
          >
            <div className="grid grid-cols-1 gap-8 md:grid-cols-12 md:items-center">
              <div className="md:col-span-4 flex justify-center">
                <div
                  className={`relative h-48 w-48 overflow-hidden rounded-3xl border-4 border-amber-300 bg-sky-100 shadow-xl ${
                    speaking.isSpeaking ? 'ring-4 ring-amber-300/75' : ''
                  }`}
                >
                  {!mcError ? (
                    <img
                      src={MC_IMAGE}
                      alt="Cô giáo Âm nhạc MC sân chơi vẫy tay cổ vũ học sinh"
                      onError={() => setMcError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sky-700">
                      <Music className="h-14 w-14" />
                    </div>
                  )}
                  {speaking.isSpeaking && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-3 bottom-3 flex h-5 items-end justify-center gap-1 rounded-xl bg-slate-950/65 px-2 py-1 backdrop-blur-xs"
                    >
                      {[0.55, 0.9, 1.0, 0.85, 0.5].map((weight, i) => (
                        <span
                          key={i}
                          className="w-1.5 rounded-full bg-amber-300 transition-all duration-75"
                          style={{
                            height: `${Math.max(22, Math.round(mouthScale * weight * 100))}%`,
                          }}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="md:col-span-8 space-y-5 text-center md:text-left">
                <div className="inline-flex items-center gap-2 rounded-2xl bg-amber-400/20 px-4 py-1.5 text-xs font-bold text-amber-200">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  <span>CHÚC MỪNG EM ĐÃ NẮM VỮNG 6 LUẬT CHƠI</span>
                </div>

                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-amber-200">
                  EM ĐÃ SẴN SÀNG CHƯA?
                </h2>

                <p className="rounded-2xl border border-white/20 bg-white/10 p-4 text-base sm:text-lg text-sky-50 leading-relaxed">
                  “Các em đã nắm rõ luật chơi chưa nào? Chúng ta cùng bước vào thế giới âm nhạc và chinh phục những thử thách thú vị nhé!”
                </p>

                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      stopAudioPlayback();
                      stopMcVoice();
                      onEnterHome();
                    }}
                    className="game-btn-3d inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-b from-amber-300 to-orange-500 px-7 py-4 text-base font-extrabold text-slate-950 shadow-[0_6px_0_0_#c2410c] hover:brightness-105"
                  >
                    <Home className="h-5 w-5" aria-hidden="true" />
                    <span>🎵 BẮT ĐẦU CHƠI</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleReviewFromStart}
                    className="game-btn-3d inline-flex items-center gap-2 rounded-2xl border-2 border-white/30 bg-white/15 px-5 py-4 text-sm font-bold text-white hover:bg-white/25"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>📖 XEM LẠI LUẬT CHƠI</span>
                  </button>
                </div>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Cô giáo MC Companion Card synced with current Rule */}
      <McAvatar
        fallbackGesture={isReadyScreen ? 'celebrate' : 'guide'}
        message={
          isReadyScreen
            ? 'Các em đã nắm rõ luật chơi chưa nào? Chúng ta cùng bước vào thế giới âm nhạc và chinh phục những thử thách thú vị nhé!'
            : `${currentRule.title}. ${currentRule.body}`
        }
        replayState={isReadyScreen ? 'intro_game' : 'rules_guide'}
        replayCustomText={
          isReadyScreen
            ? 'Các em đã nắm rõ luật chơi chưa nào? Chúng ta cùng bước vào thế giới âm nhạc và chinh phục những thử thách thú vị nhé!'
            : currentRule.spokenLine
        }
        compact
        onOpenSettings={onOpenVoiceSettings}
      />

      {/* Quick Grid Overview of all 6 Rules */}
      <section className="space-y-3">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-700">
          <BookOpen className="h-4 w-4 text-sky-600" aria-hidden="true" />
          <span>Tóm tắt nhanh 6 Luật chơi (bấm thẻ để xem chi tiết)</span>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {GAME_RULES.map((rule, idx) => {
            const isSelected = !isReadyScreen && idx === stepIndex;
            return (
              <button
                key={rule.number}
                type="button"
                onClick={() => handleSelectStep(idx)}
                className={`rounded-2xl border-2 p-4 text-left transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md ${
                  isSelected
                    ? `${rule.accentBorder} bg-white shadow-md ring-2 ring-sky-300`
                    : 'border-slate-200 bg-white/90 hover:border-sky-300'
                }`}
              >
                <p className={`text-xs font-extrabold ${rule.accentText}`}>
                  {rule.title}
                </p>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed">
                  {rule.body}
                </p>
              </button>
            );
          })}
        </div>
      </section>
    </main>
  );
}
