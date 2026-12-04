import { useState } from 'react';
import { Menu, Music, Play, SlidersHorizontal, Volume2, VolumeX, X } from 'lucide-react';
import type { AppView } from '../types/music';
import { useMcVoiceEngine } from '../utils/mcVoiceEngine';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  onStartQuickReview: () => void;
  onOpenVoiceSettings: () => void;
}

const NAV_ITEMS: { id: AppView; label: string }[] = [
  { id: 'home', label: 'Trang chủ' },
  { id: 'topics', label: 'Chủ đề' },
  { id: 'melody-hub', label: 'Nghe giai điệu' },
  { id: 'history', label: 'Kết quả' },
  { id: 'verification', label: 'Kiểm định SGK' },
];

export function Header({
  currentView,
  onNavigate,
  onStartQuickReview,
  onOpenVoiceSettings,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { prefs } = useMcVoiceEngine();

  const handleNav = (view: AppView) => {
    setMobileOpen(false);
    onNavigate(view);
  };

  return (
    <header className="sticky top-0 z-30 border-b border-sky-200/80 bg-white/90 backdrop-blur-md shadow-xs">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 rounded-xl"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-[0_3px_0_0_#0369a1]">
            <Music className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            Em Vui Ôn Tập Âm Nhạc 4
          </span>
        </button>

        {/* Zone 2: Clean single-line text nav links */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600"
        >
          {NAV_ITEMS.map((item) => {
            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 ${
                  active
                    ? 'border-sky-500 text-sky-700'
                    : 'border-transparent hover:text-sky-700 hover:border-sky-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Voice settings + 1 Primary Action + Mobile menu toggle */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onOpenVoiceSettings}
            title="Cài đặt giọng Cô giáo MC & Nhạc nền"
            aria-label="Cài đặt giọng Cô giáo MC và Nhạc nền"
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-bold transition-colors whitespace-nowrap shrink-0 ${
              prefs.mcVoiceEnabled
                ? 'border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100'
                : 'border-slate-200 bg-slate-50 text-slate-500 hover:bg-slate-100'
            }`}
          >
            {prefs.mcVoiceEnabled ? (
              <Volume2 className="h-4 w-4 text-amber-600" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
            )}
            <span className="hidden lg:inline">Giọng MC</span>
            <SlidersHorizontal className="h-3.5 w-3.5 opacity-70" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartQuickReview();
            }}
            className="game-btn-3d hidden sm:inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-b from-sky-500 to-sky-600 px-4 py-2 text-sm font-bold text-white shadow-[0_3px_0_0_#0369a1] hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 whitespace-nowrap shrink-0"
          >
            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            <span>Bắt đầu ôn tập</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Đóng menu' : 'Mở menu'}
            className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl border border-sky-200 bg-sky-50 text-sky-700 hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Navigation */}
      {mobileOpen && (
        <div className="border-t border-sky-100 bg-white px-4 py-3 md:hidden shadow-md">
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`w-full rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition-colors ${
                    active
                      ? 'bg-sky-100 text-sky-800'
                      : 'text-slate-700 hover:bg-sky-50'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                onStartQuickReview();
              }}
              className="game-btn-3d mt-2 w-full rounded-xl bg-gradient-to-b from-sky-500 to-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-[0_3px_0_0_#0369a1]"
            >
              Bắt đầu ôn tập
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
