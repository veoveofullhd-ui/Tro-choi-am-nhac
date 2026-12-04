import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  FileAudio,
  Pause,
  Play,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import { HK1_THEMES } from '../data/curriculum';
import type {
  MelodyQuestion,
  MelodyQuestionType,
  PendingAudioFile,
  ThemeId,
} from '../types/music';
import { notifyQuestionAudioActive } from '../utils/audioSynth';
import { formatDuration } from '../utils/quizEngine';

interface AudioManagerViewProps {
  melodyQuestions: MelodyQuestion[];
  pendingFiles: PendingAudioFile[];
  onAddPendingFile: (file: PendingAudioFile) => void;
  onRemovePendingFile: (id: string) => void;
  onPublishPendingAsQuestion: (pendingId: string, q: MelodyQuestion) => void;
  onDeleteCustomMelodyQuestion: (id: string) => void;
  onBackToMelodyHub: () => void;
}

const IMAGE_CHOICES = [
  { label: 'Chủ đề 1: Âm thanh ngày mới (SGK)', src: '/assets/sgk/theme_1.jpg' },
  { label: 'Chủ đề 2: Giai điệu quê hương (SGK)', src: '/assets/sgk/theme_2.jpg' },
  { label: 'Chủ đề 3: Thầy cô với chúng em (SGK)', src: '/assets/sgk/theme_3.jpg' },
  { label: 'Chủ đề 4: Vui đón Tết (SGK)', src: '/assets/sgk/theme_4.jpg' },
];

const QUESTION_TYPE_OPTIONS: { value: MelodyQuestionType; label: string }[] = [
  { value: 'listen_song_title', label: 'Dạng 1: Nghe giai điệu – Chọn tên bài hát' },
  { value: 'listen_next_lyric', label: 'Dạng 2: Nghe giai điệu – Chọn lời ca tiếp theo' },
  { value: 'listen_fill_blank', label: 'Dạng 3: Nghe giai điệu – Điền từ còn thiếu' },
  { value: 'listen_content', label: 'Dạng 4: Nghe giai điệu – Nhận biết nội dung' },
];

export function AudioManagerView({
  melodyQuestions,
  pendingFiles,
  onAddPendingFile,
  onRemovePendingFile,
  onPublishPendingAsQuestion,
  onDeleteCustomMelodyQuestion,
  onBackToMelodyHub,
}: AudioManagerViewProps) {
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  // Add new pending audio file form
  const [newFileName, setNewFileName] = useState('');
  const [newAudioUrl, setNewAudioUrl] = useState('');
  const [newDuration, setNewDuration] = useState(12);
  const [uploadError, setUploadError] = useState('');

  // Configure pending file into a verified MelodyQuestion
  const [configuringFile, setConfiguringFile] =
    useState<PendingAudioFile | null>(null);
  const [cfgThemeId, setCfgThemeId] = useState<ThemeId>('chu-de-1');
  const [cfgType, setCfgType] =
    useState<MelodyQuestionType>('listen_song_title');
  const [cfgSongTitle, setCfgSongTitle] = useState('');
  const [cfgAuthor, setCfgAuthor] = useState('');
  const [cfgSgkPage, setCfgSgkPage] = useState('');
  const [cfgQuestion, setCfgQuestion] = useState(
    'Em hãy lắng nghe giai điệu và chọn tên bài hát đúng.',
  );
  const [cfgLyricPrompt, setCfgLyricPrompt] = useState('');
  const [cfgLyrics, setCfgLyrics] = useState('');
  const [cfgImageSrc, setCfgImageSrc] = useState(IMAGE_CHOICES[0].src);
  const [cfgOptA, setCfgOptA] = useState('');
  const [cfgOptB, setCfgOptB] = useState('');
  const [cfgOptC, setCfgOptC] = useState('');
  const [cfgOptD, setCfgOptD] = useState('');
  const [cfgCorrectIndex, setCfgCorrectIndex] = useState<0 | 1 | 2 | 3>(0);
  const [cfgExplanation, setCfgExplanation] = useState('');
  const [cfgError, setCfgError] = useState('');

  useEffect(() => {
    return () => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
      notifyQuestionAudioActive(false);
    };
  }, []);

  const togglePreview = (id: string, url: string) => {
    if (playingId === id && previewAudioRef.current) {
      previewAudioRef.current.pause();
      previewAudioRef.current.currentTime = 0;
      setPlayingId(null);
      notifyQuestionAudioActive(false);
      return;
    }

    if (previewAudioRef.current) {
      previewAudioRef.current.pause();
    }

    const audio = new Audio(url);
    previewAudioRef.current = audio;
    audio.onended = () => {
      setPlayingId(null);
      notifyQuestionAudioActive(false);
    };
    audio.onerror = () => {
      setPlayingId(null);
      notifyQuestionAudioActive(false);
    };
    notifyQuestionAudioActive(true);
    setPlayingId(id);
    void audio.play().catch(() => {
      setPlayingId(null);
      notifyQuestionAudioActive(false);
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    // Read small audio clip cleanly as Data URL for browser persistence
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        setUploadError('Không thể đọc file âm thanh vừa chọn.');
        return;
      }

      const probe = new Audio(dataUrl);
      probe.onloadedmetadata = () => {
        const dur = Number.isFinite(probe.duration)
          ? Math.max(1, Math.round(probe.duration))
          : 10;
        onAddPendingFile({
          id: `PEND-${Date.now().toString().slice(-6)}`,
          fileName: file.name,
          audioUrl: dataUrl,
          durationSeconds: dur,
          addedAt: new Date().toISOString(),
          note: 'Chưa liên kết bài hát và lời ca SGK (không tự ghép theo tên file).',
        });
      };
      probe.onerror = () => {
        setUploadError(
          'Định dạng âm thanh không được trình duyệt hỗ trợ. Vui lòng chọn file MP3 hoặc WAV.',
        );
      };
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleAddByPath = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFileName.trim() || !newAudioUrl.trim()) {
      setUploadError('Vui lòng nhập tên file và đường dẫn file âm thanh.');
      return;
    }
    setUploadError('');
    onAddPendingFile({
      id: `PEND-${Date.now().toString().slice(-6)}`,
      fileName: newFileName.trim(),
      audioUrl: newAudioUrl.trim(),
      durationSeconds: Math.max(1, Number(newDuration) || 10),
      addedAt: new Date().toISOString(),
      note: 'Chưa liên kết bài hát và lời ca SGK.',
    });
    setNewFileName('');
    setNewAudioUrl('');
  };

  const openConfigurePending = (file: PendingAudioFile) => {
    setConfiguringFile(file);
    setCfgSongTitle('');
    setCfgAuthor('');
    setCfgSgkPage('');
    setCfgQuestion('Em hãy lắng nghe giai điệu và chọn tên bài hát đúng.');
    setCfgLyricPrompt('');
    setCfgLyrics('');
    setCfgOptA('');
    setCfgOptB('');
    setCfgOptC('');
    setCfgOptD('');
    setCfgCorrectIndex(0);
    setCfgExplanation('');
    setCfgError('');
  };

  const handleSaveConfiguredQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!configuringFile) return;

    if (
      !cfgSongTitle.trim() ||
      !cfgAuthor.trim() ||
      !cfgSgkPage.trim() ||
      !cfgQuestion.trim() ||
      !cfgLyrics.trim() ||
      !cfgOptA.trim() ||
      !cfgOptB.trim() ||
      !cfgOptC.trim() ||
      !cfgOptD.trim() ||
      !cfgExplanation.trim()
    ) {
      setCfgError(
        'Vui lòng điền đầy đủ: tên bài hát SGK, tác giả, trang SGK, câu hỏi, lời bài hát chính xác, 4 phương án và giải thích.',
      );
      return;
    }

    const opts: [string, string, string, string] = [
      cfgOptA.trim(),
      cfgOptB.trim(),
      cfgOptC.trim(),
      cfgOptD.trim(),
    ];

    const themeObj = HK1_THEMES.find((t) => t.id === cfgThemeId);
    const created: MelodyQuestion = {
      id: `MEL-GV-${Date.now().toString().slice(-5)}`,
      type: cfgType,
      themeId: cfgThemeId,
      lessonId: themeObj?.lessons[0]?.id ?? 'cd1-hat',
      songTitle: cfgSongTitle.trim(),
      author: cfgAuthor.trim(),
      audioFile: configuringFile.audioUrl,
      audioFileName: configuringFile.fileName,
      imageSrc: cfgImageSrc,
      imageAlt: `Minh họa bài hát ${cfgSongTitle.trim()}`,
      question: cfgQuestion.trim(),
      lyricPrompt: cfgLyricPrompt.trim() || undefined,
      lyrics: cfgLyrics.trim(),
      options: opts,
      correctIndex: cfgCorrectIndex,
      correctAnswer: opts[cfgCorrectIndex],
      explanation: cfgExplanation.trim(),
      source: `SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (${cfgSgkPage.trim()})`,
      sgkPage: cfgSgkPage.trim(),
      durationSeconds: configuringFile.durationSeconds,
      maxListens: null,
      isCustom: true,
    };

    onPublishPendingAsQuestion(configuringFile.id, created);
    setConfiguringFile(null);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-3xl border-2 border-sky-200 bg-white/95 p-6 shadow-sm">
        <div className="space-y-1">
          <p className="text-xs font-bold text-sky-700">
            Quản lý dữ liệu âm thanh · Không tự ghép bài hát theo tên file
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Quản lý File Âm Thanh & Câu Hỏi Nghe Nhạc
          </h1>
          <p className="text-sm text-slate-600">
            Thêm file nhạc mới (MP3/WAV) vào danh sách chờ cấu hình và liên kết
            đầy đủ bài hát SGK, lời ca chính xác, hình minh họa cùng 4 đáp án.
          </p>
        </div>

        <button
          type="button"
          onClick={onBackToMelodyHub}
          className="game-btn-3d inline-flex items-center gap-2 rounded-2xl border-2 border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-bold text-violet-800 shadow-[0_3px_0_0_#ddd6fe] hover:bg-violet-100 whitespace-nowrap shrink-0"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Quay lại Thử tài nghe giai điệu</span>
        </button>
      </div>

      {/* Add New Audio File Panel */}
      <section className="rounded-3xl border-2 border-violet-200 bg-white/95 p-6 shadow-sm space-y-5">
        <div className="flex items-center gap-2.5">
          <FileAudio className="h-5 w-5 text-violet-600" />
          <h2 className="font-display text-lg font-bold text-slate-900">
            Bổ sung file âm thanh mới vào Danh sách chờ cấu hình
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {/* Option A: Upload file from device */}
          <div className="rounded-2xl border border-dashed border-violet-300 bg-violet-50/50 p-5 space-y-3">
            <p className="text-sm font-bold text-slate-900">
              Cách 1: Tải lên file MP3 / WAV từ máy tính
            </p>
            <p className="text-xs text-slate-600">
              File tải lên sẽ được đưa vào danh sách chờ cấu hình để giáo viên
              tự xác nhận bài hát SGK và lời ca, tuyệt đối không tự động đoán từ
              tên file.
            </p>
            <label className="game-btn-3d inline-flex cursor-pointer items-center gap-2 rounded-xl bg-gradient-to-b from-violet-500 to-indigo-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-[0_3px_0_0_#4338ca]">
              <Upload className="h-4 w-4" />
              <span>Chọn file âm thanh (MP3/WAV)</span>
              <input
                type="file"
                accept="audio/mp3,audio/mpeg,audio/wav,audio/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Option B: Add static path */}
          <form
            onSubmit={handleAddByPath}
            className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-3"
          >
            <p className="text-sm font-bold text-slate-900">
              Cách 2: Nhập đường dẫn file âm thanh đã có
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <input
                type="text"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                placeholder="Tên file (vd: bai_hat.mp3)"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={newAudioUrl}
                onChange={(e) => setNewAudioUrl(e.target.value)}
                placeholder="Đường dẫn (vd: /assets/aistudio/...)"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                type="number"
                min={1}
                max={300}
                value={newDuration}
                onChange={(e) => setNewDuration(Number(e.target.value))}
                placeholder="Thời lượng (giây)"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-4 py-2 text-xs font-bold text-white hover:bg-sky-700"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Đưa vào danh sách chờ cấu hình</span>
            </button>
          </form>
        </div>

        {uploadError && (
          <div className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{uploadError}</span>
          </div>
        )}
      </section>

      {/* Pending Queue */}
      <section className="rounded-3xl border-2 border-amber-200 bg-white/95 p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-amber-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Danh sách file chờ cấu hình ({pendingFiles.length})
            </h2>
          </div>
        </div>

        {pendingFiles.length === 0 ? (
          <p className="text-sm text-slate-500">
            Hiện không có file nào chờ cấu hình. Mọi file âm thanh đã được liên
            kết đầy đủ với câu hỏi và lời ca SGK.
          </p>
        ) : (
          <div className="space-y-3">
            {pendingFiles.map((file) => (
              <div
                key={file.id}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-amber-200 bg-amber-50/50 p-4"
              >
                <div className="space-y-1">
                  <p className="text-sm font-bold text-slate-900">
                    {file.fileName}
                  </p>
                  <p className="text-xs text-slate-600">
                    Thời lượng: {formatDuration(file.durationSeconds)} · Trạng thái:{' '}
                    <span className="font-semibold text-amber-800">
                      Chờ liên kết bài hát & câu hỏi SGK
                    </span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => togglePreview(file.id, file.audioUrl)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                  >
                    {playingId === file.id ? (
                      <>
                        <Pause className="h-3.5 w-3.5" />
                        <span>Dừng nghe</span>
                      </>
                    ) : (
                      <>
                        <Play className="h-3.5 w-3.5" />
                        <span>Nghe thử</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => openConfigurePending(file)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-amber-700"
                  >
                    <span>Cấu hình câu hỏi</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemovePendingFile(file.id)}
                    aria-label="Xóa file chờ"
                    className="inline-flex items-center rounded-xl border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Inline Configuration Form for selected Pending File */}
        {configuringFile && (
          <form
            onSubmit={handleSaveConfiguredQuestion}
            className="mt-4 rounded-2xl border-2 border-sky-300 bg-sky-50/40 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-slate-900">
                Liên kết file “{configuringFile.fileName}” với bài hát SGK
              </h3>
              <button
                type="button"
                onClick={() => setConfiguringFile(null)}
                className="text-xs font-semibold text-slate-500 hover:text-slate-800"
              >
                Đóng
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Chủ đề SGK
                </label>
                <select
                  value={cfgThemeId}
                  onChange={(e) => setCfgThemeId(e.target.value as ThemeId)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {HK1_THEMES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.title}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Dạng câu hỏi
                </label>
                <select
                  value={cfgType}
                  onChange={(e) =>
                    setCfgType(e.target.value as MelodyQuestionType)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {QUESTION_TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tên bài hát SGK
                </label>
                <input
                  type="text"
                  value={cfgSongTitle}
                  onChange={(e) => setCfgSongTitle(e.target.value)}
                  placeholder="Ví dụ: Chuông gió leng keng"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tác giả / Dân ca & Trang SGK
                </label>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="text"
                    value={cfgAuthor}
                    onChange={(e) => setCfgAuthor(e.target.value)}
                    placeholder="Tác giả"
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  />
                  <input
                    type="text"
                    value={cfgSgkPage}
                    onChange={(e) => setCfgSgkPage(e.target.value)}
                    placeholder="Trang..."
                    className="rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Nội dung câu hỏi
                </label>
                <input
                  type="text"
                  value={cfgQuestion}
                  onChange={(e) => setCfgQuestion(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Câu hát gợi ý / chỗ trống (tùy chọn)
                </label>
                <input
                  type="text"
                  value={cfgLyricPrompt}
                  onChange={(e) => setCfgLyricPrompt(e.target.value)}
                  placeholder='Ví dụ: "Leng keng leng keng, [ … ]"'
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Lời bài hát chính xác trong đoạn nhạc (đối chiếu SGK)
              </label>
              <textarea
                rows={2}
                value={cfgLyrics}
                onChange={(e) => setCfgLyrics(e.target.value)}
                placeholder="Nhập chính xác lời ca có trong file âm thanh..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              <input
                type="text"
                value={cfgOptA}
                onChange={(e) => setCfgOptA(e.target.value)}
                placeholder="Phương án A"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={cfgOptB}
                onChange={(e) => setCfgOptB(e.target.value)}
                placeholder="Phương án B"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={cfgOptC}
                onChange={(e) => setCfgOptC(e.target.value)}
                placeholder="Phương án C"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
              <input
                type="text"
                value={cfgOptD}
                onChange={(e) => setCfgOptD(e.target.value)}
                placeholder="Phương án D"
                className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Đáp án đúng
                </label>
                <select
                  value={cfgCorrectIndex}
                  onChange={(e) =>
                    setCfgCorrectIndex(Number(e.target.value) as 0 | 1 | 2 | 3)
                  }
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value={0}>Phương án A</option>
                  <option value={1}>Phương án B</option>
                  <option value={2}>Phương án C</option>
                  <option value={3}>Phương án D</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Hình minh họa SGK phù hợp
                </label>
                <select
                  value={cfgImageSrc}
                  onChange={(e) => setCfgImageSrc(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  {IMAGE_CHOICES.map((img) => (
                    <option key={img.src} value={img.src}>
                      {img.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Giải thích ngắn gọn theo SGK
                </label>
                <input
                  type="text"
                  value={cfgExplanation}
                  onChange={(e) => setCfgExplanation(e.target.value)}
                  placeholder="Giải thích đáp án..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>

            {cfgError && (
              <p className="text-xs font-bold text-rose-700">{cfgError}</p>
            )}

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfiguringFile(null)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Lưu & Đưa vào trò chơi
              </button>
            </div>
          </form>
        )}
      </section>

      {/* Configured Audio Questions Table */}
      <section className="rounded-3xl border-2 border-slate-200 bg-white/95 shadow-sm overflow-hidden">
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            <h2 className="font-display text-lg font-bold text-slate-900">
              Danh sách câu hỏi nghe giai điệu đã liên kết ({melodyQuestions.length})
            </h2>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {melodyQuestions.map((q) => (
            <div
              key={q.id}
              className="flex flex-col gap-4 p-5 sm:flex-row sm:items-start sm:justify-between hover:bg-slate-50/70"
            >
              <div className="flex items-start gap-4">
                <img
                  src={q.imageSrc}
                  alt={q.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-16 w-20 shrink-0 rounded-xl border border-slate-200 bg-white object-contain p-0.5"
                />
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-sky-700">
                    {q.id} · {q.songTitle} ({q.sgkPage}) · File: {q.audioFileName} ·{' '}
                    {formatDuration(q.durationSeconds)}
                  </p>
                  <p className="text-sm font-bold text-slate-900">{q.question}</p>
                  {q.lyricPrompt && (
                    <p className="text-xs font-semibold text-violet-700">
                      {q.lyricPrompt}
                    </p>
                  )}
                  <p className="text-xs text-slate-600 italic">
                    Lời ca SGK: “{q.lyrics}”
                  </p>
                  <p className="text-xs font-bold text-emerald-700">
                    Đáp án đúng: {q.correctAnswer}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => togglePreview(q.id, q.audioFile)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-bold text-sky-800 hover:bg-sky-100"
                >
                  {playingId === q.id ? (
                    <>
                      <Pause className="h-3.5 w-3.5" />
                      <span>Dừng</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" />
                      <span>Nghe</span>
                    </>
                  )}
                </button>
                {q.isCustom && (
                  <button
                    type="button"
                    onClick={() => onDeleteCustomMelodyQuestion(q.id)}
                    aria-label="Xóa câu hỏi nghe nhạc tự thêm"
                    className="inline-flex items-center rounded-xl border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
