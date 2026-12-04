import { useState } from 'react';
import { motion } from 'motion/react';
import {
  BookOpen,
  HandHeart,
  Headphones,
  SlidersHorizontal,
  Sparkles,
  ThumbsUp,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  MC_VOICE_PROFILES,
  type McGesture,
  type McVoiceState,
} from '../data/mcVoiceScripts';
import { useMcVoiceEngine } from '../utils/mcVoiceEngine';

interface McAvatarProps {
  fallbackGesture?: McGesture;
  title?: string;
  message: string;
  replayState?: McVoiceState;
  replayCustomText?: string;
  compact?: boolean;
  onOpenSettings?: () => void;
}

const MC_IMAGE = '/src/assets/images/gameshow_mc_character_1796346689208.jpg';

const GESTURE_META: Record<
  McGesture,
  {
    badge: string;
    ring: string;
    bg: string;
    icon: typeof Sparkles;
  }
> = {
  welcome: {
    badge: 'Cô giáo chào đón',
    ring: 'border-amber-300 ring-amber-200',
    bg: 'from-sky-50 via-white to-amber-50',
    icon: Sparkles,
  },
  guide: {
    badge: 'Cô giáo hướng dẫn',
    ring: 'border-sky-300 ring-sky-200',
    bg: 'from-sky-50 via-white to-indigo-50',
    icon: BookOpen,
  },
  praise: {
    badge: 'Cô giáo khen ngợi',
    ring: 'border-emerald-300 ring-emerald-200',
    bg: 'from-emerald-50 via-white to-teal-50',
    icon: ThumbsUp,
  },
  encourage: {
    badge: 'Cô giáo động viên',
    ring: 'border-amber-300 ring-amber-200',
    bg: 'from-amber-50 via-white to-orange-50',
    icon: HandHeart,
  },
  celebrate: {
    badge: 'Cô giáo chúc mừng',
    ring: 'border-amber-400 ring-amber-200',
    bg: 'from-amber-50 via-white to-pink-50',
    icon: Trophy,
  },
  listen: {
    badge: 'Cùng lắng nghe nhé',
    ring: 'border-violet-300 ring-violet-200',
    bg: 'from-violet-50 via-white to-sky-50',
    icon: Headphones,
  },
  focus: {
    badge: 'Tập trung quan sát',
    ring: 'border-sky-300 ring-sky-200',
    bg: 'from-sky-50 via-white to-violet-50',
    icon: Sparkles,
  },
};

export function McAvatar({
  fallbackGesture = 'welcome',
  title = 'Cô giáo Âm nhạc · MC Sân chơi',
  message,
  replayState = 'focus_question',
  replayCustomText,
  compact = false,
  onOpenSettings,
}: McAvatarProps) {
  const [imgError, setImgError] = useState(false);
  const { prefs, speaking, setMcVoiceEnabled, speakMcState, stopMcVoice } =
    useMcVoiceEngine();

  const activeGesture: McGesture = speaking.isSpeaking
    ? speaking.gesture
    : fallbackGesture;
  const meta = GESTURE_META[activeGesture] ?? GESTURE_META.welcome;
  const GestureIcon = meta.icon;

  // Compute subtle, natural synced pulse & lip bar amplitude
  const mouthScale = speaking.isSpeaking
    ? 0.35 + speaking.mouthLevel * 0.65
    : 0;

  return (
    <div
      className={`rounded-3xl border-2 bg-gradient-to-r ${meta.bg} ${meta.ring} p-3.5 sm:p-4 shadow-sm transition-colors`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center gap-3.5">
        {/* Expressive Animated MC Portrait + Lip-Sync Ring */}
        <div className="flex items-center gap-3.5 shrink-0">
          <motion.div
            animate={
              speaking.isSpeaking
                ? {
                    y: [0, -2, 0],
                    rotate:
                      activeGesture === 'encourage'
                        ? [0, 1.5, 0]
                        : activeGesture === 'praise' ||
                            activeGesture === 'celebrate'
                          ? [-1, 1.5, -1]
                          : [0, 0.8, 0],
                  }
                : { y: 0, rotate: 0 }
            }
            transition={{
              repeat: speaking.isSpeaking ? Infinity : 0,
              duration: 1.4,
              ease: 'easeInOut',
            }}
            className={`relative ${
              compact ? 'h-16 w-16' : 'h-20 w-20'
            } shrink-0 overflow-hidden rounded-2xl border-2 border-white bg-sky-100 shadow-md ${
              speaking.isSpeaking ? 'ring-4 ring-amber-300/75' : ''
            }`}
          >
            {!imgError ? (
              <img
                src={MC_IMAGE}
                alt="Cô giáo Âm nhạc MC sân chơi"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-sky-700">
                <GestureIcon className="h-7 w-7" />
              </div>
            )}

            {/* Subtle Voice Syllable Lip-Sync Bar at Bottom of Portrait */}
            {speaking.isSpeaking && (
              <div
                aria-hidden="true"
                className="absolute inset-x-1 bottom-1 flex h-3.5 items-end justify-center gap-0.5 rounded-lg bg-slate-950/60 px-1.5 py-0.5 backdrop-blur-xs"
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

          <div className="sm:hidden space-y-1">
            <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-0.5 text-[11px] font-bold text-indigo-700 shadow-xs">
              <GestureIcon className="h-3 w-3" aria-hidden="true" />
              <span>{meta.badge}</span>
            </span>
            <p className="text-xs font-bold text-slate-900">{title}</p>
          </div>
        </div>

        {/* Speech Bubble + Quick Voice Controls */}
        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="hidden sm:flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 shadow-xs">
              <GestureIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{meta.badge}</span>
            </span>
            <span className="text-xs font-bold text-slate-700">{title}</span>
            {speaking.isSpeaking && (
              <span className="text-[11px] font-semibold text-emerald-700">
                · {MC_VOICE_PROFILES[speaking.state].label}
              </span>
            )}
          </div>

          <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
            “
            {speaking.isSpeaking && speaking.currentLine
              ? speaking.currentLine
              : message}
            ”
          </p>
        </div>

        {/* Compact MC Sound Action Buttons */}
        <div className="flex flex-wrap sm:flex-col items-center sm:items-end justify-end gap-1.5 shrink-0">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (speaking.isSpeaking) {
                  stopMcVoice();
                } else {
                  void speakMcState(replayState, {
                    customText: replayCustomText ?? message,
                    force: true,
                  });
                }
              }}
              className="game-btn-3d inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-400 px-3 py-1.5 text-xs font-bold text-slate-950 shadow-[0_2px_0_0_#b45309] hover:brightness-105"
            >
              <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {speaking.isSpeaking ? 'Dừng nói' : 'Nghe cô giáo nói'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMcVoiceEnabled(!prefs.mcVoiceEnabled)}
              title={
                prefs.mcVoiceEnabled
                  ? 'Tắt giọng MC tự động'
                  : 'Bật giọng MC tự động'
              }
              aria-label={
                prefs.mcVoiceEnabled
                  ? 'Tắt giọng MC tự động'
                  : 'Bật giọng MC tự động'
              }
              className={`rounded-xl border px-2.5 py-1.5 text-xs font-bold transition-colors ${
                prefs.mcVoiceEnabled
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                  : 'border-slate-200 bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              {prefs.mcVoiceEnabled ? (
                <Volume2 className="h-3.5 w-3.5" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" />
              )}
            </button>

            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                title="Cài đặt âm lượng & giọng MC"
                aria-label="Cài đặt âm lượng và giọng MC"
                className="rounded-xl border border-sky-200 bg-white px-2.5 py-1.5 text-xs font-bold text-sky-700 hover:bg-sky-50"
              >
                <SlidersHorizontal className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
