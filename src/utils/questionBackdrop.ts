import type { MelodyQuestion, Question } from '../types/music';

export type BackdropSceneKind =
  | 'staff'
  | 'treble-clef'
  | 'notes-pitch'
  | 'note-values'
  | 'percussion'
  | 'melody-instrument'
  | 'song-wind-chimes'
  | 'song-countryside'
  | 'song-teacher'
  | 'song-tet'
  | 'performance-stage'
  | 'peter-wolf'
  | 'audio-listening'
  | 'rhythm-beat'
  | 'hki-master';

export interface QuestionBackdropSpec {
  scene: BackdropSceneKind;
  sceneLabel: string;
  gradientClass: string;
  accentHex: string;
  secondaryHex: string;
  badgeBgClass: string;
  badgeTextClass: string;
  cardBorderClass: string;
  calmFocus: boolean;
  variantSeed: number;
  transitionKind: 'slide-down' | 'wave-in' | 'note-pop' | 'curtain-rise';
  singerCount?: 1 | 2 | 3 | 5;
}

function hashQuestionId(id: string): number {
  let hash = 0;
  for (let i = 0; i < id.length; i += 1) {
    hash = (hash * 31 + id.charCodeAt(i)) >>> 0;
  }
  return hash;
}

const TRANSITIONS: QuestionBackdropSpec['transitionKind'][] = [
  'slide-down',
  'wave-in',
  'note-pop',
  'curtain-rise',
];

export function getQuestionBackdrop(question: Question): QuestionBackdropSpec {
  const seed = hashQuestionId(question.id);
  const text = `${question.prompt} ${question.explanation} ${question.visual?.alt ?? ''} ${question.visual?.src ?? ''}`.toLowerCase();
  const calmFocus = question.type === 'image' || question.type === 'combined';
  const transitionKind = TRANSITIONS[seed % TRANSITIONS.length];

  // 1. Khóa Son
  if (
    text.includes('khóa son') ||
    text.includes('vòng xoắn') ||
    question.visual?.src.includes('staff_khoa_son')
  ) {
    return {
      scene: 'treble-clef',
      sceneLabel: 'Khuông nhạc & Khóa Son',
      gradientClass:
        'from-sky-100 via-violet-50 to-amber-50',
      accentHex: '#7c3aed',
      secondaryHex: '#0ea5e9',
      badgeBgClass: 'bg-violet-100',
      badgeTextClass: 'text-violet-800',
      cardBorderClass: 'border-violet-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
    };
  }

  // 2. Khuông nhạc / Dòng kẻ / Khe
  if (
    text.includes('khuông nhạc') ||
    text.includes('dòng kẻ') ||
    text.includes('khe thứ') ||
    question.visual?.src.includes('staff_lines') ||
    question.visual?.src.includes('staff_clef')
  ) {
    return {
      scene: 'staff',
      sceneLabel: 'Bảng khuông nhạc lớp 4',
      gradientClass:
        'from-sky-100 via-cyan-50 to-teal-50',
      accentHex: '#0284c7',
      secondaryHex: '#14b8a6',
      badgeBgClass: 'bg-sky-100',
      badgeTextClass: 'text-sky-800',
      cardBorderClass: 'border-sky-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
    };
  }

  // 3. Hình nốt nhạc (tròn, trắng, đen, móc đơn, móc kép)
  if (
    question.lessonId === 'cd3-li-thuyet' ||
    text.includes('hình nốt') ||
    text.includes('nốt tròn') ||
    text.includes('nốt trắng') ||
    text.includes('nốt đen') ||
    text.includes('móc đơn') ||
    text.includes('móc kép') ||
    text.includes('trường độ')
  ) {
    return {
      scene: 'note-values',
      sceneLabel: 'Sân khấu Hình nốt nhạc',
      gradientClass:
        'from-amber-50 via-orange-50 to-rose-50',
      accentHex: '#f59e0b',
      secondaryHex: '#fb7185',
      badgeBgClass: 'bg-amber-100',
      badgeTextClass: 'text-amber-900',
      cardBorderClass: 'border-amber-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
    };
  }

  // 4. Nốt nhạc trên khuông / Đọc nhạc / Cao độ
  if (
    question.lessonId === 'cd1-li-thuyet' ||
    question.lessonId === 'cd1-doc-nhac' ||
    question.lessonId === 'cd3-doc-nhac' ||
    question.visual?.src.includes('staff_gam') ||
    question.visual?.src.includes('staff_7_notes') ||
    question.visual?.src.includes('doc_nhac') ||
    text.includes('nốt nhạc') ||
    text.includes('bài đọc nhạc')
  ) {
    return {
      scene: 'notes-pitch',
      sceneLabel: 'Thế giới các nốt nhạc',
      gradientClass:
        'from-sky-50 via-indigo-50 to-pink-50',
      accentHex: '#0ea5e9',
      secondaryHex: '#ec4899',
      badgeBgClass: 'bg-sky-100',
      badgeTextClass: 'text-sky-800',
      cardBorderClass: 'border-sky-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
    };
  }

  // 5. Hình thức biểu diễn (Đơn ca, Song ca, Tam ca, Tốp ca, Đồng ca)
  if (
    question.lessonId === 'cd1-thuong-thuc' ||
    question.visual?.src.includes('perf_') ||
    text.includes('đơn ca') ||
    text.includes('song ca') ||
    text.includes('tam ca') ||
    text.includes('tốp ca') ||
    text.includes('đồng ca') ||
    text.includes('biểu diễn')
  ) {
    let singerCount: 1 | 2 | 3 | 5 = 3;
    if (text.includes('đơn ca') || question.visual?.src.includes('don_ca')) singerCount = 1;
    else if (text.includes('song ca') || question.visual?.src.includes('song_ca')) singerCount = 2;
    else if (text.includes('tam ca') || question.visual?.src.includes('tam_ca')) singerCount = 3;
    else if (text.includes('tốp ca') || text.includes('đồng ca')) singerCount = 5;

    return {
      scene: 'performance-stage',
      sceneLabel: 'Sân khấu ca hát học đường',
      gradientClass:
        'from-rose-50 via-amber-50 to-violet-50',
      accentHex: '#f43f5e',
      secondaryHex: '#f59e0b',
      badgeBgClass: 'bg-rose-100',
      badgeTextClass: 'text-rose-800',
      cardBorderClass: 'border-rose-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
      singerCount,
    };
  }

  // 6. Tiết tấu / Gõ đệm / Nghe tiết tấu
  if (
    question.audio?.kind === 'rhythm' ||
    question.visual?.src.includes('rhythm_') ||
    text.includes('tiết tấu') ||
    text.includes('phách')
  ) {
    return {
      scene: 'rhythm-beat',
      sceneLabel: 'Nhịp điệu & Tiết tấu vui',
      gradientClass:
        'from-teal-50 via-emerald-50 to-amber-50',
      accentHex: '#14b8a6',
      secondaryHex: '#f97316',
      badgeBgClass: 'bg-teal-100',
      badgeTextClass: 'text-teal-900',
      cardBorderClass: 'border-teal-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
    };
  }

  // 7. Nghe nhạc âm thanh
  if (question.type === 'audio' || question.audio?.kind === 'melody' || question.audio?.kind === 'single-note' || question.audio?.kind === 'pitch-direction') {
    return {
      scene: 'audio-listening',
      sceneLabel: 'Phòng nghe nhạc diệu kì',
      gradientClass:
        'from-violet-100 via-sky-50 to-teal-50',
      accentHex: '#8b5cf6',
      secondaryHex: '#0ea5e9',
      badgeBgClass: 'bg-violet-100',
      badgeTextClass: 'text-violet-800',
      cardBorderClass: 'border-violet-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
    };
  }

  // 8. Nhạc cụ giai điệu & Đàn tranh
  if (
    question.lessonId === 'cd2-thuong-thuc' ||
    text.includes('đàn tranh') ||
    text.includes('ri-coóc-đơ') ||
    text.includes('kèn phím') ||
    text.includes('nhạc cụ giai điệu')
  ) {
    return {
      scene: 'melody-instrument',
      sceneLabel: 'Sân khấu nhạc cụ giai điệu',
      gradientClass:
        'from-teal-50 via-sky-50 to-emerald-50',
      accentHex: '#0d9488',
      secondaryHex: '#0284c7',
      badgeBgClass: 'bg-teal-100',
      badgeTextClass: 'text-teal-900',
      cardBorderClass: 'border-teal-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
    };
  }

  // 9. Nhạc cụ gõ
  if (question.lessonId === 'cd2-nhac-cu' || question.lessonId === 'cd4-nhac-cu') {
    return {
      scene: 'percussion',
      sceneLabel: 'Phòng nhạc cụ gõ rộn ràng',
      gradientClass:
        'from-orange-50 via-amber-50 to-teal-50',
      accentHex: '#ea580c',
      secondaryHex: '#14b8a6',
      badgeBgClass: 'bg-orange-100',
      badgeTextClass: 'text-orange-900',
      cardBorderClass: 'border-orange-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
    };
  }

  // 10. Câu chuyện âm nhạc Pi-tơ và chó sói
  if (question.lessonId === 'cd4-thuong-thuc') {
    return {
      scene: 'peter-wolf',
      sceneLabel: 'Khu rừng câu chuyện âm nhạc',
      gradientClass:
        'from-emerald-50 via-sky-50 to-violet-50',
      accentHex: '#059669',
      secondaryHex: '#7c3aed',
      badgeBgClass: 'bg-emerald-100',
      badgeTextClass: 'text-emerald-900',
      cardBorderClass: 'border-emerald-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
    };
  }

  // 11. Bài hát Chuông gió leng keng
  if (question.lessonId === 'cd1-hat') {
    return {
      scene: 'song-wind-chimes',
      sceneLabel: 'Khung cửa sổ Chuông gió leng keng',
      gradientClass:
        'from-sky-100 via-pink-50 to-amber-50',
      accentHex: '#0ea5e9',
      secondaryHex: '#fb7185',
      badgeBgClass: 'bg-sky-100',
      badgeTextClass: 'text-sky-800',
      cardBorderClass: 'border-sky-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
    };
  }

  // 12. Chim sáo & Lý ngựa ô
  if (question.lessonId === 'cd2-hat' || question.lessonId === 'cd2-nghe-nhac') {
    return {
      scene: 'song-countryside',
      sceneLabel: 'Giai điệu quê hương tươi đẹp',
      gradientClass:
        'from-emerald-50 via-teal-50 to-amber-50',
      accentHex: '#059669',
      secondaryHex: '#f59e0b',
      badgeBgClass: 'bg-emerald-100',
      badgeTextClass: 'text-emerald-900',
      cardBorderClass: 'border-emerald-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
    };
  }

  // 13. Thầy cô với chúng em (Nếu em là..., Điều mong ước tặng thầy)
  if (question.lessonId === 'cd3-hat' || question.lessonId === 'cd3-nghe-nhac') {
    return {
      scene: 'song-teacher',
      sceneLabel: 'Lớp học tri ân thầy cô',
      gradientClass:
        'from-rose-50 via-orange-50 to-violet-50',
      accentHex: '#f43f5e',
      secondaryHex: '#a855f7',
      badgeBgClass: 'bg-rose-100',
      badgeTextClass: 'text-rose-800',
      cardBorderClass: 'border-rose-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
    };
  }

  // 14. Tết là Tết
  if (question.lessonId === 'cd4-hat') {
    return {
      scene: 'song-tet',
      sceneLabel: 'Sân xuân rộn ràng Tết là Tết',
      gradientClass:
        'from-amber-50 via-rose-50 to-orange-50',
      accentHex: '#e11d48',
      secondaryHex: '#f59e0b',
      badgeBgClass: 'bg-rose-100',
      badgeTextClass: 'text-rose-800',
      cardBorderClass: 'border-rose-200',
      calmFocus,
      variantSeed: seed,
      transitionKind,
    };
  }

  // 15. Ôn tập cuối học kì I
  return {
    scene: 'hki-master',
    sceneLabel: 'Hành trình chinh phục Học kì I',
    gradientClass:
      'from-sky-100 via-violet-50 to-amber-50',
    accentHex: '#0284c7',
    secondaryHex: '#a855f7',
    badgeBgClass: 'bg-sky-100',
    badgeTextClass: 'text-sky-900',
    cardBorderClass: 'border-sky-200',
    calmFocus,
    variantSeed: seed,
    transitionKind,
  };
}

export function getMelodyQuestionBackdrop(
  question: MelodyQuestion,
): QuestionBackdropSpec {
  const seed = hashQuestionId(question.id);
  const transitionKind = TRANSITIONS[seed % TRANSITIONS.length];

  if (question.themeId === 'chu-de-1' || question.lessonId === 'cd1-hat') {
    return {
      scene: 'song-wind-chimes',
      sceneLabel: 'Sân khấu Âm thanh ngày mới',
      gradientClass: 'from-sky-100 via-pink-50 to-amber-50',
      accentHex: '#0ea5e9',
      secondaryHex: '#fb7185',
      badgeBgClass: 'bg-sky-100',
      badgeTextClass: 'text-sky-800',
      cardBorderClass: 'border-sky-200',
      calmFocus: false,
      variantSeed: seed,
      transitionKind,
    };
  }

  if (question.themeId === 'chu-de-2' || question.lessonId === 'cd2-hat') {
    return {
      scene: 'song-countryside',
      sceneLabel: 'Giai điệu quê hương tươi đẹp',
      gradientClass: 'from-emerald-50 via-teal-50 to-amber-50',
      accentHex: '#059669',
      secondaryHex: '#f59e0b',
      badgeBgClass: 'bg-emerald-100',
      badgeTextClass: 'text-emerald-900',
      cardBorderClass: 'border-emerald-200',
      calmFocus: false,
      variantSeed: seed,
      transitionKind,
    };
  }

  if (question.themeId === 'chu-de-3' || question.lessonId === 'cd3-hat') {
    return {
      scene: 'song-teacher',
      sceneLabel: 'Lớp học tri ân thầy cô',
      gradientClass: 'from-rose-50 via-orange-50 to-violet-50',
      accentHex: '#f43f5e',
      secondaryHex: '#a855f7',
      badgeBgClass: 'bg-rose-100',
      badgeTextClass: 'text-rose-800',
      cardBorderClass: 'border-rose-200',
      calmFocus: false,
      variantSeed: seed,
      transitionKind,
    };
  }

  if (question.themeId === 'chu-de-4' || question.lessonId === 'cd4-hat') {
    return {
      scene: 'song-tet',
      sceneLabel: 'Sân xuân rộn ràng Vui đón Tết',
      gradientClass: 'from-amber-50 via-rose-50 to-orange-50',
      accentHex: '#e11d48',
      secondaryHex: '#f59e0b',
      badgeBgClass: 'bg-rose-100',
      badgeTextClass: 'text-rose-800',
      cardBorderClass: 'border-rose-200',
      calmFocus: false,
      variantSeed: seed,
      transitionKind,
    };
  }

  return {
    scene: 'audio-listening',
    sceneLabel: 'Sân khấu Thử tài nghe giai điệu',
    gradientClass: 'from-violet-100 via-sky-50 to-teal-50',
    accentHex: '#8b5cf6',
    secondaryHex: '#0ea5e9',
    badgeBgClass: 'bg-violet-100',
    badgeTextClass: 'text-violet-800',
    cardBorderClass: 'border-violet-200',
    calmFocus: false,
    variantSeed: seed,
    transitionKind,
  };
}
