import { useState } from 'react';
import { motion } from 'motion/react';
import { Music } from 'lucide-react';

export type MascotMood =
  | 'happy'
  | 'encouraging'
  | 'surprised'
  | 'celebrating'
  | 'cheering';

interface MusicMascotProps {
  mood?: MascotMood;
  message: string;
  title?: string;
  compact?: boolean;
}

const MASCOT_IMAGE = '/src/assets/images/mascot_music_companion_1796343885531.jpg';

const MOOD_STYLES: Record<
  MascotMood,
  { ring: string; bubbleBg: string; label: string }
> = {
  happy: {
    ring: 'ring-sky-300',
    bubbleBg: 'bg-white/95 border-sky-200',
    label: 'Mèo Mi-Mi vui vẻ',
  },
  encouraging: {
    ring: 'ring-amber-300',
    bubbleBg: 'bg-amber-50/95 border-amber-200',
    label: 'Mèo Mi-Mi động viên',
  },
  surprised: {
    ring: 'ring-violet-300',
    bubbleBg: 'bg-violet-50/95 border-violet-200',
    label: 'Mèo Mi-Mi lắng nghe',
  },
  celebrating: {
    ring: 'ring-emerald-400',
    bubbleBg: 'bg-emerald-50/95 border-emerald-200',
    label: 'Mèo Mi-Mi chúc mừng',
  },
  cheering: {
    ring: 'ring-rose-300',
    bubbleBg: 'bg-rose-50/95 border-rose-200',
    label: 'Mèo Mi-Mi cổ vũ',
  },
};

export function MusicMascot({
  mood = 'happy',
  message,
  title,
  compact = false,
}: MusicMascotProps) {
  const [imgError, setImgError] = useState(false);
  const style = MOOD_STYLES[mood];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`flex items-center gap-3.5 ${compact ? '' : 'sm:gap-4'}`}
    >
      <motion.div
        animate={
          mood === 'celebrating'
            ? { y: [0, -6, 0], rotate: [0, -4, 4, 0] }
            : mood === 'encouraging'
              ? { y: [0, -3, 0] }
              : { y: [0, -4, 0] }
        }
        transition={{
          duration: mood === 'celebrating' ? 0.85 : 3.2,
          repeat: mood === 'celebrating' ? 2 : Infinity,
          ease: 'easeInOut',
        }}
        className={`relative shrink-0 overflow-hidden rounded-2xl bg-sky-50 ring-4 ${style.ring} shadow-md ${
          compact ? 'h-14 w-14 sm:h-16 sm:w-16' : 'h-20 w-20 sm:h-24 sm:w-24'
        }`}
      >
        {!imgError ? (
          <img
            src={MASCOT_IMAGE}
            alt="Nhân vật Mèo Mi-Mi đồng hành học Âm nhạc"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-sky-200 to-violet-200 text-sky-700">
            <Music className="h-7 w-7" />
          </div>
        )}
      </motion.div>

      <div
        className={`relative flex-1 rounded-2xl border px-4 py-2.5 shadow-sm backdrop-blur-sm ${style.bubbleBg}`}
      >
        <p className="text-[11px] font-bold tracking-wide text-sky-700">
          {title ?? style.label}
        </p>
        <p className="mt-0.5 text-xs sm:text-sm font-medium text-slate-800 leading-snug">
          {message}
        </p>
      </div>
    </motion.div>
  );
}
