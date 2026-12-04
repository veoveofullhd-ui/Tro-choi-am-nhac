import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Music,
  Pause,
  Play,
  RotateCcw,
  Volume2,
} from 'lucide-react';
import {
  notifyQuestionAudioActive,
  registerExternalAudioStopper,
  stopFeedbackAudio,
  stopVictorySound,
} from '../utils/audioSynth';
import { formatDuration } from '../utils/quizEngine';

interface MelodyAudioPlayerProps {
  audioUrl: string;
  durationHintSeconds: number;
  maxListens: number | null;
  onPlayStateChange?: (isPlaying: boolean) => void;
}

export function MelodyAudioPlayer({
  audioUrl,
  durationHintSeconds,
  maxListens,
  onPlayStateChange,
}: MelodyAudioPlayerProps) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(durationHintSeconds);
  const [listenCount, setListenCount] = useState(0);
  const [hasStartedCurrentRun, setHasStartedCurrentRun] = useState(false);
  const [audioError, setAudioError] = useState<string | null>(null);

  const listensExhausted =
    maxListens !== null && listenCount >= maxListens && !isPlaying && !hasStartedCurrentRun;

  useEffect(() => {
    onPlayStateChange?.(isPlaying);
    notifyQuestionAudioActive(isPlaying);
  }, [isPlaying, onPlayStateChange]);

  useEffect(() => {
    const audio = new Audio(audioUrl);
    audio.preload = 'metadata';
    audioRef.current = audio;

    setIsPlaying(false);
    setCurrentTime(0);
    setDuration(durationHintSeconds);
    setListenCount(0);
    setHasStartedCurrentRun(false);
    setAudioError(null);

    const handleLoadedMetadata = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        setDuration(Math.round(audio.duration));
      }
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setHasStartedCurrentRun(false);
      setCurrentTime(0);
      audio.currentTime = 0;
    };

    const handleError = () => {
      setIsPlaying(false);
      setAudioError(
        'Không thể phát file âm thanh này. Em hãy bấm Thử lại hoặc kiểm tra lại file trong mục Quản lý âm thanh.',
      );
    };

    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    const unregister = registerExternalAudioStopper(() => {
      audio.pause();
      audio.currentTime = 0;
      setIsPlaying(false);
      setCurrentTime(0);
      setHasStartedCurrentRun(false);
    });

    return () => {
      unregister();
      notifyQuestionAudioActive(false);
      audio.pause();
      audio.currentTime = 0;
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
      audioRef.current = null;
    };
  }, [audioUrl, durationHintSeconds]);

  const startPlayback = async (fromStart: boolean) => {
    const audio = audioRef.current;
    if (!audio) return;

    if (fromStart || !hasStartedCurrentRun) {
      if (maxListens !== null && listenCount >= maxListens) {
        return;
      }
    }

    stopFeedbackAudio();
    stopVictorySound();
    setAudioError(null);

    if (fromStart) {
      audio.currentTime = 0;
      setCurrentTime(0);
    }

    try {
      await audio.play();
      setIsPlaying(true);
      if (fromStart || !hasStartedCurrentRun) {
        setListenCount((prev) => prev + 1);
        setHasStartedCurrentRun(true);
      }
    } catch {
      setIsPlaying(false);
      setAudioError(
        'Trình duyệt chưa thể phát file âm thanh lúc này. Em hãy bấm nút Thử lại nhé!',
      );
    }
  };

  const handlePlay = () => {
    void startPlayback(false);
  };

  const handlePause = () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.pause();
    setIsPlaying(false);
  };

  const handleReplay = () => {
    if (maxListens !== null && listenCount >= maxListens) {
      return;
    }
    void startPlayback(true);
  };

  const handleRetry = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioError(null);
    audio.load();
    void startPlayback(true);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const audio = audioRef.current;
    if (!audio) return;
    const nextTime = Number(e.target.value);
    audio.currentTime = nextTime;
    setCurrentTime(nextTime);
  };

  const safeDuration = Math.max(duration, 1);
  const progressPct = Math.min(100, Math.round((currentTime / safeDuration) * 100));

  return (
    <div className="rounded-2xl border-2 border-sky-200 bg-gradient-to-br from-sky-50 via-white to-violet-50 p-4 sm:p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-violet-500 text-white shadow-sm ${
              isPlaying ? 'scale-105' : ''
            } transition-transform`}
          >
            {isPlaying && (
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-2xl border-2 border-sky-400 animate-sound-ring"
              />
            )}
            <Volume2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900">
              Trình phát giai điệu bài hát
            </p>
            <p className="text-xs text-slate-600">
              Bấm <strong>Play</strong> để nghe đoạn nhạc · Thời lượng:{' '}
              <span className="font-mono font-semibold text-sky-700 tabular-nums">
                {formatDuration(duration)}
              </span>
            </p>
          </div>
        </div>

        {/* Animated Notes Indicator while playing + Listen counter */}
        <div className="flex items-center gap-3">
          {isPlaying && (
            <div
              aria-hidden="true"
              className="flex items-center gap-1.5 text-sky-600 font-bold"
            >
              <Music className="h-4 w-4 animate-bounce" />
              <span className="text-sm animate-float-slow">♫</span>
              <span className="text-sm animate-float-drift">♪</span>
            </div>
          )}
          <span className="text-xs font-semibold text-slate-600 tabular-nums">
            {maxListens === null
              ? `Đã nghe: ${listenCount} lần`
              : `Lượt nghe: ${listenCount}/${maxListens}`}
          </span>
        </div>
      </div>

      {/* Audio Progress Slider & Timer */}
      <div className="space-y-1.5">
        <div className="relative flex items-center">
          <input
            type="range"
            min={0}
            max={safeDuration}
            step={0.1}
            value={Math.min(currentTime, safeDuration)}
            onChange={handleSeek}
            aria-label="Thanh tiến trình âm thanh"
            className="h-2.5 w-full cursor-pointer appearance-none rounded-full bg-sky-100 accent-sky-600"
            style={{
              background: `linear-gradient(to right, #0284c7 ${progressPct}%, #e0f2fe ${progressPct}%)`,
            }}
          />
        </div>
        <div className="flex justify-between text-xs font-mono font-semibold text-slate-500 tabular-nums">
          <span>{formatDuration(Math.floor(currentTime))}</span>
          <span>{formatDuration(duration)}</span>
        </div>
      </div>

      {/* Play, Pause, Replay Controls */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={handlePlay}
          disabled={isPlaying || listensExhausted}
          className="game-btn-3d inline-flex items-center gap-2 rounded-xl bg-gradient-to-b from-sky-400 to-sky-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_3px_0_0_#0369a1] hover:brightness-105 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <Play className="h-4 w-4 fill-current" aria-hidden="true" />
          <span>Play (Phát)</span>
        </button>

        <button
          type="button"
          onClick={handlePause}
          disabled={!isPlaying}
          className="game-btn-3d inline-flex items-center gap-2 rounded-xl border-2 border-amber-300 bg-amber-50 px-4 py-2 text-xs sm:text-sm font-bold text-amber-900 shadow-[0_3px_0_0_#fde68a] hover:bg-amber-100 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <Pause className="h-4 w-4" aria-hidden="true" />
          <span>Pause (Tạm dừng)</span>
        </button>

        <button
          type="button"
          onClick={handleReplay}
          disabled={maxListens !== null && listenCount >= maxListens}
          className="game-btn-3d inline-flex items-center gap-2 rounded-xl border-2 border-violet-200 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-violet-800 shadow-[0_3px_0_0_#ddd6fe] hover:bg-violet-50 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Replay (Nghe lại)</span>
        </button>
      </div>

      {maxListens !== null && listenCount >= maxListens && !isPlaying && (
        <p className="text-xs font-semibold text-amber-700">
          Em đã sử dụng hết {maxListens} lượt nghe cho câu hỏi này. Hãy chọn đáp án nhé!
        </p>
      )}

      {audioError && (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
            <span>{audioError}</span>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="rounded-lg bg-rose-600 px-3 py-1 font-bold text-white hover:bg-rose-700"
          >
            Thử lại
          </button>
        </div>
      )}
    </div>
  );
}
