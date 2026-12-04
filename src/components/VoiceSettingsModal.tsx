import { useState } from 'react';
import {
  Mic,
  Music,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Upload,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  cleanMarkupForDisplay,
  MC_VOICE_PROFILES,
  type McVoiceState,
} from '../data/mcVoiceScripts';
import { useMcVoiceEngine } from '../utils/mcVoiceEngine';

interface VoiceSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ORDERED_STATES: McVoiceState[] = [
  'welcome',
  'intro_game',
  'rules_guide',
  'curiosity',
  'focus_question',
  'listen_music',
  'praise_correct',
  'encourage_wrong',
  'high_score',
  'finish_game',
  'gentle_reminder',
];

export function VoiceSettingsModal({
  isOpen,
  onClose,
}: VoiceSettingsModalProps) {
  const {
    prefs,
    speaking,
    bgmState,
    customClips,
    diagnostics,
    setMcVoiceEnabled,
    setMcVolume,
    setBgmEnabled,
    setBgmVolume,
    setCustomMcVoiceClip,
    removeCustomMcVoiceClip,
    speakMcState,
    stopMcVoice,
  } = useMcVoiceEngine();

  const [uploadError, setUploadError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleUploadVoiceFile = (
    state: McVoiceState,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setUploadError(
        'File ghi âm vượt quá 1,5 MB. Vui lòng chọn đoạn thu âm ngắn gọn hơn.',
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCustomMcVoiceClip(state, file.name, reader.result);
      }
    };
    reader.onerror = () => {
      setUploadError('Không thể đọc file âm thanh này.');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border-2 border-sky-200 bg-white p-6 shadow-2xl space-y-6">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-sm">
              <SlidersHorizontal className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-sky-700">
                Phòng thu & Điều khiển âm thanh
              </p>
              <h2
                id="voice-settings-title"
                className="font-display text-xl font-bold text-slate-900"
              >
                Quản lý Giọng Cô giáo MC & Nhạc nền
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cài đặt âm thanh"
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Main Mixer: MC Voice & Background Music */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {/* MC Voice Control */}
          <div className="rounded-2xl border-2 border-amber-200 bg-amber-50/60 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mic className="h-4 w-4 text-amber-700" aria-hidden="true" />
                <span className="text-sm font-bold text-slate-900">
                  Giọng Cô giáo MC
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMcVoiceEnabled(!prefs.mcVoiceEnabled)}
                className={`rounded-xl px-3 py-1 text-xs font-extrabold transition-colors ${
                  prefs.mcVoiceEnabled
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {prefs.mcVoiceEnabled ? 'Đang BẬT' : 'Đang TẮT'}
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-slate-600">
                <span>Âm lượng giọng MC</span>
                <span className="font-mono tabular-nums">
                  {Math.round(prefs.mcVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={prefs.mcVolume}
                onChange={(e) => setMcVolume(Number(e.target.value))}
                aria-label="Âm lượng giọng MC"
                className="w-full accent-amber-500 cursor-pointer"
              />
            </div>

            <p className="text-[11px] text-slate-600 leading-relaxed">
              Khóa cố định một giọng nữ cô giáo duy nhất trên toàn bộ màn hình và tự ngắt khi phát nhạc câu hỏi.
            </p>
          </div>

          {/* Game Background Music Control (nhac nen.mp3) */}
          <div className="rounded-2xl border-2 border-violet-200 bg-violet-50/60 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Music className="h-4 w-4 text-violet-700" aria-hidden="true" />
                <span className="text-sm font-bold text-slate-900">
                  Nhạc nền trò chơi
                </span>
              </div>
              <button
                type="button"
                onClick={() => setBgmEnabled(!prefs.bgmEnabled)}
                className={`rounded-xl px-3 py-1 text-xs font-extrabold transition-colors ${
                  prefs.bgmEnabled
                    ? 'bg-violet-600 text-white'
                    : 'bg-slate-200 text-slate-600'
                }`}
              >
                {prefs.bgmEnabled ? 'Đang BẬT' : 'Đang TẮT'}
              </button>
            </div>

            <div className="space-y-1">
              <div className="flex justify-between text-xs font-semibold text-slate-600">
                <span>Âm lượng nhạc nền</span>
                <span className="font-mono tabular-nums">
                  {Math.round(prefs.bgmVolume * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={prefs.bgmVolume}
                onChange={(e) => setBgmVolume(Number(e.target.value))}
                aria-label="Âm lượng nhạc nền"
                className="w-full accent-violet-600 cursor-pointer"
              />
            </div>

            <p className="text-[11px] text-slate-600 leading-relaxed">
              {bgmState.mutedByQuestionAudio
                ? 'Đang tạm tắt hoàn toàn để học sinh tập trung nghe câu hỏi âm nhạc / chúc mừng.'
                : bgmState.isDucked
                  ? 'Đang tự động giảm nhỏ để giọng cô giáo MC nổi bật rõ ràng.'
                  : 'Nhạc nền tự động nhỏ lại khi cô giáo nói và tắt hoàn toàn ở câu hỏi nghe nhạc.'}
            </p>
          </div>
        </div>

        {/* Honest Technical Status Disclosure (Section VIII) */}
        <div className="rounded-2xl border border-sky-200 bg-sky-50/80 px-4 py-3 text-xs text-slate-700 space-y-1.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>
              Cấu hình giọng khóa cố định:{' '}
              <strong>
                Một giọng nữ cô giáo tiếng Việt duy nhất (
                {diagnostics.serverTtsStatus === 'gemini-tts'
                  ? `Gemini TTS: ${diagnostics.lockedGeminiVoice}`
                  : `Neural Voice: ${diagnostics.activeServerVoiceName}`}
                )
              </strong>
            </span>
            {speaking.isSpeaking && (
              <button
                type="button"
                onClick={stopMcVoice}
                className="inline-flex items-center gap-1 rounded-lg bg-rose-100 px-2.5 py-1 font-bold text-rose-700 hover:bg-rose-200"
              >
                <VolumeX className="h-3.5 w-3.5" />
                <span>Dừng phát</span>
              </button>
            )}
          </div>

          <p className="text-[11px] text-slate-600 leading-relaxed">
            {diagnostics.serverTtsStatus === 'gemini-tts'
              ? 'Trạng thái: Đang sử dụng giọng nữ tổng hợp biểu cảm Gemini TTS khóa cố định một người nói cho toàn bộ 11 sắc thái.'
              : diagnostics.serverTtsStatus === 'unavailable-error'
                ? `Lưu ý kỹ thuật: Máy chủ giọng nói tạm thời gián đoạn — hệ thống đang giới hạn chỉ dùng giọng nữ tiếng Việt trình duyệt (${diagnostics.lockedBrowserVoiceName ?? 'không tìm thấy giọng nữ cục bộ'}) và chặn hoàn toàn giọng nam.`
                : `Trạng thái: Đang dùng thống nhất một giọng nữ tiếng Việt chuẩn (${diagnostics.lockedEdgeVoice}) cho toàn bộ các màn hình, câu hỏi và thông báo. Nếu muốn thay bằng giọng thật của riêng mình, cô giáo có thể tải file thu âm cho các tình huống bên dưới.`}
          </p>

          {diagnostics.partialCustomClips && (
            <p className="text-[11px] font-semibold text-amber-800">
              Lưu ý đồng bộ: Cô đang tải lên file thu âm cho một số tình huống. Để giữ 100% cùng một giọng người thật, nên tải đủ cho cả 11 tình huống cùng một người đọc.
            </p>
          )}
        </div>

        {uploadError && (
          <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700">
            {uploadError}
          </p>
        )}

        {/* 11 Expressive Voice States Preview + Optional Custom Teacher Recording */}
        <div className="space-y-2.5">
          <p className="text-sm font-bold text-slate-900">
            Nghe thử 11 sắc thái biểu cảm (cùng một giọng nữ cô giáo)
          </p>

          <div className="divide-y divide-slate-100 rounded-2xl border border-slate-200">
            {ORDERED_STATES.map((state) => {
              const profile = MC_VOICE_PROFILES[state];
              const custom = customClips[state];
              const isThisSpeaking =
                speaking.isSpeaking && speaking.state === state;
              const previewText = cleanMarkupForDisplay(profile.lines[0]);

              return (
                <div
                  key={state}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5"
                >
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-extrabold text-indigo-700">
                        {profile.label}
                      </span>
                      {custom && (
                        <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-800">
                          File thu âm: {custom.fileName}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-2">
                      “{previewText}”
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() =>
                        void speakMcState(state, {
                          force: true,
                          allowDuringMusic: true,
                        })
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                        isThisSpeaking
                          ? 'bg-amber-400 text-slate-950'
                          : 'bg-sky-100 text-sky-800 hover:bg-sky-200'
                      }`}
                    >
                      {isThisSpeaking ? (
                        <Volume2 className="h-3.5 w-3.5" />
                      ) : (
                        <Play className="h-3.5 w-3.5 fill-current" />
                      )}
                      <span>{isThisSpeaking ? 'Đang phát' : 'Nghe thử'}</span>
                    </button>

                    <label className="cursor-pointer inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Thay file</span>
                      <input
                        type="file"
                        accept="audio/*"
                        onChange={(e) => handleUploadVoiceFile(state, e)}
                        className="sr-only"
                      />
                    </label>

                    {custom && (
                      <button
                        type="button"
                        onClick={() => removeCustomMcVoiceClip(state)}
                        title="Khôi phục giọng mặc định"
                        className="rounded-xl border border-rose-200 bg-rose-50 p-1.5 text-rose-700 hover:bg-rose-100"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
