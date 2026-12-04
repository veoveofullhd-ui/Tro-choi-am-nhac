import type { ReactNode } from 'react';
import type { QuestionBackdropSpec } from '../../utils/questionBackdrop';

interface QuestionStageBackdropProps {
  spec: QuestionBackdropSpec;
  children: ReactNode;
}

export function QuestionStageBackdrop({
  spec,
  children,
}: QuestionStageBackdropProps) {
  const { scene, gradientClass, calmFocus, variantSeed, accentHex, secondaryHex } =
    spec;

  // Per-question deterministic placement offsets so each question feels distinct
  const shiftA = (variantSeed % 5) * 3;
  const shiftB = ((variantSeed >> 2) % 6) * 2;
  const motifOpacity = calmFocus ? 'opacity-35' : 'opacity-65';

  return (
    <div
      className={`relative min-h-[calc(100vh-70px)] overflow-hidden bg-gradient-to-br ${gradientClass} transition-colors duration-500`}
    >
      {/* Ambient soft glowing orbs */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full blur-3xl animate-soft-glow"
        style={{
          background: `${accentHex}24`,
          transform: `translate(${shiftA}px, ${shiftB}px)`,
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full blur-3xl animate-soft-glow"
        style={{
          background: `${secondaryHex}24`,
          animationDelay: '1.4s',
        }}
      />

      {/* Scene-specific non-intrusive vector decorations */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 overflow-hidden ${motifOpacity} transition-opacity duration-500`}
      >
        {/* Soft flowing musical staff wave across the horizon */}
        <svg
          className="absolute inset-x-0 top-10 w-full h-44 text-slate-400/20"
          viewBox="0 0 1200 180"
          preserveAspectRatio="none"
          fill="none"
        >
          {[0, 12, 24, 36, 48].map((offset) => (
            <path
              key={offset}
              d={`M-40 ${46 + offset + shiftA * 0.4} Q 300 ${18 + offset} 600 ${52 + offset} T 1240 ${42 + offset}`}
              stroke="currentColor"
              strokeWidth="1.5"
            />
          ))}
        </svg>

        {/* Scene-tailored corner / margin motifs (never overlapping central card) */}
        {(scene === 'staff' || scene === 'notes-pitch' || scene === 'hki-master') && (
          <>
            <svg
              className="absolute top-16 left-6 sm:left-12 h-20 w-20 animate-float-slow"
              viewBox="0 0 80 80"
              fill="none"
              style={{ animationDelay: `${(variantSeed % 4) * 0.4}s` }}
            >
              <circle cx="24" cy="54" r="10" fill={accentHex} fillOpacity="0.26" />
              <path d="M32 52V18L58 12V44" stroke={accentHex} strokeWidth="4.5" strokeLinecap="round" strokeOpacity="0.35" />
              <circle cx="50" cy="46" r="10" fill={secondaryHex} fillOpacity="0.26" />
            </svg>
            <svg
              className="absolute bottom-14 right-8 sm:right-16 h-24 w-24 animate-float-drift"
              viewBox="0 0 80 80"
              fill="none"
            >
              <circle cx="38" cy="56" r="11" fill={secondaryHex} fillOpacity="0.24" />
              <path d="M46 54V16C58 20 62 28 56 36" stroke={secondaryHex} strokeWidth="4.5" strokeLinecap="round" strokeOpacity="0.35" />
            </svg>
          </>
        )}

        {scene === 'treble-clef' && (
          <>
            <div
              className="absolute top-16 right-8 sm:right-14 flex h-28 w-28 items-center justify-center rounded-full bg-violet-200/35 blur-[1px] animate-float-slow"
            >
              <span className="text-6xl font-serif text-violet-600/35 select-none">
                𝄞
              </span>
            </div>
            <div className="absolute bottom-14 left-10 text-5xl text-sky-500/25 animate-float-drift select-none">
              𝄞
            </div>
          </>
        )}

        {scene === 'note-values' && (
          <>
            <div className="absolute top-20 left-8 flex gap-3 text-4xl text-amber-600/30 animate-float-slow select-none">
              <span>♩</span>
              <span>♪</span>
            </div>
            <div className="absolute bottom-16 right-10 flex gap-3 text-4xl text-rose-500/30 animate-float-drift select-none">
              <span>♫</span>
              <span>♬</span>
            </div>
          </>
        )}

        {(scene === 'percussion' || scene === 'rhythm-beat') && (
          <>
            {/* Stylized mini drum & rhythm ripples */}
            <svg
              className="absolute top-16 left-6 sm:left-12 h-24 w-24 animate-float-slow"
              viewBox="0 0 96 96"
              fill="none"
            >
              <ellipse cx="48" cy="36" rx="28" ry="11" fill="#fb923c" fillOpacity="0.26" stroke="#ea580c" strokeOpacity="0.35" strokeWidth="3" />
              <path d="M20 36V62C20 68 32 73 48 73C64 73 76 68 76 62V36" fill="#fed7aa" fillOpacity="0.3" stroke="#ea580c" strokeOpacity="0.35" strokeWidth="3" />
              <path d="M28 42L48 68L68 42" stroke="#14b8a6" strokeOpacity="0.35" strokeWidth="2.5" />
            </svg>
            <div className="absolute bottom-20 right-12 flex items-center gap-1.5">
              {[24, 42, 30, 48, 28].map((h, i) => (
                <span
                  key={i}
                  className="w-2 rounded-full bg-teal-500/25 animate-pulse"
                  style={{ height: `${h}px`, animationDelay: `${i * 180}ms` }}
                />
              ))}
            </div>
          </>
        )}

        {scene === 'melody-instrument' && (
          <>
            {/* Horizontal Dan Tranh inspired strings & recorder silhouette */}
            <svg
              className="absolute bottom-12 left-8 h-24 w-44 animate-float-slow"
              viewBox="0 0 180 90"
              fill="none"
            >
              <path d="M16 58 L164 44 L156 72 L24 76 Z" fill="#0d9488" fillOpacity="0.18" stroke="#0d9488" strokeOpacity="0.32" strokeWidth="2.5" />
              {[50, 56, 62, 68].map((y) => (
                <line key={y} x1="26" y1={y} x2="154" y2={y - 8} stroke="#0284c7" strokeOpacity="0.35" strokeWidth="1.5" />
              ))}
            </svg>
            <div className="absolute top-20 right-12 text-5xl text-teal-600/25 animate-float-drift select-none">
              ♫
            </div>
          </>
        )}

        {scene === 'song-wind-chimes' && (
          <>
            <svg
              className="absolute top-12 left-8 sm:left-14 h-36 w-28 animate-float-slow"
              viewBox="0 0 100 130"
              fill="none"
            >
              <line x1="20" y1="16" x2="80" y2="16" stroke="#0ea5e9" strokeOpacity="0.35" strokeWidth="4" strokeLinecap="round" />
              {[30, 50, 70].map((x, idx) => (
                <g key={x}>
                  <line x1={x} y1="16" x2={x} y2={48 + idx * 8} stroke="#38bdf8" strokeOpacity="0.35" strokeWidth="2" />
                  <circle cx={x} cy={54 + idx * 8} r="9" fill={idx === 1 ? '#fb7185' : '#38bdf8'} fillOpacity="0.28" />
                  <rect x={x - 3} y={64 + idx * 8} width="6" height="18" rx="2" fill="#facc15" fillOpacity="0.35" />
                </g>
              ))}
            </svg>
          </>
        )}

        {scene === 'song-countryside' && (
          <>
            <svg
              className="absolute bottom-0 inset-x-0 h-36 w-full"
              viewBox="0 0 1200 160"
              preserveAspectRatio="none"
              fill="none"
            >
              <path d="M0 120 Q 260 65 560 110 T 1200 95 V 160 H 0 Z" fill="#10b981" fillOpacity="0.12" />
              <path d="M0 138 Q 420 92 820 128 T 1200 112 V 160 H 0 Z" fill="#14b8a6" fillOpacity="0.12" />
            </svg>
          </>
        )}

        {scene === 'song-teacher' && (
          <>
            <div className="absolute top-16 right-12 h-24 w-24 rounded-full bg-rose-200/35 animate-float-slow" />
            <div className="absolute bottom-14 left-12 text-5xl text-rose-500/25 animate-float-drift select-none">
              ♪
            </div>
          </>
        )}

        {scene === 'song-tet' && (
          <>
            {/* Stylized Tet lanterns & blossoms */}
            <svg
              className="absolute top-12 right-8 sm:right-14 h-32 w-24 animate-float-slow"
              viewBox="0 0 80 120"
              fill="none"
            >
              <line x1="40" y1="0" x2="40" y2="24" stroke="#f59e0b" strokeOpacity="0.4" strokeWidth="2.5" />
              <ellipse cx="40" cy="48" rx="22" ry="24" fill="#fb7185" fillOpacity="0.28" stroke="#e11d48" strokeOpacity="0.35" strokeWidth="2" />
              <line x1="40" y1="72" x2="40" y2="96" stroke="#f59e0b" strokeOpacity="0.5" strokeWidth="3" />
            </svg>
            <div className="absolute bottom-14 left-10 h-16 w-16 rounded-full bg-amber-300/30 animate-float-drift" />
          </>
        )}

        {scene === 'performance-stage' && (
          <>
            {/* Stage curtains top corners + singer silhouettes matching performance mode */}
            <svg
              className="absolute top-0 left-0 h-32 w-40 text-rose-400/20"
              viewBox="0 0 160 120"
              fill="currentColor"
            >
              <path d="M0 0 H140 Q95 65 0 110 Z" />
            </svg>
            <svg
              className="absolute top-0 right-0 h-32 w-40 text-rose-400/20"
              viewBox="0 0 160 120"
              fill="currentColor"
            >
              <path d="M160 0 H20 Q65 65 160 110 Z" />
            </svg>
            <div className="absolute bottom-8 left-10 hidden sm:flex items-end gap-2">
              {Array.from({ length: spec.singerCount ?? 3 }).map((_, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <span className="h-5 w-5 rounded-full bg-rose-400/25" />
                  <span className="mt-1 h-8 w-6 rounded-t-xl bg-amber-400/25" />
                </div>
              ))}
            </div>
          </>
        )}

        {scene === 'peter-wolf' && (
          <>
            <svg
              className="absolute bottom-0 inset-x-0 h-32 w-full"
              viewBox="0 0 1200 140"
              preserveAspectRatio="none"
              fill="none"
            >
              <path d="M0 125 L80 65 L150 125 L230 78 L310 125 L1200 125 V140 H0 Z" fill="#10b981" fillOpacity="0.12" />
            </svg>
            <div className="absolute top-20 left-10 text-4xl text-emerald-700/25 animate-float-slow select-none">
              ♫
            </div>
          </>
        )}

        {scene === 'audio-listening' && (
          <>
            <div className="absolute top-24 left-10 hidden sm:flex h-24 w-24 items-center justify-center">
              <span className="absolute h-20 w-20 rounded-full border-2 border-violet-400/35 animate-sound-ring" />
              <span
                className="absolute h-20 w-20 rounded-full border-2 border-sky-400/35 animate-sound-ring"
                style={{ animationDelay: '0.9s' }}
              />
              <span className="text-3xl text-violet-600/35 select-none">🎧</span>
            </div>
            <div className="absolute bottom-16 right-12 text-5xl text-sky-500/25 animate-float-drift select-none">
              ♫
            </div>
          </>
        )}
      </div>

      {/* Main Quiz Content */}
      <div className="relative z-10">{children}</div>
    </div>
  );
}
