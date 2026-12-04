import { useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  BookOpen,
  Gamepad2,
  GraduationCap,
  Headphones,
  Music,
  Play,
  ShieldCheck,
  Sparkles,
  Trophy,
  Tv,
} from 'lucide-react';
import { HK1_THEMES } from '../data/curriculum';
import type { AppView, Question, ThemeId } from '../types/music';
import { MusicMascot } from './MusicMascot';

interface HomeViewProps {
  allQuestions: Question[];
  melodyCount: number;
  missedCount: number;
  completedCount: number;
  onStartQuickReview: () => void;
  onOpenTopics: () => void;
  onOpenMelodyHub: () => void;
  onSelectTheme: (themeId: ThemeId) => void;
  onStartExam: () => void;
  onNavigate: (view: AppView) => void;
}

const HERO_3D_WORLD_IMAGE =
  '/src/assets/images/hero_music_world_1796343885696.jpg';

const THEME_3D_ART: Record<string, string> = {
  'chu-de-1': '/src/assets/images/theme_sound_morning_1796343886587.jpg',
  'chu-de-2': '/src/assets/images/theme_homeland_melody_1796343887619.jpg',
  'chu-de-3': '/src/assets/images/theme_teacher_gratitude_1796343887709.jpg',
  'chu-de-4': '/src/assets/images/theme_tet_festival_1796343888386.jpg',
};

const THEME_STYLES: Record<
  string,
  { border: string; badge: string; btn: string; symbol: string }
> = {
  'chu-de-1': {
    border: 'border-sky-200 hover:border-sky-400',
    badge: 'text-sky-700',
    btn: 'bg-sky-100 text-sky-800 group-hover:bg-sky-600 group-hover:text-white',
    symbol: '𝄞',
  },
  'chu-de-2': {
    border: 'border-teal-200 hover:border-teal-400',
    badge: 'text-teal-700',
    btn: 'bg-teal-100 text-teal-800 group-hover:bg-teal-600 group-hover:text-white',
    symbol: '♫',
  },
  'chu-de-3': {
    border: 'border-violet-200 hover:border-violet-400',
    badge: 'text-violet-700',
    btn: 'bg-violet-100 text-violet-800 group-hover:bg-violet-600 group-hover:text-white',
    symbol: '♩',
  },
  'chu-de-4': {
    border: 'border-rose-200 hover:border-rose-400',
    badge: 'text-rose-700',
    btn: 'bg-rose-100 text-rose-800 group-hover:bg-rose-600 group-hover:text-white',
    symbol: '♬',
  },
};

export function HomeView({
  allQuestions,
  melodyCount,
  missedCount,
  completedCount,
  onStartQuickReview,
  onOpenTopics,
  onOpenMelodyHub,
  onSelectTheme,
  onStartExam,
  onNavigate,
}: HomeViewProps) {
  const [heroImgError, setHeroImgError] = useState(false);

  return (
    <main className="relative overflow-hidden">
      {/* Decorative Floating Notes Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[560px] overflow-hidden"
      >
        <span className="absolute top-12 left-[6%] text-3xl text-sky-400/50 animate-float-slow select-none">
          ♫
        </span>
        <span className="absolute top-24 right-[8%] text-4xl text-violet-400/50 animate-float-drift select-none">
          𝄞
        </span>
        <span className="absolute top-80 left-[3%] text-3xl text-amber-400/60 animate-float-drift select-none">
          ♪
        </span>
        <span className="absolute top-96 right-[4%] text-3xl text-rose-400/50 animate-float-slow select-none">
          ♬
        </span>
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 space-y-12">
        {/* Hero 3D Adventure Stage */}
        <section className="rounded-3xl border-2 border-sky-200/80 bg-gradient-to-br from-white/95 via-sky-50/90 to-violet-50/90 p-6 sm:p-8 lg:p-10 shadow-lg backdrop-blur-sm">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="lg:col-span-6 flex flex-col justify-center space-y-6"
            >
              <div className="space-y-2.5">
                <p className="text-xs sm:text-sm font-bold tracking-wide text-sky-700">
                  Thế giới Âm nhạc Diệu kì · SGK Âm nhạc 4 Kết nối tri thức
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-slate-900 leading-tight [text-wrap:balance]">
                  EM VUI ÔN TẬP ÂM NHẠC 4
                </h1>
                <div className="flex items-center gap-3">
                  <span className="inline-block rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 px-4 py-1 font-display text-lg sm:text-xl font-bold text-white shadow-[0_3px_0_0_#c2410c]">
                    HỌC KÌ I
                  </span>
                  <span className="text-sm font-semibold text-violet-700">
                    Học tập như một cuộc phiêu lưu!
                  </span>
                </div>
              </div>

              <p className="text-sm sm:text-base text-slate-700 leading-relaxed max-w-xl">
                Khám phá khuông nhạc, khóa Son, các hình nốt nhạc, bài hát, nhạc
                cụ gõ và giai điệu cùng câu chuyện âm nhạc Học kì I qua các thử
                thách vui nhộn, hình ảnh sinh động và âm thanh chuẩn xác.
              </p>

              {/* 4 Tactile 3D Game Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                <button
                  type="button"
                  onClick={onStartQuickReview}
                  className="game-btn-3d flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-b from-sky-400 to-sky-600 px-5 py-3.5 text-sm font-bold text-white shadow-[0_5px_0_0_#0369a1] ring-2 ring-sky-200/70 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 whitespace-nowrap"
                >
                  <Play className="h-4 w-4 fill-current shrink-0" aria-hidden="true" />
                  <span>BẮT ĐẦU ÔN TẬP</span>
                </button>

                <button
                  type="button"
                  onClick={onOpenTopics}
                  className="game-btn-3d flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-b from-violet-400 to-violet-600 px-5 py-3.5 text-sm font-bold text-white shadow-[0_5px_0_0_#6d28d9] ring-2 ring-violet-200/70 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-600 whitespace-nowrap"
                >
                  <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>CHỌN CHỦ ĐỀ</span>
                </button>

                <button
                  type="button"
                  onClick={onStartExam}
                  className="game-btn-3d flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 px-5 py-3.5 text-sm font-bold text-white shadow-[0_5px_0_0_#c2410c] ring-2 ring-amber-200/70 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-500 whitespace-nowrap"
                >
                  <Trophy className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>THỬ THÁCH ÂM NHẠC (20 CÂU)</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('history')}
                  className="game-btn-3d flex items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-b from-teal-400 to-emerald-600 px-5 py-3.5 text-sm font-bold text-white shadow-[0_5px_0_0_#047857] ring-2 ring-teal-200/70 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 whitespace-nowrap"
                >
                  <Award className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>KẾT QUẢ HỌC TẬP</span>
                </button>
              </div>

              {/* Dedicated Entry: 🎵 THỬ TÀI NGHE GIAI ĐIỆU */}
              <button
                type="button"
                onClick={onOpenMelodyHub}
                className="game-btn-3d flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-pink-200 bg-gradient-to-r from-rose-500 via-pink-500 to-violet-500 px-5 py-3.5 text-left text-white shadow-[0_5px_0_0_#be185d] hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-500"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
                    <Headphones className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="font-display text-sm sm:text-base font-bold leading-tight">
                      🎵 THỬ TÀI NGHE GIAI ĐIỆU
                    </p>
                    <p className="text-xs text-pink-50">
                      Nghe nhạc bài hát SGK · Nhận biết tên bài & hoàn thành lời ca ({melodyCount} câu)
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold whitespace-nowrap rounded-xl bg-white/20 px-3 py-1.5">
                  Chơi ngay →
                </span>
              </button>

              {/* Quick Access to Gameshow Intro & Rules Guide */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate('rules')}
                  className="game-btn-3d flex items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-amber-900 shadow-[0_3px_0_0_#fcd34d] hover:bg-amber-100"
                >
                  <Gamepad2 className="h-4 w-4 text-amber-700 shrink-0" aria-hidden="true" />
                  <span>🎮 Xem Luật chơi</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('intro')}
                  className="game-btn-3d flex items-center justify-center gap-2 rounded-2xl border-2 border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-indigo-800 shadow-[0_3px_0_0_#c7d2fe] hover:bg-indigo-100"
                >
                  <Tv className="h-4 w-4 text-indigo-600 shrink-0" aria-hidden="true" />
                  <span>🎬 Mở màn Gameshow</span>
                </button>
              </div>
            </motion.div>

            {/* 3D Animated Music World Artwork */}
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="lg:col-span-6 flex flex-col justify-between gap-4"
            >
              <div className="relative flex-1 min-h-[260px] overflow-hidden rounded-3xl border-4 border-white bg-sky-100 shadow-md">
                {!heroImgError ? (
                  <img
                    src={HERO_3D_WORLD_IMAGE}
                    alt="Thế giới Âm nhạc Diệu kì với các bạn học sinh chơi đàn piano, trống và hát ca"
                    referrerPolicy="no-referrer"
                    onError={() => setHeroImgError(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-3 p-8 text-center bg-gradient-to-br from-sky-100 to-violet-100">
                    <Music className="h-12 w-12 text-sky-600" />
                    <p className="font-display text-lg font-bold text-slate-800">
                      Thế giới Âm nhạc Lớp 4 – Học kì I
                    </p>
                  </div>
                )}
              </div>

              <MusicMascot
                mood="happy"
                title="Mèo Mi-Mi – Bạn đồng hành âm nhạc"
                message="Chào bạn nhỏ! Hãy chọn một chủ đề hoặc nhấn Bắt đầu ôn tập để cùng tớ khám phá Thế giới Âm nhạc nhé!"
                compact
              />
            </motion.div>
          </div>
        </section>

        {/* Summary KPI Strip */}
        <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border-2 border-sky-200 bg-white p-4 shadow-[0_4px_0_0_#e0f2fe]">
            <p className="text-xs font-semibold text-sky-700">Phạm vi SGK</p>
            <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              4 Chủ đề
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Trang 5–38 · HK I</p>
          </div>

          <div className="rounded-2xl border-2 border-violet-200 bg-white p-4 shadow-[0_4px_0_0_#ede9fe]">
            <p className="text-xs font-semibold text-violet-700">Ngân hàng câu hỏi</p>
            <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {allQuestions.length} câu
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Chữ · Hình · Âm thanh</p>
          </div>

          <div className="rounded-2xl border-2 border-teal-200 bg-white p-4 shadow-[0_4px_0_0_#ccfbf1]">
            <p className="text-xs font-semibold text-teal-700">Lượt đã hoàn thành</p>
            <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
              {completedCount} lượt
            </p>
            <p className="mt-0.5 text-xs text-slate-500">Lưu trên thiết bị</p>
          </div>

          <div className="rounded-2xl border-2 border-amber-200 bg-white p-4 shadow-[0_4px_0_0_#fef3c7]">
            <p className="text-xs font-semibold text-amber-700">Cấu trúc lượt chơi</p>
            <p className="mt-1 font-display text-2xl font-bold text-orange-600 tabular-nums">
              20 câu · 10 đ
            </p>
            <p className="mt-0.5 text-xs text-slate-500">
              0,5 đ/câu đúng · {missedCount} câu cần ôn
            </p>
          </div>
        </section>

        {/* 4 Adventure Theme Cards */}
        <section className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                Bản đồ 4 Chủ đề Học kì I
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Chọn một vùng đất âm nhạc để bắt đầu thử thách theo SGK Âm nhạc 4 – Kết nối tri thức
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenTopics}
              className="game-btn-3d inline-flex items-center gap-1.5 rounded-xl border-2 border-sky-200 bg-white px-4 py-2 text-sm font-bold text-sky-700 shadow-[0_3px_0_0_#bae6fd] hover:bg-sky-50 whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Xem chi tiết từng bài học</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {HK1_THEMES.slice(0, 4).map((theme, idx) => {
              const qCount = allQuestions.filter((q) => q.themeId === theme.id).length;
              const style = THEME_STYLES[theme.id] ?? THEME_STYLES['chu-de-1'];
              const artwork = THEME_3D_ART[theme.id] ?? theme.coverImage;
              return (
                <motion.button
                  key={theme.id}
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.06 }}
                  onClick={() => onSelectTheme(theme.id)}
                  className={`group flex flex-col overflow-hidden rounded-3xl border-2 bg-white text-left shadow-[0_6px_0_0_rgba(148,163,184,0.2)] transition-transform duration-200 hover:-translate-y-1.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${style.border}`}
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <img
                      src={artwork}
                      alt={theme.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-xl bg-white/90 text-lg font-bold text-slate-800 shadow-sm"
                    >
                      {style.symbol}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-4 space-y-3">
                    <div className="space-y-1.5">
                      <p className={`text-xs font-bold ${style.badge}`}>
                        {theme.sgkPages} · {qCount} câu hỏi
                      </p>
                      <h3 className="font-display text-base font-bold text-slate-900">
                        {theme.title}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {theme.subtitle}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center justify-center rounded-xl px-3 py-2 text-xs font-bold transition-colors ${style.btn}`}
                    >
                      Khám phá ngay →
                    </span>
                  </div>
                </motion.button>
              );
            })}
          </div>
        </section>

        {/* Guides for Students & Teachers */}
        <section className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-3xl border-2 border-sky-200/80 bg-white/95 p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                <GraduationCap className="h-5 w-5" />
              </span>
              <h2 className="font-display text-lg font-bold text-slate-900">
                Hướng dẫn học sinh phiêu lưu
              </h2>
            </div>
            <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-600 leading-relaxed">
              <li>
                Mở mục <strong>Chọn chủ đề</strong> để luyện từng bài hát, lí
                thuyết khuông nhạc, hình nốt và nhạc cụ.
              </li>
              <li>
                Với câu hỏi có âm thanh, bấm <strong>Phát âm thanh</strong> hoặc{' '}
                <strong>Nghe lại</strong> rồi chọn thẻ đáp án A, B, C, D.
              </li>
              <li>
                Sau khi hoàn thành, dùng nút <strong>Ôn câu sai</strong> để củng
                cố lại những kiến thức em cần nhớ thêm.
              </li>
              <li>
                Khi đã sẵn sàng, chọn <strong>Thử thách âm nhạc</strong> để chinh
                phục đề tổng hợp cuối Học kì I gồm 20 câu từ cả 4 chủ đề.
              </li>
            </ol>
          </div>

          <div className="rounded-3xl border-2 border-emerald-200/80 bg-white/95 p-6 shadow-sm flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <ShieldCheck className="h-5 w-5" />
                </span>
                <h2 className="font-display text-lg font-bold text-slate-900">
                  Dành cho giáo viên & Kiểm định SGK
                </h2>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Giáo viên có thể mở <strong>Bảng kiểm định SGK</strong> để đối
                chiếu từng câu hỏi theo số trang sách giáo khoa, xem trước hình
                ảnh khuông nhạc/nhạc cụ trích từ SGK, xác nhận kiểm tra hoặc bổ
                sung thêm câu hỏi mới cho học sinh.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => onNavigate('verification')}
                className="game-btn-3d inline-flex items-center gap-2 rounded-xl border-2 border-emerald-200 bg-emerald-50 px-4 py-2.5 text-sm font-bold text-emerald-800 shadow-[0_3px_0_0_#a7f3d0] hover:bg-emerald-100"
              >
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                <span>Mở Bảng kiểm định SGK</span>
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
