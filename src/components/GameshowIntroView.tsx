import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Gamepad2,
  Headphones,
  Home,
  Music,
  Play,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { playIntroFanfare, stopAudioPlayback } from '../utils/audioSynth';
import {
  resumeBgmOnUserGesture,
  setBgmSceneAllowed,
  useMcVoiceEngine,
} from '../utils/mcVoiceEngine';

interface GameshowIntroViewProps {
  onOpenRules: () => void;
  onEnterHome: () => void;
  onStartQuickReview: () => void;
  onOpenTopics: () => void;
  onOpenMelodyHub: () => void;
  onStartChallenge: () => void;
  onOpenVoiceSettings?: () => void;
}

const STAGE_IMAGE = '/src/assets/images/gameshow_stage_3d_1796346689145.jpg';
const MC_IMAGE = '/src/assets/images/gameshow_mc_character_1796346689208.jpg';

const MC_LINES = [
  'Xin chào các bạn nhỏ! Cô rất vui được gặp các em hôm nay.',
  'Chào mừng các em đến với sân chơi Em vui ôn tập Âm nhạc 4 – Học kì I thật thú vị nhé!',
  'Các em đã sẵn sàng lắng nghe giai điệu và khám phá các câu hỏi âm nhạc chưa nào?',
];

interface GameZoneCard {
  id: 'talent' | 'melody' | 'victory';
  numberLabel: string;
  title: string;
  description: string;
  image: string;
  cta: string;
  gradient: string;
  border: string;
  shadow: string;
  icon: typeof Music;
}

const GAME_ZONES: GameZoneCard[] = [
  {
    id: 'talent',
    numberLabel: 'Khu vực 1',
    title: 'THỬ TÀI ÂM NHẠC',
    description:
      'Cùng khám phá kiến thức âm nhạc và thử tài ghi nhớ của em!',
    image: '/src/assets/images/zone_music_talent_1796346689739.jpg',
    cta: 'Khám phá Chủ đề',
    gradient: 'from-sky-500 to-indigo-600',
    border: 'border-sky-300/90 hover:border-sky-400',
    shadow: 'shadow-[0_6px_0_0_#0369a1]',
    icon: BookOpen,
  },
  {
    id: 'melody',
    numberLabel: 'Khu vực 2',
    title: 'NGHE GIAI ĐIỆU',
    description:
      'Lắng nghe thật tinh tế để nhận ra giai điệu và bài hát quen thuộc!',
    image: '/src/assets/images/zone_melody_stage_1796346690384.jpg',
    cta: 'Vào Nghe nhạc',
    gradient: 'from-rose-500 via-pink-500 to-violet-600',
    border: 'border-pink-300/90 hover:border-pink-400',
    shadow: 'shadow-[0_6px_0_0_#be185d]',
    icon: Headphones,
  },
  {
    id: 'victory',
    numberLabel: 'Khu vực 3',
    title: 'CHINH PHỤC CÂU HỎI',
    description:
      'Trả lời chính xác để tích lũy điểm và chinh phục sân chơi âm nhạc!',
    image: '/src/assets/images/zone_question_victory_1796346690820.jpg',
    cta: 'Nhận Thử thách 20 câu',
    gradient: 'from-amber-400 to-orange-500',
    border: 'border-amber-300/90 hover:border-amber-400',
    shadow: 'shadow-[0_6px_0_0_#c2410c]',
    icon: Trophy,
  },
];

export function GameshowIntroView({
  onOpenRules,
  onEnterHome,
  onStartQuickReview,
  onOpenTopics,
  onOpenMelodyHub,
  onStartChallenge,
  onOpenVoiceSettings,
}: GameshowIntroViewProps) {
  const [visibleLines, setVisibleLines] = useState<number>(1);
  const [stageError, setStageError] = useState<boolean>(false);
  const [mcError, setMcError] = useState<boolean>(false);
  const introFanfareTimerRef = useRef<number | null>(null);
  const mountedRef = useRef<boolean>(true);

  const { prefs, speaking, setMcVoiceEnabled, speakMcState, stopMcVoice } =
    useMcVoiceEngine();

  // Smooth theatrical line-by-line MC reveal across ~5s without blocking clicks
  useEffect(() => {
    mountedRef.current = true;
    setBgmSceneAllowed(true);
    const t1 = window.setTimeout(() => setVisibleLines(2), 1300);
    const t2 = window.setTimeout(() => setVisibleLines(3), 2700);
    return () => {
      mountedRef.current = false;
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      if (introFanfareTimerRef.current !== null) {
        window.clearTimeout(introFanfareTimerRef.current);
      }
      stopAudioPlayback();
      stopMcVoice();
    };
  }, [stopMcVoice]);

  const handleToggleSound = () => {
    resumeBgmOnUserGesture();
    if (introFanfareTimerRef.current !== null) {
      window.clearTimeout(introFanfareTimerRef.current);
      introFanfareTimerRef.current = null;
    }

    if (prefs.mcVoiceEnabled && speaking.isSpeaking) {
      stopAudioPlayback();
      stopMcVoice();
      setMcVoiceEnabled(false);
      return;
    }

    if (!prefs.mcVoiceEnabled) {
      setMcVoiceEnabled(true);
    }

    setVisibleLines(3);
    playIntroFanfare();
    introFanfareTimerRef.current = window.setTimeout(() => {
      if (!mountedRef.current) return;
      void speakMcState('welcome', {
        force: true,
        customText: MC_LINES.join(' '),
      });
    }, 880);
  };

  const handleSpeakGreeting = () => {
    if (introFanfareTimerRef.current !== null) {
      window.clearTimeout(introFanfareTimerRef.current);
      introFanfareTimerRef.current = null;
    }
    if (speaking.isSpeaking) {
      stopMcVoice();
      return;
    }
    setVisibleLines(3);
    if (!prefs.mcVoiceEnabled) {
      setMcVoiceEnabled(true);
    }
    void speakMcState('welcome', {
      force: true,
      customText: MC_LINES.join(' '),
    });
  };

  const handleZoneSelect = (zoneId: GameZoneCard['id']) => {
    stopAudioPlayback();
    stopMcVoice();
    if (zoneId === 'talent') {
      onOpenTopics();
    } else if (zoneId === 'melody') {
      onOpenMelodyHub();
    } else {
      onStartChallenge();
    }
  };

  const mouthScale = speaking.isSpeaking
    ? 0.35 + speaking.mouthLevel * 0.65
    : 0;

  return (
    <main className="relative overflow-hidden bg-gradient-to-b from-indigo-950 via-violet-900 to-sky-900 text-white">
      {/* Sweeping Stage Spotlight Glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -top-28 left-[12%] h-96 w-48 rotate-12 bg-gradient-to-b from-amber-300/25 via-sky-300/10 to-transparent blur-2xl animate-soft-glow" />
        <div className="absolute -top-28 right-[14%] h-96 w-48 -rotate-12 bg-gradient-to-b from-pink-300/25 via-violet-300/10 to-transparent blur-2xl animate-soft-glow" />
        <span className="absolute top-14 left-[5%] text-3xl text-amber-300/60 animate-float-slow select-none">
          𝄞
        </span>
        <span className="absolute top-24 right-[6%] text-3xl text-sky-300/60 animate-float-drift select-none">
          ♫
        </span>
        <span className="absolute bottom-40 left-[4%] text-2xl text-pink-300/60 animate-float-drift select-none">
          ♪
        </span>
        <span className="absolute bottom-32 right-[5%] text-3xl text-yellow-200/60 animate-float-slow select-none">
          ♬
        </span>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-10 space-y-10">
        {/* Top Stage Control Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs sm:text-sm font-bold text-amber-200">
            <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
            <span>SÂN KHẤU GAMESHOW ÂM NHẠC LỚP 4</span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleToggleSound}
              className={`game-btn-3d inline-flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors ${
                prefs.mcVoiceEnabled && speaking.isSpeaking
                  ? 'border-amber-300 bg-amber-400 text-slate-950 shadow-[0_3px_0_0_#b45309]'
                  : 'border-white/25 bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              {prefs.mcVoiceEnabled ? (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              ) : (
                <VolumeX className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {speaking.isSpeaking
                  ? 'Cô giáo đang chào...'
                  : 'Bật âm thanh mở màn'}
              </span>
            </button>

            {onOpenVoiceSettings && (
              <button
                type="button"
                onClick={onOpenVoiceSettings}
                className="game-btn-3d inline-flex items-center gap-1.5 rounded-xl border border-sky-300/40 bg-sky-400/20 px-3 py-2 text-xs sm:text-sm font-bold text-sky-100 hover:bg-sky-400/30"
              >
                <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
                <span>Giọng MC & Nhạc nền</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                stopAudioPlayback();
                stopMcVoice();
                onEnterHome();
              }}
              className="game-btn-3d inline-flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/15 px-3.5 py-2 text-xs sm:text-sm font-bold text-white hover:bg-white/25"
            >
              <SkipForward className="h-4 w-4" aria-hidden="true" />
              <span>Bỏ qua phần mở đầu</span>
            </button>
          </div>
        </div>

        {/* Grand 3D Gameshow Stage + LED Marquee + MC Greeting */}
        <section className="rounded-3xl border-2 border-amber-300/50 bg-gradient-to-br from-indigo-900/90 via-purple-900/85 to-sky-900/90 p-5 sm:p-8 shadow-2xl backdrop-blur-md">
          {/* Glowing LED Show Header */}
          <motion.div
            initial={{ opacity: 0, y: -14, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="text-center space-y-2 pb-6"
          >
            <div className="inline-flex items-center gap-2 rounded-2xl border border-amber-300/60 bg-amber-400/15 px-4 py-1.5 text-xs font-bold tracking-wider text-amber-200 uppercase">
              <Music className="h-3.5 w-3.5" aria-hidden="true" />
              <span>CHƯƠNG TRÌNH ÔN TẬP ÂM NHẠC TƯƠNG TÁC</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-300 to-sky-200 drop-shadow">
              EM VUI ÔN TẬP ÂM NHẠC 4
            </h1>
            <p className="font-display text-sm sm:text-lg font-bold tracking-wide text-sky-200">
              HỌC KÌ I – KẾT NỐI TRI THỨC VỚI CUỘC SỐNG
            </p>
          </motion.div>

          {/* 3D Stage Frame + Floating Notes Convergence */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.65 }}
              className="lg:col-span-7 relative overflow-hidden rounded-3xl border-4 border-amber-300/70 bg-indigo-950 shadow-[0_12px_36px_rgba(0,0,0,0.45)]"
            >
              {!stageError ? (
                <img
                  src={STAGE_IMAGE}
                  alt="Sân khấu Gameshow Âm nhạc 3D rực rỡ với đàn piano, trống, đàn phím và ánh đèn lung linh"
                  onError={() => setStageError(true)}
                  className="aspect-video w-full object-cover"
                />
              ) : (
                <div className="aspect-video w-full flex flex-col items-center justify-center bg-gradient-to-br from-violet-800 to-indigo-950 p-6 text-center">
                  <Music className="h-14 w-14 text-amber-300 mb-3" />
                  <p className="font-display text-xl font-bold">
                    Sân khấu Âm nhạc Diệu kì 3D
                  </p>
                </div>
              )}

              {/* Subtle animated musical notes converging over stage */}
              <motion.span
                aria-hidden="true"
                initial={{ x: -50, opacity: 0 }}
                animate={{ x: 0, opacity: 0.95 }}
                transition={{ duration: 1.1, delay: 0.25 }}
                className="pointer-events-none absolute top-4 left-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-400/90 text-xl font-bold text-slate-950 shadow-lg"
              >
                ♫
              </motion.span>
              <motion.span
                aria-hidden="true"
                initial={{ x: 50, opacity: 0 }}
                animate={{ x: 0, opacity: 0.95 }}
                transition={{ duration: 1.1, delay: 0.45 }}
                className="pointer-events-none absolute top-4 right-4 flex h-10 w-10 items-center justify-center rounded-2xl bg-sky-400/90 text-xl font-bold text-slate-950 shadow-lg"
              >
                𝄞
              </motion.span>
            </motion.div>

            {/* Friendly 3D MC Character + Animated Greeting Speech */}
            <motion.div
              initial={{ opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="lg:col-span-5 flex flex-col justify-between gap-4 rounded-3xl border-2 border-white/25 bg-white/10 p-5 backdrop-blur-md"
            >
              <div className="flex items-center gap-4">
                <motion.div
                  animate={
                    speaking.isSpeaking
                      ? { y: [0, -2, 0], rotate: [0, 1, 0] }
                      : { y: 0, rotate: 0 }
                  }
                  transition={{
                    repeat: speaking.isSpeaking ? Infinity : 0,
                    duration: 1.4,
                    ease: 'easeInOut',
                  }}
                  className={`relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border-3 border-amber-300 bg-sky-100 shadow-lg ${
                    speaking.isSpeaking ? 'ring-4 ring-amber-300/70' : ''
                  }`}
                >
                  {!mcError ? (
                    <img
                      src={MC_IMAGE}
                      alt="Cô giáo Âm nhạc MC sân chơi chào đón học sinh"
                      onError={() => setMcError(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-sky-700">
                      <Sparkles className="h-8 w-8" />
                    </div>
                  )}
                  {speaking.isSpeaking && (
                    <div
                      aria-hidden="true"
                      className="absolute inset-x-1.5 bottom-1.5 flex h-4 items-end justify-center gap-0.5 rounded-lg bg-slate-950/65 px-1.5 py-0.5 backdrop-blur-xs"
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
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Cô giáo Âm nhạc · MC Sân chơi
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-bold text-white">
                    Lời chào mở màn
                  </h2>
                  <button
                    type="button"
                    onClick={handleSpeakGreeting}
                    className="mt-1.5 inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3 py-1 text-xs font-bold text-slate-950 shadow-[0_2px_0_0_#b45309] hover:brightness-105"
                  >
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {speaking.isSpeaking ? 'Dừng lời chào' : 'Nghe cô giáo chào'}
                    </span>
                  </button>
                </div>
              </div>

              {/* Animated Line-by-line Script */}
              <div className="space-y-2.5 rounded-2xl border border-white/20 bg-slate-950/40 p-4 min-h-[152px]">
                {MC_LINES.slice(0, visibleLines).map((line, index) => (
                  <motion.p
                    key={line}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className={
                      index === 0
                        ? 'font-display text-base sm:text-lg font-bold text-amber-300'
                        : 'text-sm sm:text-[15px] text-sky-50 leading-relaxed'
                    }
                  >
                    “{line}”
                  </motion.p>
                ))}
              </div>

              {/* Primary Intro Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    stopAudioPlayback();
                    stopMcVoice();
                    onOpenRules();
                  }}
                  className="game-btn-3d flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-amber-300 to-amber-500 px-4 py-3 text-sm font-extrabold text-slate-950 shadow-[0_5px_0_0_#b45309] hover:brightness-105"
                >
                  <Gamepad2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>🎮 XEM LUẬT CHƠI</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    stopAudioPlayback();
                    stopMcVoice();
                    onEnterHome();
                  }}
                  className="game-btn-3d flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-emerald-400 to-teal-600 px-4 py-3 text-sm font-extrabold text-white shadow-[0_5px_0_0_#047857] hover:brightness-105"
                >
                  <Home className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>🎵 VÀO TRANG CHỦ</span>
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* 3 Interactive Game Zones Showcase */}
        <section className="space-y-5">
          <div className="text-center space-y-1.5">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              3 Khu vực Sân chơi Âm nhạc Diệu kì
            </h2>
            <p className="text-sm text-sky-200 max-w-2xl mx-auto">
              Nhấn vào từng cánh cửa thử thách bên dưới hoặc xem hướng dẫn luật chơi trước khi bắt đầu
            </p>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {GAME_ZONES.map((zone, idx) => {
              const Icon = zone.icon;
              return (
                <motion.button
                  key={zone.id}
                  type="button"
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.15 + idx * 0.1 }}
                  onClick={() => handleZoneSelect(zone.id)}
                  className={`group flex flex-col overflow-hidden rounded-3xl border-2 bg-white text-left text-slate-900 shadow-xl transition-transform duration-200 hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 ${zone.border}`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <img
                      src={zone.image}
                      alt={zone.title}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span className="absolute top-3 left-3 rounded-xl bg-slate-950/75 px-3 py-1 text-xs font-bold text-amber-200 backdrop-blur-sm">
                      {zone.numberLabel}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between p-5 space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Icon className="h-5 w-5 text-indigo-600 shrink-0" aria-hidden="true" />
                        <h3 className="font-display text-lg font-extrabold text-slate-900">
                          {zone.title}
                        </h3>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {zone.description}
                      </p>
                    </div>

                    <div
                      className={`game-btn-3d inline-flex items-center justify-between rounded-2xl bg-gradient-to-b ${zone.gradient} px-4 py-2.5 text-sm font-bold text-white ${zone.shadow}`}
                    >
                      <span>{zone.cta}</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </div>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* Bottom Quick Launch Bar */}
        <section className="rounded-3xl border border-white/25 bg-white/10 p-5 sm:p-6 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-center sm:text-left">
            <p className="font-display text-lg font-bold text-amber-200">
              Muốn làm quen luật chơi hay vào thẳng câu hỏi ngay?
            </p>
            <p className="text-sm text-sky-100">
              Tất cả câu hỏi và giai điệu đều bám sát SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => {
                stopAudioPlayback();
                stopMcVoice();
                onOpenRules();
              }}
              className="game-btn-3d inline-flex items-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-400 px-5 py-3 text-sm font-extrabold text-slate-950 shadow-[0_4px_0_0_#b45309]"
            >
              <Gamepad2 className="h-4 w-4" aria-hidden="true" />
              <span>Xem Luật chơi (6 bước)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                stopAudioPlayback();
                stopMcVoice();
                onStartQuickReview();
              }}
              className="game-btn-3d inline-flex items-center gap-2 rounded-2xl bg-gradient-to-b from-sky-400 to-sky-600 px-5 py-3 text-sm font-extrabold text-white shadow-[0_4px_0_0_#0369a1]"
            >
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>🚀 Bắt đầu ôn tập ngay</span>
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
