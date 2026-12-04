import type { VisualSpec } from '../../types/music';

export function QuestionVisual({ visual }: { visual: VisualSpec }) {
  const hasPointer = typeof visual.pointerXPercent === 'number';

  return (
    <figure className="w-full flex flex-col items-center gap-2.5">
      <div
        className={`relative inline-block max-w-full rounded-xl border border-slate-200 bg-white p-2 sm:p-3 shadow-xs ${
          hasPointer ? 'pt-7 sm:pt-8' : ''
        }`}
      >
        <div className="relative inline-block max-w-full">
          {hasPointer && (
            <div
              className="pointer-events-none absolute -top-6 z-10 flex -translate-x-1/2 flex-col items-center"
              style={{ left: `${visual.pointerXPercent}%` }}
              aria-hidden="true"
            >
              {visual.pointerLabel && (
                <span className="mb-0.5 rounded bg-sky-600 px-1.5 py-0.5 text-[10px] font-bold leading-none text-white shadow-xs whitespace-nowrap">
                  {visual.pointerLabel}
                </span>
              )}
              <span className="text-sm font-bold leading-none text-sky-600 drop-shadow-xs">
                ▼
              </span>
            </div>
          )}

          <img
            src={visual.src}
            alt={visual.alt}
            referrerPolicy="no-referrer"
            className="block max-h-64 w-auto max-w-full object-contain rounded"
          />
        </div>
      </div>

      {visual.caption && (
        <figcaption className="text-center text-xs font-medium text-slate-600">
          {visual.caption}
        </figcaption>
      )}
    </figure>
  );
}
