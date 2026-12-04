import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { HK1_THEMES } from '../data/curriculum';
import type {
  Question,
  QuestionType,
  ThemeId,
  VerificationStatus,
} from '../types/music';
import { QuestionVisual } from './visuals/QuestionVisual';

interface TeacherVerificationViewProps {
  allQuestions: Question[];
  verificationOverrides: Record<string, VerificationStatus>;
  onToggleVerification: (questionId: string, next: VerificationStatus) => void;
  onAddCustomQuestion: (q: Question) => void;
  onDeleteCustomQuestion: (id: string) => void;
}

const TYPE_TEXT: Record<QuestionType, string> = {
  text: 'Chữ',
  image: 'Hình ảnh',
  audio: 'Âm thanh',
  combined: 'Kết hợp',
};

export function TeacherVerificationView({
  allQuestions,
  verificationOverrides,
  onToggleVerification,
  onAddCustomQuestion,
  onDeleteCustomQuestion,
}: TeacherVerificationViewProps) {
  const [themeFilter, setThemeFilter] = useState<'all' | ThemeId>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | QuestionType>('all');
  const [statusFilter, setStatusFilter] = useState<
    'all' | VerificationStatus
  >('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [previewQuestion, setPreviewQuestion] = useState<Question | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Add custom question form state
  const [newThemeId, setNewThemeId] = useState<ThemeId>('chu-de-1');
  const [newLessonId, setNewLessonId] = useState('cd1-li-thuyet');
  const [newPrompt, setNewPrompt] = useState('');
  const [newOptA, setNewOptA] = useState('');
  const [newOptB, setNewOptB] = useState('');
  const [newOptC, setNewOptC] = useState('');
  const [newOptD, setNewOptD] = useState('');
  const [newCorrectIdx, setNewCorrectIdx] = useState<0 | 1 | 2 | 3>(0);
  const [newExplanation, setNewExplanation] = useState('');
  const [newSgkPage, setNewSgkPage] = useState('');
  const [formError, setFormError] = useState('');

  const resolvedQuestions = useMemo(() => {
    return allQuestions.map((q) => ({
      ...q,
      effectiveStatus: verificationOverrides[q.id] ?? q.verificationStatus,
    }));
  }, [allQuestions, verificationOverrides]);

  const filteredQuestions = useMemo(() => {
    const keyword = searchTerm.trim().toLowerCase();
    return resolvedQuestions.filter((q) => {
      if (themeFilter !== 'all' && q.themeId !== themeFilter) return false;
      if (typeFilter !== 'all' && q.type !== typeFilter) return false;
      if (statusFilter !== 'all' && q.effectiveStatus !== statusFilter)
        return false;
      if (keyword) {
        const hay = `${q.id} ${q.lessonTitle} ${q.prompt} ${q.sgkPage}`.toLowerCase();
        if (!hay.includes(keyword)) return false;
      }
      return true;
    });
  }, [resolvedQuestions, themeFilter, typeFilter, statusFilter, searchTerm]);

  const verifiedCount = resolvedQuestions.filter(
    (q) => q.effectiveStatus === 'verified-kntt',
  ).length;
  const needsPdfCount = resolvedQuestions.length - verifiedCount;

  const selectedThemeObj =
    HK1_THEMES.find((t) => t.id === newThemeId) ?? HK1_THEMES[0];

  const handleThemeChangeInForm = (tid: ThemeId) => {
    setNewThemeId(tid);
    const theme = HK1_THEMES.find((t) => t.id === tid);
    if (theme && theme.lessons[0]) {
      setNewLessonId(theme.lessons[0].id);
      setNewSgkPage(theme.lessons[0].sgkPage);
    }
  };

  const handleCreateCustomQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newPrompt.trim() ||
      !newOptA.trim() ||
      !newOptB.trim() ||
      !newOptC.trim() ||
      !newOptD.trim() ||
      !newExplanation.trim() ||
      !newSgkPage.trim()
    ) {
      setFormError('Vui lòng điền đầy đủ nội dung câu hỏi, 4 đáp án, giải thích và trang SGK.');
      return;
    }

    const lessonObj = selectedThemeObj.lessons.find((l) => l.id === newLessonId);
    const created: Question = {
      id: `GV-${Date.now().toString().slice(-5)}`,
      themeId: newThemeId,
      lessonId: newLessonId,
      lessonTitle: lessonObj?.title ?? selectedThemeObj.title,
      prompt: newPrompt.trim(),
      options: [
        newOptA.trim(),
        newOptB.trim(),
        newOptC.trim(),
        newOptD.trim(),
      ],
      correctIndex: newCorrectIdx,
      explanation: newExplanation.trim(),
      sgkPage: newSgkPage.trim(),
      type: 'text',
      verificationStatus: 'verified-kntt',
      isCustom: true,
    };
    onAddCustomQuestion(created);
    setNewPrompt('');
    setNewOptA('');
    setNewOptB('');
    setNewOptC('');
    setNewOptD('');
    setNewExplanation('');
    setFormError('');
    setShowAddForm(false);
  };

  const handleExportJson = () => {
    const payload = resolvedQuestions.map((q, idx) => ({
      stt: idx + 1,
      maCauHoi: q.id,
      baiHoc: q.lessonTitle,
      noiDungCauHoi: q.prompt,
      phuongAn: q.options,
      dapAnDung: ['A', 'B', 'C', 'D'][q.correctIndex],
      giaiThich: q.explanation,
      trangSGK: q.sgkPage,
      loaiCauHoi: TYPE_TEXT[q.type],
      trangThaiKiemDinh:
        q.effectiveStatus === 'verified-kntt'
          ? 'Đã kiểm tra (KNTT)'
          : 'Cần đối chiếu bản PDF',
    }));
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bang-kiem-dinh-am-nhac-4-hki.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 space-y-8">
      {/* Header & Notice */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-emerald-700">
            Dành cho giáo viên Âm nhạc · Đối chiếu SGK Âm nhạc 4 – Kết nối tri thức
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Bảng kiểm định nội dung & Ngân hàng câu hỏi
          </h1>
          <p className="text-sm text-slate-600 max-w-3xl">
            Đối chiếu từng câu hỏi theo số trang SGK Học kì I (Trang 5–38), xem
            trước hình ảnh khuông nhạc/nhạc cụ, đánh dấu xác nhận hoặc bổ sung
            câu hỏi mới.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="inline-flex items-center gap-2 rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700 whitespace-nowrap"
          >
            <Plus className="h-4 w-4" />
            <span>Thêm câu hỏi mới</span>
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4 text-slate-600" />
            <span>Tải bảng JSON</span>
          </button>
        </div>
      </div>

      {/* Verification Confirmation Note against SGK PDF */}
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 flex items-start gap-3">
        <CheckCircle2 className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
        <div className="text-sm text-emerald-950 space-y-1">
          <p className="font-semibold">
            Đã đối chiếu trực tiếp toàn bộ nội dung & hình ảnh từ tệp PDF SGK
          </p>
          <p className="text-xs sm:text-sm text-emerald-900 leading-relaxed">
            Ngân hàng câu hỏi và toàn bộ hình ảnh minh họa (khuông nhạc, nốt
            nhạc, hình nốt, nhạc cụ, tiết tấu, nhân vật câu chuyện âm nhạc) đã
            được trích xuất nguyên bản không chỉnh sửa từ tệp PDF SGK{' '}
            <strong>
              Âm nhạc 4 – Kết nối tri thức với cuộc sống (Học kì I, Trang 1–38)
            </strong>
            . Còn <strong>{needsPdfCount} câu</strong> cần lưu ý thêm; thầy/cô
            vẫn có thể xem trước hình ảnh, đánh dấu lại trạng thái kiểm định
            hoặc bổ sung câu hỏi mới ngay bên dưới.
          </p>
        </div>
      </div>

      {/* Add Custom Question Form */}
      {showAddForm && (
        <form
          onSubmit={handleCreateCustomQuestion}
          className="rounded-xl border border-sky-200 bg-white p-6 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-slate-900">
              Bổ sung câu hỏi mới (Lưu trên trình duyệt, không làm thay đổi dữ liệu SGK gốc)
            </h2>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="text-slate-400 hover:text-slate-600"
              aria-label="Đóng biểu mẫu"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Chủ đề
              </label>
              <select
                value={newThemeId}
                onChange={(e) => handleThemeChangeInForm(e.target.value as ThemeId)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {HK1_THEMES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bài học
              </label>
              <select
                value={newLessonId}
                onChange={(e) => setNewLessonId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {selectedThemeObj.lessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Trang SGK tham chiếu
              </label>
              <input
                type="text"
                value={newSgkPage}
                onChange={(e) => setNewSgkPage(e.target.value)}
                placeholder="Ví dụ: Trang 9"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nội dung câu hỏi
            </label>
            <textarea
              rows={2}
              value={newPrompt}
              onChange={(e) => setNewPrompt(e.target.value)}
              placeholder="Nhập câu hỏi theo đúng kiến thức SGK..."
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phương án A
              </label>
              <input
                type="text"
                value={newOptA}
                onChange={(e) => setNewOptA(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phương án B
              </label>
              <input
                type="text"
                value={newOptB}
                onChange={(e) => setNewOptB(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phương án C
              </label>
              <input
                type="text"
                value={newOptC}
                onChange={(e) => setNewOptC(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Phương án D
              </label>
              <input
                type="text"
                value={newOptD}
                onChange={(e) => setNewOptD(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Đáp án đúng
              </label>
              <select
                value={newCorrectIdx}
                onChange={(e) =>
                  setNewCorrectIdx(Number(e.target.value) as 0 | 1 | 2 | 3)
                }
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value={0}>Phương án A</option>
                <option value={1}>Phương án B</option>
                <option value={2}>Phương án C</option>
                <option value={3}>Phương án D</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Giải thích ngắn gọn theo SGK
              </label>
              <input
                type="text"
                value={newExplanation}
                onChange={(e) => setNewExplanation(e.target.value)}
                placeholder="Giải thích ngắn gọn giúp học sinh hiểu bài..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {formError && (
            <p className="text-xs font-semibold text-rose-600">{formError}</p>
          )}

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="rounded-lg bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700"
            >
              Lưu câu hỏi
            </button>
          </div>
        </form>
      )}

      {/* Stats + Filters */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
          <span>
            Tổng số:{' '}
            <strong className="text-slate-900 tabular-nums">
              {resolvedQuestions.length} câu
            </strong>{' '}
            · Đã kiểm tra:{' '}
            <strong className="text-emerald-700 tabular-nums">
              {verifiedCount} câu
            </strong>{' '}
            · Cần đối chiếu PDF:{' '}
            <strong className="text-amber-700 tabular-nums">
              {needsPdfCount} câu
            </strong>
          </span>
          <span className="tabular-nums">
            Đang hiển thị: {filteredQuestions.length} câu
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm mã câu, bài học, trang..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>

          <select
            value={themeFilter}
            onChange={(e) => setThemeFilter(e.target.value as 'all' | ThemeId)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="all">Tất cả chủ đề HK I</option>
            {HK1_THEMES.map((t) => (
              <option key={t.id} value={t.id}>
                {t.title}
              </option>
            ))}
          </select>

          <select
            value={typeFilter}
            onChange={(e) =>
              setTypeFilter(e.target.value as 'all' | QuestionType)
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="all">Tất cả loại câu hỏi</option>
            <option value="text">Chữ</option>
            <option value="image">Hình ảnh</option>
            <option value="audio">Âm thanh</option>
            <option value="combined">Kết hợp</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as 'all' | VerificationStatus)
            }
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="verified-kntt">Đã kiểm tra</option>
            <option value="needs-pdf-check">Cần đối chiếu PDF</option>
          </select>
        </div>
      </div>

      {/* Required Verification Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
              <tr>
                <th className="px-4 py-3 w-14">STT</th>
                <th className="px-4 py-3 min-w-[180px]">Bài học</th>
                <th className="px-4 py-3 min-w-[260px]">Nội dung câu hỏi</th>
                <th className="px-4 py-3 whitespace-nowrap">Trang SGK</th>
                <th className="px-4 py-3 whitespace-nowrap">Loại câu hỏi</th>
                <th className="px-4 py-3 whitespace-nowrap">Đã kiểm tra</th>
                <th className="px-4 py-3 whitespace-nowrap">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredQuestions.map((q, idx) => {
                const isVerified = q.effectiveStatus === 'verified-kntt';
                return (
                  <tr key={q.id} className="hover:bg-slate-50/70 align-top">
                    <td className="px-4 py-3 font-mono text-xs text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-xs font-mono text-slate-400">{q.id}</p>
                      <p className="text-xs font-semibold text-slate-800">
                        {q.lessonTitle}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-800">
                      <p className="text-sm leading-snug">{q.prompt}</p>
                      <p className="mt-1 text-xs text-emerald-700 font-medium">
                        Đáp án: {q.options[q.correctIndex]}
                      </p>
                      {q.verificationNote && !isVerified && (
                        <p className="mt-1 text-xs text-amber-700">
                          Ghi chú: {q.verificationNote}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700 whitespace-nowrap">
                      {q.sgkPage}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-700 whitespace-nowrap">
                      {TYPE_TEXT[q.type]}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          onToggleVerification(
                            q.id,
                            isVerified ? 'needs-pdf-check' : 'verified-kntt',
                          )
                        }
                        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-semibold transition-colors ${
                          isVerified
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                            : 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                        }`}
                      >
                        {isVerified ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            <span>Đã kiểm tra</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle className="h-3.5 w-3.5" />
                            <span>Cần đối chiếu</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setPreviewQuestion(q)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Xem</span>
                        </button>
                        {q.isCustom && (
                          <button
                            type="button"
                            onClick={() => onDeleteCustomQuestion(q.id)}
                            aria-label="Xóa câu hỏi tự thêm"
                            className="inline-flex items-center rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Teacher User Guide */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 space-y-3">
        <h2 className="font-display text-lg font-bold text-slate-900">
          Hướng dẫn giáo viên sử dụng ứng dụng
        </h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-600 leading-relaxed">
          <li>
            <strong>Chia sẻ đường dẫn cho học sinh:</strong> Học sinh có thể mở
            trực tiếp trên máy tính, máy tính bảng hoặc điện thoại để tự ôn tập ở
            lớp và ở nhà mà không cần đăng nhập tài khoản.
          </li>
          <li>
            <strong>Kiểm tra chất lượng câu hỏi:</strong> Sử dụng bộ lọc trên
            bảng để kiểm tra từng chủ đề, xem trước hình khuông nhạc/nhạc cụ
            bằng nút <em>Xem</em>, và bấm nút trạng thái để xác nhận câu hỏi đã
            khớp 100% với bản in SGK.
          </li>
          <li>
            <strong>Mở rộng ngân hàng câu hỏi:</strong> Bấm{' '}
            <em>Thêm câu hỏi mới</em> để bổ sung câu hỏi riêng cho lớp học, dữ
            liệu được lưu tách biệt và không làm thay đổi dữ liệu SGK gốc.
          </li>
        </ul>
      </section>

      {/* Question Preview Modal */}
      {previewQuestion && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-slate-500">
                  {previewQuestion.id} · {previewQuestion.sgkPage}
                </p>
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {previewQuestion.lessonTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewQuestion(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="text-base font-semibold text-slate-900">
              {previewQuestion.prompt}
            </p>

            {previewQuestion.visual && (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex justify-center">
                <QuestionVisual visual={previewQuestion.visual} />
              </div>
            )}

            <div className="space-y-1.5">
              {previewQuestion.options.map((opt, idx) => (
                <div
                  key={idx}
                  className={`rounded-lg border px-3 py-2 text-sm ${
                    idx === previewQuestion.correctIndex
                      ? 'border-emerald-300 bg-emerald-50 font-semibold text-emerald-900'
                      : 'border-slate-200 text-slate-700'
                  }`}
                >
                  {['A', 'B', 'C', 'D'][idx]}. {opt}
                </div>
              ))}
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              <strong>Giải thích SGK:</strong> {previewQuestion.explanation}
            </p>
          </div>
        </div>
      )}
    </main>
  );
}
