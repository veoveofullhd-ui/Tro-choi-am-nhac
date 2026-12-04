import { motion } from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Music,
  PlayCircle,
  Trophy,
} from 'lucide-react';
import { HK1_THEMES } from '../data/curriculum';
import type { Question, ThemeId } from '../types/music';
import { MusicMascot } from './MusicMascot';

interface TopicsViewProps {
  allQuestions: Question[];
  onStartTheme: (themeId: ThemeId) => void;
  onStartLesson: (themeId: ThemeId, lessonId: string, lessonTitle: string) => void;
  onStartExam: () => void;
}

const THEME_3D_ART: Record<string, string> = {
  'chu-de-1': '/src/assets/images/theme_sound_morning_1796343886587.jpg',
  'chu-de-2': '/src/assets/images/theme_homeland_melody_1796343887619.jpg',
  'chu-de-3': '/src/assets/images/theme_teacher_gratitude_1796343887709.jpg',
  'chu-de-4': '/src/assets/images/theme_tet_festival_1796343888386.jpg',
};

const THEME_PALETTE: Record<
  string,
  {
    cardBorder: string;
    sidebarBg: string;
    btnGradient: string;
    btnShadow: string;
    pillText: string;
    symbol: string;
  }
> = {
  'chu-de-1': {
    cardBorder: 'border-sky-200 hover:border-sky-400',
    sidebarBg: 'bg-gradient-to-b from-sky-50 to-cyan-50/70',
    btnGradient: 'from-sky-400 to-sky-600',
    btnShadow: 'shadow-[0_4px_0_0_#0369a1]',
    pillText: 'text-sky-700',
    symbol: '𝄞',
  },
  'chu-de-2': {
    cardBorder: 'border-teal-200 hover:border-teal-400',
    sidebarBg: 'bg-gradient-to-b from-teal-50 to-emerald-50/70',
    btnGradient: 'from-teal-400 to-emerald-600',
    btnShadow: 'shadow-[0_4px_0_0_#047857]',
    pillText: 'text-teal-700',
    symbol: '♫',
  },
  'chu-de-3': {
    cardBorder: 'border-violet-200 hover:border-violet-400',
    sidebarBg: 'bg-gradient-to-b from-violet-50 to-pink-50/70',
    btnGradient: 'from-violet-400 to-purple-600',
    btnShadow: 'shadow-[0_4px_0_0_#6d28d9]',
    pillText: 'text-violet-700',
    symbol: '♩',
  },
  'chu-de-4': {
    cardBorder: 'border-rose-200 hover:border-rose-400',
    sidebarBg: 'bg-gradient-to-b from-rose-50 to-amber-50/70',
    btnGradient: 'from-rose-400 to-orange-500',
    btnShadow: 'shadow-[0_4px_0_0_#be123c]',
    pillText: 'text-rose-700',
    symbol: '♬',
  },
  'on-tap-hki': {
    cardBorder: 'border-amber-200 hover:border-amber-400',
    sidebarBg: 'bg-gradient-to-b from-amber-50 to-sky-50/70',
    btnGradient: 'from-amber-400 to-orange-500',
    btnShadow: 'shadow-[0_4px_0_0_#c2410c]',
    pillText: 'text-amber-700',
    symbol: '★',
  },
};

export function TopicsView({
  allQuestions,
  onStartTheme,
  onStartLesson,
  onStartExam,
}: TopicsViewProps) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      <div className="flex flex-col gap-5 rounded-3xl border-2 border-sky-200/80 bg-white/95 p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-bold text-sky-700">
            Mục lục Học kì I · SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Bản đồ Chủ đề & Bài học Âm nhạc
          </h1>
          <p className="text-sm text-slate-600">
            Chọn một chủ đề rực rỡ sắc màu hoặc từng bài học nhỏ để bắt đầu hành trình ôn tập.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900">
            Mỗi lượt: 20 câu · 0,5 điểm/câu · Tối đa 10,0 điểm
          </div>
          <button
            type="button"
            onClick={onStartExam}
            className="game-btn-3d inline-flex items-center gap-2 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 px-5 py-2.5 text-sm font-bold text-white shadow-[0_4px_0_0_#c2410c] hover:brightness-105 whitespace-nowrap"
          >
            <Trophy className="h-4 w-4" />
            <span>Kiểm tra HK I (20 câu)</span>
          </button>
        </div>
      </div>

      <MusicMascot
        mood="cheering"
        title="Mèo Mi-Mi gợi ý"
        message="Mỗi chủ đề đều có bài hát, nhạc cụ và câu hỏi hình ảnh riêng biệt. Em thích khám phá chủ đề nào trước nào?"
        compact
      />

      <div className="space-y-6">
        {HK1_THEMES.map((theme, idx) => {
          const themeQuestions = allQuestions.filter(
            (q) => q.themeId === theme.id,
          );
          const palette =
            THEME_PALETTE[theme.id] ?? THEME_PALETTE['chu-de-1'];
          const artwork = THEME_3D_ART[theme.id];

          return (
            <motion.section
              key={theme.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: idx * 0.05 }}
              className={`group overflow-hidden rounded-3xl border-2 bg-white shadow-[0_6px_0_0_rgba(148,163,184,0.18)] transition-all duration-200 hover:shadow-xl ${palette.cardBorder}`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left 3D Theme Card Showcase */}
                <div
                  className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-100 p-5 flex flex-col justify-between gap-4 ${palette.sidebarBg}`}
                >
                  <div className="space-y-3.5">
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border-2 border-white bg-white shadow-sm">
                      {artwork ? (
                        <img
                          src={artwork}
                          alt={theme.title}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-sky-100 via-violet-100 to-amber-100 p-4 text-center">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-[0_4px_0_0_#c2410c] animate-float-slow">
                            <Trophy className="h-6 w-6" />
                          </div>
                          <p className="font-display text-sm font-bold text-slate-800">
                            Về đích Học kì I
                          </p>
                        </div>
                      )}
                      <span
                        aria-hidden="true"
                        className="absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-xl bg-white/90 text-base font-bold text-slate-800 shadow-xs"
                      >
                        {palette.symbol}
                      </span>
                    </div>

                    <div className="space-y-1.5">
                      <p className={`text-xs font-bold ${palette.pillText}`}>
                        {theme.sgkPages} · {theme.lessons.length} bài học ·{' '}
                        {themeQuestions.length} câu hỏi
                      </p>
                      <h2 className="font-display text-xl font-bold text-slate-900">
                        {theme.title}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {theme.subtitle}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartTheme(theme.id)}
                    disabled={themeQuestions.length === 0}
                    className={`game-btn-3d inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b px-4 py-3 text-sm font-bold text-white hover:brightness-105 disabled:opacity-50 whitespace-nowrap ${palette.btnGradient} ${palette.btnShadow}`}
                  >
                    <PlayCircle className="h-4 w-4" />
                    <span>Bắt đầu chủ đề này</span>
                  </button>
                </div>

                {/* Right Lessons List */}
                <div className="lg:col-span-8 p-5 sm:p-6 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-slate-500">
                    <BookOpen className="h-4 w-4 text-sky-500" />
                    <span>Các chặng bài học trong chủ đề</span>
                  </div>

                  <div className="divide-y divide-slate-100">
                    {theme.lessons.map((lesson) => {
                      const lessonQuestions = themeQuestions.filter(
                        (q) => q.lessonId === lesson.id,
                      );
                      return (
                        <div
                          key={lesson.id}
                          className="flex flex-col gap-3 py-3.5 first:pt-1 last:pb-1 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div className="space-y-1 pr-4">
                            <p className="text-xs font-medium text-slate-500">
                              <span className="inline-flex items-center gap-1 font-semibold text-sky-700">
                                <Music className="h-3 w-3" aria-hidden="true" />
                                {lesson.category}
                              </span>{' '}
                              · {lesson.sgkPage} ·{' '}
                              <span className="tabular-nums font-semibold text-slate-700">
                                {lessonQuestions.length} câu hỏi
                              </span>
                            </p>
                            <h3 className="text-sm sm:text-base font-bold text-slate-900">
                              {lesson.title}
                            </h3>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {lesson.summary}
                            </p>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              onStartLesson(theme.id, lesson.id, lesson.title)
                            }
                            disabled={lessonQuestions.length === 0}
                            className="game-btn-3d inline-flex items-center justify-center gap-1.5 rounded-xl border-2 border-sky-200 bg-sky-50/60 px-4 py-2 text-xs font-bold text-sky-800 shadow-[0_3px_0_0_#bae6fd] hover:bg-sky-600 hover:text-white hover:border-sky-600 disabled:opacity-50 whitespace-nowrap shrink-0 self-start sm:self-center"
                          >
                            <span>Bắt đầu</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.section>
          );
        })}
      </div>
    </main>
  );
}
