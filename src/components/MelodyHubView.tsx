import { motion } from 'motion/react';
import {
  ArrowLeft,
  FolderCog,
  Headphones,
  ListMusic,
  Music,
  Play,
  SlidersHorizontal,
  Sparkles,
} from 'lucide-react';
import type {
  MelodyQuestion,
  MelodyQuestionType,
  PendingAudioFile,
} from '../types/music';
import { MusicMascot } from './MusicMascot';

interface MelodyHubViewProps {
  melodyQuestions: MelodyQuestion[];
  pendingFiles: PendingAudioFile[];
  maxListens: number | null;
  onChangeMaxListens: (limit: number | null) => void;
  onStartAll: () => void;
  onStartMixed20: () => void;
  onStartByType: (type: MelodyQuestionType) => void;
  onStartBySong: (songTitle: string) => void;
  onOpenAudioManager: () => void;
  onBackHome: () => void;
}

const TYPE_CARDS: {
  type: MelodyQuestionType;
  title: string;
  desc: string;
  color: string;
  shadow: string;
  symbol: string;
}[] = [
  {
    type: 'listen_song_title',
    title: 'Dạng 1: Nghe giai điệu – Chọn tên bài hát',
    desc: 'Lắng nghe đoạn nhạc cắt từ bài hát SGK và gọi đúng tên bài hát.',
    color: 'border-sky-200 hover:border-sky-400 bg-gradient-to-br from-sky-50/90 to-white',
    shadow: 'shadow-[0_4px_0_0_#bae6fd]',
    symbol: '𝄞',
  },
  {
    type: 'listen_next_lyric',
    title: 'Dạng 2: Nghe giai điệu – Chọn lời ca tiếp theo',
    desc: 'Nghe đoạn nhạc có lời và tìm câu hát tiếp nối chính xác theo SGK.',
    color: 'border-violet-200 hover:border-violet-400 bg-gradient-to-br from-violet-50/90 to-white',
    shadow: 'shadow-[0_4px_0_0_#ddd6fe]',
    symbol: '♫',
  },
  {
    type: 'listen_fill_blank',
    title: 'Dạng 3: Nghe giai điệu – Điền từ còn thiếu',
    desc: 'Hoàn thành từ hoặc cụm từ còn khuyết trong câu hát vừa nghe.',
    color: 'border-rose-200 hover:border-rose-400 bg-gradient-to-br from-rose-50/90 to-white',
    shadow: 'shadow-[0_4px_0_0_#fecdd3]',
    symbol: '♩',
  },
  {
    type: 'listen_content',
    title: 'Dạng 4: Nghe giai điệu – Nhận biết nội dung',
    desc: 'Nhận ra nội dung, hình ảnh và ý nghĩa bài hát qua giai điệu.',
    color: 'border-teal-200 hover:border-teal-400 bg-gradient-to-br from-teal-50/90 to-white',
    shadow: 'shadow-[0_4px_0_0_#99f6e4]',
    symbol: '♬',
  },
];

export function MelodyHubView({
  melodyQuestions,
  pendingFiles,
  maxListens,
  onChangeMaxListens,
  onStartAll,
  onStartMixed20,
  onStartByType,
  onStartBySong,
  onOpenAudioManager,
  onBackHome,
}: MelodyHubViewProps) {
  const uniqueSongs = Array.from(
    new Map(
      melodyQuestions.map((q) => [
        q.songTitle,
        {
          songTitle: q.songTitle,
          author: q.author,
          sgkPage: q.sgkPage,
          imageSrc: q.imageSrc,
          durationSeconds: q.durationSeconds,
          count: melodyQuestions.filter((item) => item.songTitle === q.songTitle)
            .length,
        },
      ]),
    ).values(),
  );

  return (
    <main className="relative overflow-hidden mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* Top Banner */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="rounded-3xl border-2 border-violet-200/90 bg-gradient-to-br from-white via-sky-50/85 to-violet-50/85 p-6 sm:p-8 shadow-md space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBackHome}
            className="game-btn-3d inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 shadow-[0_2px_0_0_#cbd5e1] hover:bg-slate-50"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Về trang chủ</span>
          </button>

          <button
            type="button"
            onClick={onOpenAudioManager}
            className="game-btn-3d inline-flex items-center gap-2 rounded-xl border-2 border-sky-200 bg-white px-4 py-2 text-xs sm:text-sm font-bold text-sky-800 shadow-[0_3px_0_0_#bae6fd] hover:bg-sky-50 whitespace-nowrap"
          >
            <FolderCog className="h-4 w-4 text-sky-600" />
            <span>
              Quản lý file âm thanh
              {pendingFiles.length > 0 ? ` (${pendingFiles.length} chờ cấu hình)` : ''}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs sm:text-sm font-bold text-violet-700">
              Sân khấu Âm nhạc Thiếu nhi · SGK Âm nhạc 4 – Kết nối tri thức
            </p>
            <h1 className="font-display text-2xl sm:text-4xl font-bold text-slate-900 leading-tight">
              🎵 THỬ TÀI NGHE GIAI ĐIỆU
            </h1>
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              Lắng nghe các đoạn nhạc cắt trực tiếp từ bài hát trong SGK Âm nhạc
              4 Học kì I để nhận biết tên bài hát, nối tiếp câu hát, điền từ còn
              thiếu và khám phá ý nghĩa lời ca.
            </p>

            <div className="space-y-3 pt-1">
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={
                    melodyQuestions.length >= 20 ? onStartAll : onStartMixed20
                  }
                  disabled={melodyQuestions.length === 0}
                  className="game-btn-3d inline-flex items-center gap-2.5 rounded-2xl bg-gradient-to-b from-violet-500 to-indigo-600 px-6 py-3.5 text-sm sm:text-base font-bold text-white shadow-[0_5px_0_0_#4338ca] hover:brightness-105 disabled:opacity-50 whitespace-nowrap"
                >
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span>
                    {melodyQuestions.length >= 20
                      ? 'CHƠI LƯỢT 20 CÂU NGHE GIAI ĐIỆU'
                      : `CHƠI 20 CÂU (${melodyQuestions.length} NGHE NHẠC + ${20 - melodyQuestions.length} CÂU SGK)`}
                  </span>
                </button>

                {melodyQuestions.length < 20 && (
                  <button
                    type="button"
                    onClick={onStartAll}
                    className="game-btn-3d inline-flex items-center gap-2 rounded-2xl border-2 border-violet-200 bg-white px-4 py-3 text-xs sm:text-sm font-bold text-violet-800 hover:bg-violet-50"
                  >
                    <span>Kiểm tra ngân hàng ({melodyQuestions.length}/20 câu)</span>
                  </button>
                )}
              </div>

              {melodyQuestions.length < 20 && (
                <p className="text-xs text-slate-600">
                  Ngân hàng nghe giai điệu riêng hiện có{' '}
                  <strong>{melodyQuestions.length}/20 câu</strong>. Mỗi lượt chơi chuẩn gồm{' '}
                  <strong>20 câu (0,5 điểm/câu, tối đa 10,0 điểm)</strong> — hệ thống tự động kết hợp thêm câu hỏi bài hát SGK để đủ 20 câu không trùng lặp.
                </p>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border-2 border-white bg-white/90 p-4 shadow-sm space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-700">
                <SlidersHorizontal className="h-4 w-4 text-violet-600" />
                <span>Cấu hình số lần nghe lại mỗi câu</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Không giới hạn', value: null },
                  { label: 'Tối đa 3 lần', value: 3 },
                  { label: 'Tối đa 2 lần', value: 2 },
                ].map((opt) => {
                  const active = maxListens === opt.value;
                  return (
                    <button
                      key={String(opt.value)}
                      type="button"
                      onClick={() => onChangeMaxListens(opt.value)}
                      className={`rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors ${
                        active
                          ? 'border-violet-500 bg-violet-600 text-white shadow-xs'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <MusicMascot
              mood="happy"
              title="Mèo Mi-Mi hướng dẫn"
              message="Khi vào câu hỏi, em bấm nút Play để nghe giai điệu nhé! Nhạc sẽ chỉ phát khi em bấm Play."
              compact
            />
          </div>
        </div>
      </motion.section>

      {/* 4 Question Formats */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Headphones className="h-5 w-5 text-violet-600" />
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Chọn thử thách theo dạng câu hỏi nghe nhạc
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TYPE_CARDS.map((card) => {
            const count = melodyQuestions.filter((q) => q.type === card.type).length;
            return (
              <button
                key={card.type}
                type="button"
                onClick={() => onStartByType(card.type)}
                disabled={count === 0}
                className={`group flex flex-col justify-between rounded-3xl border-2 p-5 text-left transition-transform duration-150 hover:-translate-y-1 disabled:opacity-50 ${card.color} ${card.shadow}`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-xl font-bold text-slate-800 shadow-xs">
                      {card.symbol}
                    </span>
                    <span className="text-xs font-bold text-slate-600 tabular-nums">
                      {count} câu hỏi
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-slate-900">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {card.desc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-violet-700 group-hover:underline">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Bắt đầu ngay →</span>
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Songs in Melody Bank */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <ListMusic className="h-5 w-5 text-sky-600" />
          <h2 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
            Các bài hát Học kì I trong phần Nghe giai điệu
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {uniqueSongs.map((song) => (
            <button
              key={song.songTitle}
              type="button"
              onClick={() => onStartBySong(song.songTitle)}
              className="group flex flex-col overflow-hidden rounded-3xl border-2 border-slate-200 bg-white text-left shadow-[0_4px_0_0_#e2e8f0] transition-transform duration-150 hover:-translate-y-1 hover:border-sky-400"
            >
              <div className="aspect-[4/3] w-full overflow-hidden border-b border-slate-100 bg-slate-50 p-1.5">
                <img
                  src={song.imageSrc}
                  alt={song.songTitle}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-contain rounded-xl transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-4 space-y-2">
                <div>
                  <p className="text-xs font-semibold text-sky-700">
                    {song.sgkPage} · {song.durationSeconds} giây · {song.count} câu
                  </p>
                  <h3 className="mt-0.5 font-display text-base font-bold text-slate-900">
                    {song.songTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">{song.author}</p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 pt-1">
                  <Music className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Nghe & trả lời bài này →</span>
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
