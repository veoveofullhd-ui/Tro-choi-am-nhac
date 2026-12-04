import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, FolderPlus, Play, X } from 'lucide-react';
import { AudioManagerView } from './components/AudioManagerView';
import { GameshowIntroView } from './components/GameshowIntroView';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { HomeView } from './components/HomeView';
import { MelodyHubView } from './components/MelodyHubView';
import { QuizView } from './components/QuizView';
import { ResultsView } from './components/ResultsView';
import { RulesGuideView } from './components/RulesGuideView';
import { TeacherVerificationView } from './components/TeacherVerificationView';
import { TopicsView } from './components/TopicsView';
import { VoiceSettingsModal } from './components/VoiceSettingsModal';
import { getThemeById } from './data/curriculum';
import { BASE_MELODY_QUESTIONS } from './data/melodyQuestions';
import { BASE_QUESTIONS } from './data/questions';
import type {
  AppView,
  InsufficientPoolNotice,
  MelodyQuestion,
  MelodyQuestionType,
  PendingAudioFile,
  Question,
  QuizResult,
  ThemeId,
  UnifiedQuizItem,
  VerificationStatus,
} from './types/music';
import { stopAudioPlayback, stopVictorySound } from './utils/audioSynth';
import { setBgmSceneAllowed } from './utils/mcVoiceEngine';
import {
  buildBalancedUnified20Round,
  clearQuizResults,
  loadCustomMelodyQuestions,
  loadCustomQuestions,
  loadMissedQuestionIds,
  loadPendingAudioFiles,
  loadQuizResults,
  loadVerificationOverrides,
  prepareUnifiedShuffledItems,
  QUESTIONS_PER_ROUND,
  saveCustomMelodyQuestions,
  saveCustomQuestions,
  savePendingAudioFiles,
  saveQuizResult,
  saveVerificationOverrides,
  shuffleArray,
  toUnifiedMelody,
  toUnifiedStandard,
  updateMissedQuestionIds,
  type ShuffledUnifiedItem,
} from './utils/quizEngine';

interface ActiveSession {
  key: string;
  mode: 'topic' | 'lesson' | 'quick' | 'exam' | 'wrong-review' | 'melody';
  modeTitle: string;
  sourceItems: UnifiedQuizItem[];
  shuffled: ShuffledUnifiedItem[];
  rebuildRound: () => UnifiedQuizItem[];
}

export default function App() {
  const [view, setView] = useState<AppView>('intro');
  const [results, setResults] = useState<QuizResult[]>(() => loadQuizResults());
  const [missedIds, setMissedIds] = useState<string[]>(() =>
    loadMissedQuestionIds(),
  );
  const [verificationOverrides, setVerificationOverrides] = useState<
    Record<string, VerificationStatus>
  >(() => loadVerificationOverrides());
  const [customQuestions, setCustomQuestions] = useState<Question[]>(() =>
    loadCustomQuestions(),
  );
  const [customMelodyQuestions, setCustomMelodyQuestions] = useState<
    MelodyQuestion[]
  >(() => loadCustomMelodyQuestions());
  const [pendingAudioFiles, setPendingAudioFiles] = useState<
    PendingAudioFile[]
  >(() => loadPendingAudioFiles());
  const [melodyMaxListens, setMelodyMaxListens] = useState<number | null>(null);

  const [activeSession, setActiveSession] = useState<ActiveSession | null>(null);
  const [latestResult, setLatestResult] = useState<QuizResult | null>(null);
  const [insufficientNotice, setInsufficientNotice] =
    useState<InsufficientPoolNotice | null>(null);
  const [voiceSettingsOpen, setVoiceSettingsOpen] = useState(false);

  const allQuestions = useMemo(
    () => [...BASE_QUESTIONS, ...customQuestions],
    [customQuestions],
  );

  const allMelodyQuestions = useMemo(
    () => [...BASE_MELODY_QUESTIONS, ...customMelodyQuestions],
    [customMelodyQuestions],
  );

  const validMelodyQuestions = useMemo(
    () =>
      allMelodyQuestions.filter(
        (m) => m.audioFile.trim() && m.lyrics.trim() && m.songTitle.trim(),
      ),
    [allMelodyQuestions],
  );

  const launchUnifiedRound = (
    mode: ActiveSession['mode'],
    modeTitle: string,
    items: UnifiedQuizItem[],
    rebuildRound: () => UnifiedQuizItem[],
  ) => {
    // Deduplicate by id while preserving order
    const uniqueMap = new Map<string, UnifiedQuizItem>();
    for (const item of items) {
      if (!uniqueMap.has(item.id)) {
        uniqueMap.set(item.id, item);
      }
    }
    const uniqueItems = Array.from(uniqueMap.values());

    if (uniqueItems.length < QUESTIONS_PER_ROUND) {
      return false;
    }

    const roundOf20 = shuffleArray(uniqueItems).slice(0, QUESTIONS_PER_ROUND);
    const shuffled = prepareUnifiedShuffledItems(roundOf20);
    stopAudioPlayback();
    stopVictorySound();
    setBgmSceneAllowed(!shuffled[0]?.requiresAudio);
    setInsufficientNotice(null);
    setActiveSession({
      key: `session-${Date.now()}`,
      mode,
      modeTitle,
      sourceItems: roundOf20,
      shuffled,
      rebuildRound,
    });
    setView('quiz');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return true;
  };

  /** Supplement a partial pool (< 20) with non-duplicate verified SGK questions up to 20 */
  const buildSupplemented20Items = (
    priorityItems: UnifiedQuizItem[],
    preferredThemeId?: ThemeId,
  ): UnifiedQuizItem[] => {
    const usedIds = new Set(priorityItems.map((i) => i.id));
    const result = [...priorityItems];

    // 1. Complementary melody/standard from preferred theme first
    if (preferredThemeId) {
      const sameThemeExtras = shuffleArray([
        ...validMelodyQuestions
          .filter((m) => m.themeId === preferredThemeId && !usedIds.has(m.id))
          .map(toUnifiedMelody),
        ...allQuestions
          .filter((q) => q.themeId === preferredThemeId && !usedIds.has(q.id))
          .map(toUnifiedStandard),
      ]);
      for (const item of sameThemeExtras) {
        if (result.length >= QUESTIONS_PER_ROUND) break;
        if (!usedIds.has(item.id)) {
          result.push(item);
          usedIds.add(item.id);
        }
      }
    }

    // 2. Remaining verified HK I bank questions (standard + melody)
    const hk1Extras = shuffleArray([
      ...allQuestions
        .filter((q) => !usedIds.has(q.id))
        .map(toUnifiedStandard),
      ...validMelodyQuestions
        .filter((m) => !usedIds.has(m.id))
        .map(toUnifiedMelody),
    ]);
    for (const item of hk1Extras) {
      if (result.length >= QUESTIONS_PER_ROUND) break;
      if (!usedIds.has(item.id)) {
        result.push(item);
        usedIds.add(item.id);
      }
    }

    return result.slice(0, QUESTIONS_PER_ROUND);
  };

  const handleStartQuickReview = () => {
    const build = () =>
      buildBalancedUnified20Round(allQuestions, allMelodyQuestions, {
        melodyTargetCount: 4,
      });
    const roundItems = build();
    if (roundItems.length < QUESTIONS_PER_ROUND) {
      setInsufficientNotice({
        modeTitle: 'Ôn tập nhanh Học kì I',
        availableCount: roundItems.length,
        requiredCount: QUESTIONS_PER_ROUND,
        kind: 'standard',
        supplementActionLabel: 'Bổ sung câu hỏi',
        onSupplementRound: () => handleNavigate('verification'),
        manageTargetView: 'verification',
        manageButtonLabel: 'Mở Kiểm định & Bổ sung câu hỏi',
      });
      return;
    }
    launchUnifiedRound(
      'quick',
      'Ôn tập nhanh Học kì I (20 câu)',
      roundItems,
      build,
    );
  };

  const handleStartTheme = (themeId: ThemeId) => {
    const theme = getThemeById(themeId);
    const themeStandard = allQuestions
      .filter((q) => q.themeId === themeId)
      .map(toUnifiedStandard);
    const themeMelody = validMelodyQuestions
      .filter((m) => m.themeId === themeId)
      .map(toUnifiedMelody);
    const totalThemeCount = themeStandard.length + themeMelody.length;

    if (totalThemeCount < QUESTIONS_PER_ROUND) {
      const priorityItems = [...themeStandard, ...themeMelody];
      const buildSupplement = () =>
        buildSupplemented20Items(priorityItems, themeId);

      setInsufficientNotice({
        modeTitle: theme?.title ?? 'Chủ đề Học kì I',
        availableCount: totalThemeCount,
        requiredCount: QUESTIONS_PER_ROUND,
        kind: 'standard',
        supplementActionLabel: `Chơi đủ 20 câu (${totalThemeCount} câu chủ đề này + ${QUESTIONS_PER_ROUND - totalThemeCount} câu HK I)`,
        onSupplementRound: () => {
          launchUnifiedRound(
            'topic',
            `${theme?.title ?? 'Ôn tập'} & Tổng hợp HK I (20 câu)`,
            buildSupplement(),
            buildSupplement,
          );
        },
        manageTargetView: 'verification',
        manageButtonLabel: 'Bổ sung câu hỏi SGK',
      });
      return;
    }

    const build = () =>
      buildBalancedUnified20Round(allQuestions, allMelodyQuestions, {
        themeId,
        melodyTargetCount: 4,
      });
    launchUnifiedRound(
      'topic',
      `${theme?.title ?? 'Ôn tập theo chủ đề'} (20 câu)`,
      build(),
      build,
    );
  };

  const handleStartLesson = (
    themeId: ThemeId,
    lessonId: string,
    lessonTitle: string,
  ) => {
    const lessonItems = [
      ...allQuestions
        .filter((q) => q.lessonId === lessonId)
        .map(toUnifiedStandard),
      ...validMelodyQuestions
        .filter((m) => m.lessonId === lessonId)
        .map(toUnifiedMelody),
    ];

    if (lessonItems.length < QUESTIONS_PER_ROUND) {
      const buildSupplement = () =>
        buildSupplemented20Items(lessonItems, themeId);

      setInsufficientNotice({
        modeTitle: lessonTitle,
        availableCount: lessonItems.length,
        requiredCount: QUESTIONS_PER_ROUND,
        kind: 'standard',
        supplementActionLabel: `Chơi đủ 20 câu (${lessonItems.length} câu bài này + ${QUESTIONS_PER_ROUND - lessonItems.length} câu cùng chủ đề)`,
        onSupplementRound: () => {
          launchUnifiedRound(
            'lesson',
            `${lessonTitle} (20 câu)`,
            buildSupplement(),
            buildSupplement,
          );
        },
        manageTargetView: 'verification',
        manageButtonLabel: 'Bổ sung câu hỏi SGK',
      });
      return;
    }

    const build = () => shuffleArray(lessonItems).slice(0, QUESTIONS_PER_ROUND);
    launchUnifiedRound('lesson', `${lessonTitle} (20 câu)`, build(), build);
  };

  const handleStartExam = () => {
    const build = () =>
      buildBalancedUnified20Round(allQuestions, allMelodyQuestions, {
        melodyTargetCount: 4,
      });
    const examItems = build();
    if (examItems.length < QUESTIONS_PER_ROUND) {
      setInsufficientNotice({
        modeTitle: 'Kiểm tra kiến thức cuối Học kì I',
        availableCount: examItems.length,
        requiredCount: QUESTIONS_PER_ROUND,
        kind: 'standard',
        supplementActionLabel: 'Bổ sung câu hỏi',
        onSupplementRound: () => handleNavigate('verification'),
        manageTargetView: 'verification',
        manageButtonLabel: 'Bổ sung câu hỏi SGK',
      });
      return;
    }
    launchUnifiedRound(
      'exam',
      'Thử thách Âm nhạc Học kì I (20 câu)',
      examItems,
      build,
    );
  };

  const handleStartMelodyMixed20 = () => {
    const melodyItems = validMelodyQuestions.map(toUnifiedMelody);
    const build = () => buildSupplemented20Items(melodyItems);
    const roundItems = build();
    if (roundItems.length < QUESTIONS_PER_ROUND) {
      setInsufficientNotice({
        modeTitle: 'Thử tài Nghe giai điệu (20 câu)',
        availableCount: roundItems.length,
        requiredCount: QUESTIONS_PER_ROUND,
        kind: 'melody',
        supplementActionLabel: 'Bổ sung câu hỏi nghe nhạc',
        onSupplementRound: () => handleNavigate('audio-manager'),
        manageTargetView: 'audio-manager',
        manageButtonLabel: 'Mở Quản lý file âm thanh',
      });
      return;
    }
    launchUnifiedRound(
      'melody',
      `Thử tài Nghe giai điệu & Bài hát SGK (20 câu)`,
      roundItems,
      build,
    );
  };

  const handleStartMelodyAll = () => {
    const melodyItems = validMelodyQuestions.map(toUnifiedMelody);
    if (melodyItems.length < QUESTIONS_PER_ROUND) {
      const buildSupplement = () => buildSupplemented20Items(melodyItems);
      setInsufficientNotice({
        modeTitle: 'Nghe giai điệu bài hát SGK',
        availableCount: melodyItems.length,
        requiredCount: QUESTIONS_PER_ROUND,
        kind: 'melody',
        supplementActionLabel: `Chơi đủ 20 câu (${melodyItems.length} nghe giai điệu + ${QUESTIONS_PER_ROUND - melodyItems.length} câu SGK)`,
        onSupplementRound: () => {
          launchUnifiedRound(
            'melody',
            'Thử tài Nghe giai điệu & Bài hát SGK (20 câu)',
            buildSupplement(),
            buildSupplement,
          );
        },
        manageTargetView: 'audio-manager',
        manageButtonLabel: 'Bổ sung thêm câu nghe nhạc',
      });
      return;
    }

    const build = () => shuffleArray(melodyItems).slice(0, QUESTIONS_PER_ROUND);
    launchUnifiedRound(
      'melody',
      'Thử tài Nghe giai điệu (20 câu)',
      build(),
      build,
    );
  };

  const handleStartMelodyByType = (type: MelodyQuestionType) => {
    const labels: Record<MelodyQuestionType, string> = {
      listen_song_title: 'Nghe giai điệu – Chọn tên bài hát',
      listen_next_lyric: 'Nghe giai điệu – Chọn lời ca tiếp theo',
      listen_fill_blank: 'Nghe giai điệu – Điền từ còn thiếu',
      listen_content: 'Nghe giai điệu – Nhận biết nội dung',
    };
    const pool = validMelodyQuestions
      .filter((q) => q.type === type)
      .map(toUnifiedMelody);

    if (pool.length < QUESTIONS_PER_ROUND) {
      const otherMelodies = validMelodyQuestions
        .filter((q) => q.type !== type)
        .map(toUnifiedMelody);
      const buildSupplement = () =>
        buildSupplemented20Items([...pool, ...shuffleArray(otherMelodies)]);

      setInsufficientNotice({
        modeTitle: labels[type],
        availableCount: pool.length,
        requiredCount: QUESTIONS_PER_ROUND,
        kind: 'melody',
        supplementActionLabel: `Chơi đủ 20 câu (ưu tiên ${pool.length} câu dạng này + nghe nhạc & SGK)`,
        onSupplementRound: () => {
          launchUnifiedRound(
            'melody',
            `${labels[type]} (20 câu)`,
            buildSupplement(),
            buildSupplement,
          );
        },
        manageTargetView: 'audio-manager',
        manageButtonLabel: 'Bổ sung thêm câu nghe nhạc',
      });
      return;
    }

    const build = () => shuffleArray(pool).slice(0, QUESTIONS_PER_ROUND);
    launchUnifiedRound('melody', `${labels[type]} (20 câu)`, build(), build);
  };

  const handleStartMelodyBySong = (songTitle: string) => {
    const pool = validMelodyQuestions
      .filter((q) => q.songTitle === songTitle)
      .map(toUnifiedMelody);
    const themeId = pool[0]?.question.themeId;

    if (pool.length < QUESTIONS_PER_ROUND) {
      const buildSupplement = () => buildSupplemented20Items(pool, themeId);

      setInsufficientNotice({
        modeTitle: `Bài hát: ${songTitle}`,
        availableCount: pool.length,
        requiredCount: QUESTIONS_PER_ROUND,
        kind: 'melody',
        supplementActionLabel: `Chơi đủ 20 câu (${pool.length} câu nghe bài “${songTitle}” + câu SGK cùng chủ đề)`,
        onSupplementRound: () => {
          launchUnifiedRound(
            'melody',
            `Nghe giai điệu: ${songTitle} & Chủ đề SGK (20 câu)`,
            buildSupplement(),
            buildSupplement,
          );
        },
        manageTargetView: 'audio-manager',
        manageButtonLabel: 'Bổ sung thêm câu nghe nhạc',
      });
      return;
    }

    const build = () => shuffleArray(pool).slice(0, QUESTIONS_PER_ROUND);
    launchUnifiedRound(
      'melody',
      `Nghe giai điệu: ${songTitle} (20 câu)`,
      build(),
      build,
    );
  };

  const handleFinishQuiz = (result: QuizResult) => {
    setBgmSceneAllowed(false);
    const updatedResults = saveQuizResult(result);
    setResults(updatedResults);

    const correctIds = result.answers
      .filter((a) => a.isCorrect)
      .map((a) => a.questionId);
    const wrongIds = result.answers
      .filter((a) => !a.isCorrect)
      .map((a) => a.questionId);
    const updatedMissed = updateMissedQuestionIds(correctIds, wrongIds);
    setMissedIds(updatedMissed);

    setLatestResult(result);
    setView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRetrySame = () => {
    if (!activeSession) {
      handleStartQuickReview();
      return;
    }
    const freshItems = activeSession.rebuildRound();
    launchUnifiedRound(
      activeSession.mode,
      activeSession.modeTitle,
      freshItems,
      activeSession.rebuildRound,
    );
  };

  const handleRetryWrongFromResult = () => {
    if (!latestResult) return;
    const wrongSet = new Set(
      latestResult.answers.filter((a) => !a.isCorrect).map((a) => a.questionId),
    );
    const wrongItems: UnifiedQuizItem[] = [
      ...allQuestions
        .filter((q) => wrongSet.has(q.id))
        .map(toUnifiedStandard),
      ...validMelodyQuestions
        .filter((m) => wrongSet.has(m.id))
        .map(toUnifiedMelody),
    ];

    if (wrongItems.length === 0) return;

    if (wrongItems.length < QUESTIONS_PER_ROUND) {
      const buildSupplement = () => buildSupplemented20Items(wrongItems);
      setInsufficientNotice({
        modeTitle: `Ôn lại ${wrongItems.length} câu chưa đúng`,
        availableCount: wrongItems.length,
        requiredCount: QUESTIONS_PER_ROUND,
        kind: 'wrong-review',
        supplementActionLabel: `Chơi lượt 20 câu (${wrongItems.length} câu sai + ${QUESTIONS_PER_ROUND - wrongItems.length} câu SGK bổ trợ)`,
        onSupplementRound: () => {
          launchUnifiedRound(
            'wrong-review',
            `Ôn lại ${wrongItems.length} câu chưa đúng & Luyện tập HK I (20 câu)`,
            buildSupplement(),
            buildSupplement,
          );
        },
        manageTargetView: 'verification',
        manageButtonLabel: 'Bổ sung câu hỏi mới',
      });
      return;
    }

    const build = () => shuffleArray(wrongItems).slice(0, QUESTIONS_PER_ROUND);
    launchUnifiedRound(
      'wrong-review',
      'Ôn tập 20 câu chưa đúng',
      build(),
      build,
    );
  };

  const handlePracticeAllMissed = () => {
    const missedSet = new Set(missedIds);
    const missedItems: UnifiedQuizItem[] = [
      ...allQuestions
        .filter((q) => missedSet.has(q.id))
        .map(toUnifiedStandard),
      ...validMelodyQuestions
        .filter((m) => missedSet.has(m.id))
        .map(toUnifiedMelody),
    ];
    if (missedItems.length === 0) return;

    if (missedItems.length < QUESTIONS_PER_ROUND) {
      const buildSupplement = () => buildSupplemented20Items(missedItems);
      setInsufficientNotice({
        modeTitle: `Ôn tập ${missedItems.length} câu từng làm sai`,
        availableCount: missedItems.length,
        requiredCount: QUESTIONS_PER_ROUND,
        kind: 'wrong-review',
        supplementActionLabel: `Chơi lượt 20 câu (${missedItems.length} câu từng sai + ${QUESTIONS_PER_ROUND - missedItems.length} câu SGK)`,
        onSupplementRound: () => {
          launchUnifiedRound(
            'wrong-review',
            `Ôn ${missedItems.length} câu từng sai & Tổng hợp HK I (20 câu)`,
            buildSupplement(),
            buildSupplement,
          );
        },
        manageTargetView: 'verification',
        manageButtonLabel: 'Bổ sung câu hỏi SGK',
      });
      return;
    }

    const build = () => shuffleArray(missedItems).slice(0, QUESTIONS_PER_ROUND);
    launchUnifiedRound(
      'wrong-review',
      'Ôn tập 20 câu từng làm sai',
      build(),
      build,
    );
  };

  const handleClearHistory = () => {
    clearQuizResults();
    setResults([]);
    setMissedIds([]);
  };

  const handleToggleVerification = (
    questionId: string,
    next: VerificationStatus,
  ) => {
    const updated = { ...verificationOverrides, [questionId]: next };
    setVerificationOverrides(updated);
    saveVerificationOverrides(updated);
  };

  const handleAddCustomQuestion = (q: Question) => {
    const updated = [...customQuestions, q];
    setCustomQuestions(updated);
    saveCustomQuestions(updated);
  };

  const handleDeleteCustomQuestion = (id: string) => {
    const updated = customQuestions.filter((q) => q.id !== id);
    setCustomQuestions(updated);
    saveCustomQuestions(updated);
  };

  const handleAddPendingFile = (file: PendingAudioFile) => {
    const updated = [file, ...pendingAudioFiles];
    setPendingAudioFiles(updated);
    savePendingAudioFiles(updated);
  };

  const handleRemovePendingFile = (id: string) => {
    const updated = pendingAudioFiles.filter((f) => f.id !== id);
    setPendingAudioFiles(updated);
    savePendingAudioFiles(updated);
  };

  const handlePublishPendingAsQuestion = (
    pendingId: string,
    q: MelodyQuestion,
  ) => {
    const updatedQuestions = [...customMelodyQuestions, q];
    setCustomMelodyQuestions(updatedQuestions);
    saveCustomMelodyQuestions(updatedQuestions);

    const updatedPending = pendingAudioFiles.filter((f) => f.id !== pendingId);
    setPendingAudioFiles(updatedPending);
    savePendingAudioFiles(updatedPending);
  };

  const handleDeleteCustomMelodyQuestion = (id: string) => {
    const updated = customMelodyQuestions.filter((q) => q.id !== id);
    setCustomMelodyQuestions(updated);
    saveCustomMelodyQuestions(updated);
  };

  const handleNavigate = (target: AppView) => {
    stopAudioPlayback();
    stopVictorySound();
    setInsufficientNotice(null);
    setView(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (view === 'results' || view === 'melody-quiz') {
      setBgmSceneAllowed(false);
    } else if (view !== 'quiz') {
      setBgmSceneAllowed(true);
    }
  }, [view]);

  const validMissedCount = missedIds.filter(
    (id) =>
      allQuestions.some((q) => q.id === id) ||
      allMelodyQuestions.some((q) => q.id === id),
  ).length;

  const headerActiveView: AppView =
    view === 'melody-quiz' || view === 'audio-manager' ? 'melody-hub' : view;

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-slate-900">
      <Header
        currentView={headerActiveView}
        onNavigate={handleNavigate}
        onStartQuickReview={handleStartQuickReview}
        onOpenVoiceSettings={() => setVoiceSettingsOpen(true)}
      />

      <div className="flex-1">
        {view === 'intro' && (
          <GameshowIntroView
            onOpenRules={() => handleNavigate('rules')}
            onEnterHome={() => handleNavigate('home')}
            onStartQuickReview={handleStartQuickReview}
            onOpenTopics={() => handleNavigate('topics')}
            onOpenMelodyHub={() => handleNavigate('melody-hub')}
            onStartChallenge={handleStartExam}
            onOpenVoiceSettings={() => setVoiceSettingsOpen(true)}
          />
        )}

        {view === 'rules' && (
          <RulesGuideView
            onEnterHome={() => handleNavigate('home')}
            onBackToIntro={() => handleNavigate('intro')}
            onOpenVoiceSettings={() => setVoiceSettingsOpen(true)}
          />
        )}

        {view === 'home' && (
          <HomeView
            allQuestions={allQuestions}
            melodyCount={allMelodyQuestions.length}
            missedCount={validMissedCount}
            completedCount={results.length}
            onStartQuickReview={handleStartQuickReview}
            onOpenTopics={() => handleNavigate('topics')}
            onOpenMelodyHub={() => handleNavigate('melody-hub')}
            onSelectTheme={handleStartTheme}
            onStartExam={handleStartExam}
            onNavigate={handleNavigate}
          />
        )}

        {view === 'topics' && (
          <TopicsView
            allQuestions={allQuestions}
            onStartTheme={handleStartTheme}
            onStartLesson={handleStartLesson}
            onStartExam={handleStartExam}
          />
        )}

        {view === 'melody-hub' && (
          <MelodyHubView
            melodyQuestions={allMelodyQuestions}
            pendingFiles={pendingAudioFiles}
            maxListens={melodyMaxListens}
            onChangeMaxListens={setMelodyMaxListens}
            onStartAll={handleStartMelodyAll}
            onStartMixed20={handleStartMelodyMixed20}
            onStartByType={handleStartMelodyByType}
            onStartBySong={handleStartMelodyBySong}
            onOpenAudioManager={() => handleNavigate('audio-manager')}
            onBackHome={() => handleNavigate('home')}
          />
        )}

        {view === 'audio-manager' && (
          <AudioManagerView
            melodyQuestions={allMelodyQuestions}
            pendingFiles={pendingAudioFiles}
            onAddPendingFile={handleAddPendingFile}
            onRemovePendingFile={handleRemovePendingFile}
            onPublishPendingAsQuestion={handlePublishPendingAsQuestion}
            onDeleteCustomMelodyQuestion={handleDeleteCustomMelodyQuestion}
            onBackToMelodyHub={() => handleNavigate('melody-hub')}
          />
        )}

        {view === 'quiz' && activeSession && (
          <QuizView
            key={activeSession.key}
            mode={activeSession.mode}
            modeTitle={activeSession.modeTitle}
            items={activeSession.shuffled}
            maxListens={melodyMaxListens}
            onFinish={handleFinishQuiz}
            onExit={() =>
              handleNavigate(
                activeSession.mode === 'melody' ? 'melody-hub' : 'topics',
              )
            }
            onOpenAudioManager={() => handleNavigate('audio-manager')}
            onOpenVoiceSettings={() => setVoiceSettingsOpen(true)}
          />
        )}

        {view === 'results' && latestResult && (
          <ResultsView
            result={latestResult}
            allQuestions={allQuestions}
            allMelodyQuestions={allMelodyQuestions}
            onRetrySame={handleRetrySame}
            onRetryWrong={handleRetryWrongFromResult}
            onBackHome={() => handleNavigate('home')}
            onOpenHistory={() => handleNavigate('history')}
            onBackToTopics={() =>
              handleNavigate(
                latestResult.mode === 'melody' ? 'melody-hub' : 'topics',
              )
            }
            onOpenVoiceSettings={() => setVoiceSettingsOpen(true)}
          />
        )}

        {view === 'history' && (
          <HistoryView
            results={results}
            missedIds={missedIds}
            allQuestions={allQuestions}
            onPracticeAllMissed={handlePracticeAllMissed}
            onClearHistory={handleClearHistory}
            onOpenTopics={() => handleNavigate('topics')}
          />
        )}

        {view === 'verification' && (
          <TeacherVerificationView
            allQuestions={allQuestions}
            verificationOverrides={verificationOverrides}
            onToggleVerification={handleToggleVerification}
            onAddCustomQuestion={handleAddCustomQuestion}
            onDeleteCustomQuestion={handleDeleteCustomQuestion}
          />
        )}
      </div>

      {/* Strict 20-Question Guard Modal when a sub-filter has < 20 valid questions */}
      {insufficientNotice && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="insufficient-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-3xl border-2 border-amber-300 bg-white p-6 shadow-2xl space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-600">
                  <AlertTriangle className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700">
                    Thông báo ngân hàng câu hỏi
                  </p>
                  <h2
                    id="insufficient-modal-title"
                    className="font-display text-lg font-bold text-slate-900"
                  >
                    Chưa đủ {insufficientNotice.requiredCount} câu hỏi hợp lệ
                  </h2>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInsufficientNotice(null)}
                aria-label="Đóng thông báo"
                className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-slate-700 leading-relaxed space-y-2">
              <p>
                Mục <strong>“{insufficientNotice.modeTitle}”</strong> hiện chỉ có{' '}
                <strong className="text-amber-900">
                  {insufficientNotice.availableCount}/
                  {insufficientNotice.requiredCount} câu hỏi hợp lệ
                </strong>{' '}
                trong dữ liệu SGK.
              </p>
              <p className="text-xs text-slate-600">
                Theo quy định mới, mỗi lượt chơi gồm đúng 20 câu không trùng lặp (0,5 điểm/câu, tối đa 10,0 điểm) và không tự tạo câu hỏi ngoài nguồn SGK.
              </p>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={insufficientNotice.onSupplementRound}
                className="game-btn-3d flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-b from-sky-400 to-sky-600 px-5 py-3 text-sm font-bold text-white shadow-[0_4px_0_0_#0369a1] hover:brightness-105"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                <span>{insufficientNotice.supplementActionLabel}</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  handleNavigate(insufficientNotice.manageTargetView)
                }
                className="game-btn-3d flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-amber-300 bg-amber-50 px-5 py-2.5 text-sm font-bold text-amber-900 hover:bg-amber-100"
              >
                <FolderPlus className="h-4 w-4" aria-hidden="true" />
                <span>{insufficientNotice.manageButtonLabel}</span>
              </button>

              <button
                type="button"
                onClick={() => setInsufficientNotice(null)}
                className="rounded-xl px-4 py-2 text-xs font-bold text-slate-500 hover:bg-slate-100"
              >
                Quay lại
              </button>
            </div>
          </div>
        </div>
      )}

      <footer className="border-t border-sky-200/80 bg-white/85 backdrop-blur-sm py-5 text-center text-xs text-slate-500">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>
            Em Vui Ôn Tập Âm Nhạc 4 – Học kì I · Theo SGK Âm nhạc 4 Kết nối tri thức với cuộc sống
          </span>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => handleNavigate('intro')}
              className="font-semibold text-indigo-700 hover:underline"
            >
              Màn mở đầu Gameshow
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('rules')}
              className="font-semibold text-amber-700 hover:underline"
            >
              Luật chơi (6 bước)
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('audio-manager')}
              className="font-semibold text-violet-700 hover:underline"
            >
              Quản lý file âm thanh
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('verification')}
              className="font-semibold text-sky-700 hover:underline"
            >
              Bảng kiểm định SGK & Hướng dẫn giáo viên
            </button>
          </div>
        </div>
      </footer>
      <VoiceSettingsModal
        isOpen={voiceSettingsOpen}
        onClose={() => setVoiceSettingsOpen(false)}
      />
    </div>
  );
}
