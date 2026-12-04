import { useState } from 'react';
import { Award, BookOpen, RotateCcw, Target, Trash2 } from 'lucide-react';
import type { Question, QuizResult } from '../types/music';
import {
  calculateScore10,
  formatDuration,
  formatScoreVi,
} from '../utils/quizEngine';

interface HistoryViewProps {
  results: QuizResult[];
  missedIds: string[];
  allQuestions: Question[];
  onPracticeAllMissed: () => void;
  onClearHistory: () => void;
  onOpenTopics: () => void;
}

export function HistoryView({
  results,
  missedIds,
  allQuestions,
  onPracticeAllMissed,
  onClearHistory,
  onOpenTopics,
}: HistoryViewProps) {
  const [confirmClear, setConfirmClear] = useState(false);

  const avgScore =
    results.length > 0
      ? formatScoreVi(
          results.reduce(
            (sum, r) => sum + calculateScore10(r.correctCount),
            0,
          ) / results.length,
        )
      : '0,0';

  const validMissedCount = missedIds.filter((id) =>
    allQuestions.some((q) => q.id === id),
  ).length;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between rounded-3xl border-2 border-sky-200/80 bg-white/95 p-6 shadow-sm">
        <div className="space-y-1">
          <p className="text-xs font-bold text-sky-700">
            Hồ sơ ôn tập trên thiết bị
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Kết quả học tập của em
          </h1>
          <p className="text-sm text-slate-600">
            Theo dõi điểm số các lần làm bài và ôn lại những câu từng trả lời chưa đúng.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {validMissedCount > 0 && (
            <button
              type="button"
              onClick={onPracticeAllMissed}
              className="game-btn-3d inline-flex items-center gap-2 rounded-2xl bg-gradient-to-b from-amber-400 to-orange-500 px-4 py-2.5 text-sm font-bold text-white shadow-[0_4px_0_0_#c2410c] hover:brightness-105 whitespace-nowrap"
            >
              <Target className="h-4 w-4" />
              <span>Ôn {validMissedCount} câu từng sai</span>
            </button>
          )}
          <button
            type="button"
            onClick={onOpenTopics}
            className="game-btn-3d inline-flex items-center gap-2 rounded-2xl bg-gradient-to-b from-sky-400 to-sky-600 px-4 py-2.5 text-sm font-bold text-white shadow-[0_4px_0_0_#0369a1] hover:brightness-105 whitespace-nowrap"
          >
            <BookOpen className="h-4 w-4" />
            <span>Làm bài mới</span>
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border-2 border-sky-200 bg-white p-5 shadow-[0_4px_0_0_#e0f2fe]">
          <p className="text-xs font-semibold text-sky-700">Tổng số lượt đã làm</p>
          <p className="mt-1 font-display text-2xl font-bold text-slate-900 tabular-nums">
            {results.length} lượt
          </p>
        </div>
        <div className="rounded-2xl border-2 border-violet-200 bg-white p-5 shadow-[0_4px_0_0_#ede9fe]">
          <p className="text-xs font-semibold text-violet-700">Điểm trung bình</p>
          <p className="mt-1 font-display text-2xl font-bold text-violet-700 tabular-nums">
            {avgScore} / 10
          </p>
        </div>
        <div className="rounded-2xl border-2 border-amber-200 bg-white p-5 shadow-[0_4px_0_0_#fef3c7]">
          <p className="text-xs font-semibold text-amber-700">Câu chưa đúng cần ôn</p>
          <p className="mt-1 font-display text-2xl font-bold text-orange-600 tabular-nums">
            {validMissedCount} câu
          </p>
        </div>
      </div>

      {/* Results Table */}
      <section className="rounded-3xl border-2 border-slate-200 bg-white/95 shadow-sm overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-sky-600" />
            <h2 className="font-display text-base font-bold text-slate-900">
              Lịch sử làm bài gần đây
            </h2>
          </div>

          {results.length > 0 && (
            <div className="flex items-center gap-2">
              {!confirmClear ? (
                <button
                  type="button"
                  onClick={() => setConfirmClear(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xóa lịch sử</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-rose-700 font-medium">
                    Xác nhận xóa?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      onClearHistory();
                      setConfirmClear(false);
                    }}
                    className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Xóa hết
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmClear(false)}
                    className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                  >
                    Hủy
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {results.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 p-12 text-center">
            <RotateCcw className="h-10 w-10 text-slate-300" />
            <p className="text-sm font-semibold text-slate-700">
              Em chưa có kết quả làm bài nào được lưu.
            </p>
            <p className="text-xs text-slate-500 max-w-md">
              Hãy chọn một chủ đề hoặc làm bài kiểm tra Học kì I, điểm số sẽ tự
              động lưu lại tại đây để em theo dõi tiến bộ.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <tr>
                  <th className="px-5 py-3">Nội dung ôn tập</th>
                  <th className="px-4 py-3">Đúng / Tổng</th>
                  <th className="px-4 py-3">Tỉ lệ</th>
                  <th className="px-4 py-3">Điểm</th>
                  <th className="px-4 py-3">Thời gian</th>
                  <th className="px-5 py-3">Ngày hoàn thành</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      {r.modeTitle}
                    </td>
                    <td className="px-4 py-3.5 font-mono tabular-nums text-slate-700">
                      {r.correctCount}/{r.totalQuestions}
                    </td>
                    <td className="px-4 py-3.5 font-mono tabular-nums text-slate-700">
                      {r.percentage}%
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold tabular-nums text-sky-700">
                      {formatScoreVi(calculateScore10(r.correctCount))}
                    </td>
                    <td className="px-4 py-3.5 font-mono tabular-nums text-slate-600">
                      {formatDuration(r.durationSeconds)}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-slate-500 tabular-nums">
                      {new Date(r.completedAt).toLocaleString('vi-VN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
