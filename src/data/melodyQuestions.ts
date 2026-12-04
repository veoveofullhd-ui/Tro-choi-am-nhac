import type { MelodyQuestion } from '../types/music';

/**
 * Ngân hàng câu hỏi: NGHE GIAI ĐIỆU – NHẬN BIẾT BÀI HÁT – HOÀN THÀNH LỜI CA
 * Sử dụng 100% các file âm thanh đã cắt từ SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống.
 * Toàn bộ lời ca, tên bài hát, tác giả và nội dung đối chiếu chính xác với SGK Học kì I.
 */
const RAW_BASE_MELODY_QUESTIONS: MelodyQuestion[] = [
  // =========================================================================
  // BÀI 1: CHUÔNG GIÓ LENG KENG (Nhạc và lời: Lê Vinh Phúc - Trang 9-10)
  // File: chuong_gio_leng_keng__cut_14sec__d0edf46a.mp3 (14 giây)
  // =========================================================================
  {
    id: 'MEL-CD1-01',
    type: 'listen_song_title',
    themeId: 'chu-de-1',
    lessonId: 'cd1-hat',
    songTitle: 'Chuông gió leng keng',
    author: 'Nhạc và lời: Lê Vinh Phúc',
    audioFile: '/assets/aistudio/chuong_gio_leng_keng__cut_14sec__d0edf46a.mp3',
    audioFileName: 'chuong_gio_leng_keng__cut_14sec__d0edf46a.mp3',
    imageSrc: '/assets/sgk/theme_1.jpg',
    imageAlt: 'Minh họa Chủ đề 1: Âm thanh ngày mới trong SGK Âm nhạc 4',
    question: 'Em hãy lắng nghe giai điệu và chọn tên bài hát đúng.',
    lyrics:
      'Leng keng leng keng, ngân nga ngân nga, làm quen khắp nơi gần xa. Leng keng leng keng, vang xa vang xa, chuông gió là bài ca vui cho mọi nhà.',
    options: [
      'Chuông gió leng keng',
      'Chim sáo',
      'Nếu em là…',
      'Tết là Tết',
    ],
    correctIndex: 0,
    correctAnswer: 'Chuông gió leng keng',
    explanation:
      'Đoạn nhạc có âm thanh "Leng keng leng keng..." trích từ bài hát "Chuông gió leng keng" (Nhạc và lời: Lê Vinh Phúc).',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 1, Trang 9–10)',
    sgkPage: 'Trang 9–10',
    durationSeconds: 14,
    maxListens: null,
  },
  {
    id: 'MEL-CD1-02',
    type: 'listen_next_lyric',
    themeId: 'chu-de-1',
    lessonId: 'cd1-hat',
    songTitle: 'Chuông gió leng keng',
    author: 'Nhạc và lời: Lê Vinh Phúc',
    audioFile: '/assets/aistudio/chuong_gio_leng_keng__cut_14sec__d0edf46a.mp3',
    audioFileName: 'chuong_gio_leng_keng__cut_14sec__d0edf46a.mp3',
    imageSrc: '/assets/sgk/theme_1.jpg',
    imageAlt: 'Minh họa Chủ đề 1: Âm thanh ngày mới trong SGK Âm nhạc 4',
    question:
      'Em hãy nghe giai điệu và chọn câu hát tiếp theo đúng với lời bài hát trong SGK.',
    lyricPrompt: '“Leng keng leng keng, vang xa vang xa, …”',
    lyrics:
      'Leng keng leng keng, ngân nga ngân nga, làm quen khắp nơi gần xa. Leng keng leng keng, vang xa vang xa, chuông gió là bài ca vui cho mọi nhà.',
    options: [
      'chuông gió là bài ca vui cho mọi nhà.',
      'ngàn lời ca vang khắp chốn gần xa.',
      'đàn chim vui bầy la là la la.',
      'chúc nhau một năm an lành yên vui.',
    ],
    correctIndex: 0,
    correctAnswer: 'chuông gió là bài ca vui cho mọi nhà.',
    explanation:
      'Câu kết trong đoạn nhạc bài "Chuông gió leng keng" là: "Leng keng leng keng, vang xa vang xa, chuông gió là bài ca vui cho mọi nhà."',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 1, Trang 9)',
    sgkPage: 'Trang 9',
    durationSeconds: 14,
    maxListens: null,
  },
  {
    id: 'MEL-CD1-03',
    type: 'listen_fill_blank',
    themeId: 'chu-de-1',
    lessonId: 'cd1-hat',
    songTitle: 'Chuông gió leng keng',
    author: 'Nhạc và lời: Lê Vinh Phúc',
    audioFile: '/assets/aistudio/chuong_gio_leng_keng__cut_14sec__d0edf46a.mp3',
    audioFileName: 'chuong_gio_leng_keng__cut_14sec__d0edf46a.mp3',
    imageSrc: '/assets/sgk/theme_1.jpg',
    imageAlt: 'Minh họa Chủ đề 1: Âm thanh ngày mới trong SGK Âm nhạc 4',
    question:
      'Em hãy nghe giai điệu và chọn cụm từ còn thiếu để hoàn thành câu hát:',
    lyricPrompt:
      '“Leng keng leng keng, vang xa vang xa, chuông gió là [ … ] vui cho mọi nhà.”',
    lyrics:
      'Leng keng leng keng, ngân nga ngân nga, làm quen khắp nơi gần xa. Leng keng leng keng, vang xa vang xa, chuông gió là bài ca vui cho mọi nhà.',
    options: ['bài ca', 'tiếng đàn', 'niềm vui', 'khúc nhạc'],
    correctIndex: 0,
    correctAnswer: 'bài ca',
    explanation:
      'Trong đoạn nhạc bài "Chuông gió leng keng", cụm từ đúng là "bài ca": "chuông gió là bài ca vui cho mọi nhà."',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 1, Trang 9)',
    sgkPage: 'Trang 9',
    durationSeconds: 14,
    maxListens: null,
  },
  {
    id: 'MEL-CD1-04',
    type: 'listen_content',
    themeId: 'chu-de-1',
    lessonId: 'cd1-hat',
    songTitle: 'Chuông gió leng keng',
    author: 'Nhạc và lời: Lê Vinh Phúc',
    audioFile: '/assets/aistudio/chuong_gio_leng_keng__cut_14sec__d0edf46a.mp3',
    audioFileName: 'chuong_gio_leng_keng__cut_14sec__d0edf46a.mp3',
    imageSrc: '/assets/sgk/theme_1.jpg',
    imageAlt: 'Minh họa Chủ đề 1: Âm thanh ngày mới trong SGK Âm nhạc 4',
    question: 'Đoạn nhạc vừa nghe gợi nhắc đến nội dung nào trong SGK?',
    lyrics:
      'Leng keng leng keng, ngân nga ngân nga, làm quen khắp nơi gần xa. Leng keng leng keng, vang xa vang xa, chuông gió là bài ca vui cho mọi nhà.',
    options: [
      'Âm thanh leng keng, ngân nga của chiếc chuông gió mang bài ca vui cho mọi nhà',
      'Đàn chim sáo rủ nhau bay tìm trái thơm trong rừng cây xanh',
      'Cảnh bầy trẻ thơ khoe áo mới và được lì xì ngày Tết',
      'Lòng biết ơn những lời dạy bảo của thầy cô giáo',
    ],
    correctIndex: 0,
    correctAnswer:
      'Âm thanh leng keng, ngân nga của chiếc chuông gió mang bài ca vui cho mọi nhà',
    explanation:
      'Bài hát "Chuông gió leng keng" ca ngợi âm thanh trong sáng của chiếc chuông gió ngân nga làm quen khắp nơi gần xa và mang bài ca vui cho mọi nhà.',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 1, Trang 9–10)',
    sgkPage: 'Trang 9–10',
    durationSeconds: 14,
    maxListens: null,
  },

  // =========================================================================
  // BÀI 2: CHIM SÁO (Dân ca Khơ-me Nam Bộ; Sưu tầm: Đặng Nguyễn - Trang 14-15)
  // File: chim_sao__cut_11sec__84a13873.mp3 (11 giây)
  // =========================================================================
  {
    id: 'MEL-CD2-01',
    type: 'listen_song_title',
    themeId: 'chu-de-2',
    lessonId: 'cd2-hat',
    songTitle: 'Chim sáo',
    author: 'Dân ca Khơ-me (Nam Bộ) · Sưu tầm: Đặng Nguyễn',
    audioFile: '/assets/aistudio/chim_sao__cut_11sec__84a13873.mp3',
    audioFileName: 'chim_sao__cut_11sec__84a13873.mp3',
    imageSrc: '/assets/sgk/theme_2.jpg',
    imageAlt: 'Minh họa Chủ đề 2: Giai điệu quê hương trong SGK Âm nhạc 4',
    question: 'Em hãy lắng nghe giai điệu và chọn tên bài hát đúng.',
    lyrics:
      '…bay, trong rừng cây xanh sáo đùa sáo bay. Ngọt thơm đom boong ơi, đàn chim vui bầy la là la la.',
    options: [
      'Chim sáo',
      'Chuông gió leng keng',
      'Nếu em là…',
      'Tết là Tết',
    ],
    correctIndex: 0,
    correctAnswer: 'Chim sáo',
    explanation:
      'Giai điệu dân gian rộn ràng với câu hát "trong rừng cây xanh sáo đùa sáo bay..." thuộc bài dân ca Khơ-me "Chim sáo".',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 2, Trang 14–15)',
    sgkPage: 'Trang 14–15',
    durationSeconds: 11,
    maxListens: null,
  },
  {
    id: 'MEL-CD2-02',
    type: 'listen_next_lyric',
    themeId: 'chu-de-2',
    lessonId: 'cd2-hat',
    songTitle: 'Chim sáo',
    author: 'Dân ca Khơ-me (Nam Bộ) · Sưu tầm: Đặng Nguyễn',
    audioFile: '/assets/aistudio/chim_sao__cut_11sec__84a13873.mp3',
    audioFileName: 'chim_sao__cut_11sec__84a13873.mp3',
    imageSrc: '/assets/sgk/theme_2.jpg',
    imageAlt: 'Minh họa Chủ đề 2: Giai điệu quê hương trong SGK Âm nhạc 4',
    question:
      'Em hãy nghe giai điệu và chọn câu hát tiếp theo đúng với lời bài hát trong SGK.',
    lyricPrompt: '“Trong rừng cây xanh sáo đùa sáo bay. …”',
    lyrics:
      '…bay, trong rừng cây xanh sáo đùa sáo bay. Ngọt thơm đom boong ơi, đàn chim vui bầy la là la la.',
    options: [
      'Ngọt thơm đom boong ơi, đàn chim vui bầy la là la la.',
      'Leng keng leng keng, làm quen khắp nơi gần xa.',
      'Đem cho em biết bao điều mới lạ.',
      'Cho những người lớn lì xì trẻ con.',
    ],
    correctIndex: 0,
    correctAnswer: 'Ngọt thơm đom boong ơi, đàn chim vui bầy la là la la.',
    explanation:
      'Sau câu "Trong rừng cây xanh sáo đùa sáo bay" là câu kết Lời 1: "Ngọt thơm đom boong ơi, đàn chim vui bầy la là la la."',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 2, Trang 14)',
    sgkPage: 'Trang 14',
    durationSeconds: 11,
    maxListens: null,
  },
  {
    id: 'MEL-CD2-03',
    type: 'listen_fill_blank',
    themeId: 'chu-de-2',
    lessonId: 'cd2-hat',
    songTitle: 'Chim sáo',
    author: 'Dân ca Khơ-me (Nam Bộ) · Sưu tầm: Đặng Nguyễn',
    audioFile: '/assets/aistudio/chim_sao__cut_11sec__84a13873.mp3',
    audioFileName: 'chim_sao__cut_11sec__84a13873.mp3',
    imageSrc: '/assets/sgk/theme_2.jpg',
    imageAlt: 'Minh họa Chủ đề 2: Giai điệu quê hương trong SGK Âm nhạc 4',
    question:
      'Em hãy nghe giai điệu và chọn từ còn thiếu để hoàn thành câu hát:',
    lyricPrompt: '“Ngọt thơm [ … ] ơi, đàn chim vui bầy la là la la.”',
    lyrics:
      '…bay, trong rừng cây xanh sáo đùa sáo bay. Ngọt thơm đom boong ơi, đàn chim vui bầy la là la la.',
    options: ['đom boong', 'trái xanh', 'bông hoa', 'hương rừng'],
    correctIndex: 0,
    correctAnswer: 'đom boong',
    explanation:
      'Trong bài hát "Chim sáo", cụm từ tiếng Khơ-me đúng là "đom boong" (theo chú thích SGK trang 14: Đom boong là quả đa).',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 2, Trang 14)',
    sgkPage: 'Trang 14',
    durationSeconds: 11,
    maxListens: null,
  },
  {
    id: 'MEL-CD2-04',
    type: 'listen_content',
    themeId: 'chu-de-2',
    lessonId: 'cd2-hat',
    songTitle: 'Chim sáo',
    author: 'Dân ca Khơ-me (Nam Bộ) · Sưu tầm: Đặng Nguyễn',
    audioFile: '/assets/aistudio/chim_sao__cut_11sec__84a13873.mp3',
    audioFileName: 'chim_sao__cut_11sec__84a13873.mp3',
    imageSrc: '/assets/sgk/theme_2.jpg',
    imageAlt: 'Minh họa Chủ đề 2: Giai điệu quê hương trong SGK Âm nhạc 4',
    question: 'Giai điệu vừa nghe thuộc bài hát nào?',
    lyrics:
      '…bay, trong rừng cây xanh sáo đùa sáo bay. Ngọt thơm đom boong ơi, đàn chim vui bầy la là la la.',
    options: [
      'Bài dân ca Khơ-me Chim sáo, miêu tả đàn chim sáo vui đùa bay lượn trong rừng cây xanh',
      'Bài hát Chuông gió leng keng, miêu tả chiếc chuông gió trước hiên nhà',
      'Bài hát Nếu em là…, ca ngợi công ơn thầy cô giáo',
      'Bài hát Tết là Tết, miêu tả niềm vui sum họp ngày xuân',
    ],
    correctIndex: 0,
    correctAnswer:
      'Bài dân ca Khơ-me Chim sáo, miêu tả đàn chim sáo vui đùa bay lượn trong rừng cây xanh',
    explanation:
      'Bài dân ca Khơ-me "Chim sáo" mang giai điệu vui tươi, gợi hình ảnh đàn chim sáo ríu rít bay lượn bên trái ngọt trong rừng cây xanh.',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 2, Trang 14–15)',
    sgkPage: 'Trang 14–15',
    durationSeconds: 11,
    maxListens: null,
  },

  // =========================================================================
  // BÀI 3: NẾU EM LÀ… (Nhạc và lời: Trương Quang Lục - Trang 25-26)
  // File: neu_em_la__cut_15sec__0442fa79.mp3 (15 giây)
  // =========================================================================
  {
    id: 'MEL-CD3-01',
    type: 'listen_song_title',
    themeId: 'chu-de-3',
    lessonId: 'cd3-hat',
    songTitle: 'Nếu em là…',
    author: 'Nhạc và lời: Trương Quang Lục',
    audioFile: '/assets/aistudio/neu_em_la__cut_15sec__0442fa79.mp3',
    audioFileName: 'neu_em_la__cut_15sec__0442fa79.mp3',
    imageSrc: '/assets/sgk/theme_3.jpg',
    imageAlt: 'Minh họa Chủ đề 3: Thầy cô với chúng em trong SGK Âm nhạc 4',
    question: 'Em hãy lắng nghe giai điệu và chọn tên bài hát đúng.',
    lyrics:
      'Em không quên những lời của thầy cô, đem cho em biết bao điều mới lạ. Ngàn lời ca…',
    options: [
      'Nếu em là…',
      'Chuông gió leng keng',
      'Chim sáo',
      'Tết là Tết',
    ],
    correctIndex: 0,
    correctAnswer: 'Nếu em là…',
    explanation:
      'Đoạn nhạc tha thiết với câu hát "Em không quên những lời của thầy cô..." trích từ bài hát "Nếu em là…" (Nhạc và lời: Trương Quang Lục).',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 3, Trang 25–26)',
    sgkPage: 'Trang 25–26',
    durationSeconds: 15,
    maxListens: null,
  },
  {
    id: 'MEL-CD3-02',
    type: 'listen_next_lyric',
    themeId: 'chu-de-3',
    lessonId: 'cd3-hat',
    songTitle: 'Nếu em là…',
    author: 'Nhạc và lời: Trương Quang Lục',
    audioFile: '/assets/aistudio/neu_em_la__cut_15sec__0442fa79.mp3',
    audioFileName: 'neu_em_la__cut_15sec__0442fa79.mp3',
    imageSrc: '/assets/sgk/theme_3.jpg',
    imageAlt: 'Minh họa Chủ đề 3: Thầy cô với chúng em trong SGK Âm nhạc 4',
    question:
      'Em hãy nghe giai điệu và chọn câu hát tiếp theo đúng với lời bài hát trong SGK.',
    lyricPrompt: '“Em không quên những lời của thầy cô, …”',
    lyrics:
      'Em không quên những lời của thầy cô, đem cho em biết bao điều mới lạ. Ngàn lời ca…',
    options: [
      'đem cho em biết bao điều mới lạ.',
      'làm quen khắp nơi gần xa.',
      'cho những người lớn lì xì trẻ con.',
      'đàn chim vui bầy la là la la.',
    ],
    correctIndex: 0,
    correctAnswer: 'đem cho em biết bao điều mới lạ.',
    explanation:
      'Ngay sau câu "Em không quên những lời của thầy cô" trong đoạn nhạc là câu hát "đem cho em biết bao điều mới lạ."',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 3, Trang 25)',
    sgkPage: 'Trang 25',
    durationSeconds: 15,
    maxListens: null,
  },
  {
    id: 'MEL-CD3-03',
    type: 'listen_fill_blank',
    themeId: 'chu-de-3',
    lessonId: 'cd3-hat',
    songTitle: 'Nếu em là…',
    author: 'Nhạc và lời: Trương Quang Lục',
    audioFile: '/assets/aistudio/neu_em_la__cut_15sec__0442fa79.mp3',
    audioFileName: 'neu_em_la__cut_15sec__0442fa79.mp3',
    imageSrc: '/assets/sgk/theme_3.jpg',
    imageAlt: 'Minh họa Chủ đề 3: Thầy cô với chúng em trong SGK Âm nhạc 4',
    question:
      'Em hãy nghe giai điệu và chọn từ còn thiếu để hoàn thành câu hát:',
    lyricPrompt:
      '“Em không quên những lời của [ … ], đem cho em biết bao điều mới lạ.”',
    lyrics:
      'Em không quên những lời của thầy cô, đem cho em biết bao điều mới lạ. Ngàn lời ca…',
    options: ['thầy cô', 'bạn bè', 'mái trường', 'quê hương'],
    correctIndex: 0,
    correctAnswer: 'thầy cô',
    explanation:
      'Trong đoạn nhạc bài "Nếu em là…", từ còn thiếu là "thầy cô": "Em không quên những lời của thầy cô".',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 3, Trang 25)',
    sgkPage: 'Trang 25',
    durationSeconds: 15,
    maxListens: null,
  },
  {
    id: 'MEL-CD3-04',
    type: 'listen_content',
    themeId: 'chu-de-3',
    lessonId: 'cd3-hat',
    songTitle: 'Nếu em là…',
    author: 'Nhạc và lời: Trương Quang Lục',
    audioFile: '/assets/aistudio/neu_em_la__cut_15sec__0442fa79.mp3',
    audioFileName: 'neu_em_la__cut_15sec__0442fa79.mp3',
    imageSrc: '/assets/sgk/theme_3.jpg',
    imageAlt: 'Minh họa Chủ đề 3: Thầy cô với chúng em trong SGK Âm nhạc 4',
    question: 'Đoạn nhạc vừa nghe gợi nhắc đến nội dung nào trong SGK?',
    lyrics:
      'Em không quên những lời của thầy cô, đem cho em biết bao điều mới lạ. Ngàn lời ca…',
    options: [
      'Lòng kính trọng và không quên những lời dạy bảo bổ ích của thầy cô giáo',
      'Tiếng chuông gió leng keng theo làn gió mới',
      'Cảnh đàn chim sáo bay tìm trái thơm trong rừng',
      'Không khí chúc Tết và nhận lì xì đầu năm',
    ],
    correctIndex: 0,
    correctAnswer:
      'Lòng kính trọng và không quên những lời dạy bảo bổ ích của thầy cô giáo',
    explanation:
      'Bài hát "Nếu em là…" thuộc Chủ đề 3: Thầy cô với chúng em, bày tỏ tình cảm biết ơn sâu sắc của học sinh dành cho thầy cô.',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 3, Trang 25–26)',
    sgkPage: 'Trang 25–26',
    durationSeconds: 15,
    maxListens: null,
  },

  // =========================================================================
  // BÀI 4: TẾT LÀ TẾT (Nhạc và lời: Nhất Trung - Trang 30-31)
  // File: tet_la_tet__cut_10sec__7f867004.mp3 (10 giây)
  // =========================================================================
  {
    id: 'MEL-CD4-01',
    type: 'listen_song_title',
    themeId: 'chu-de-4',
    lessonId: 'cd4-hat',
    songTitle: 'Tết là Tết',
    author: 'Nhạc và lời: Nhất Trung',
    audioFile: '/assets/aistudio/tet_la_tet__cut_10sec__7f867004.mp3',
    audioFileName: 'tet_la_tet__cut_10sec__7f867004.mp3',
    imageSrc: '/assets/sgk/theme_4.jpg',
    imageAlt: 'Minh họa Chủ đề 4: Vui đón Tết trong SGK Âm nhạc 4',
    question: 'Em hãy lắng nghe giai điệu và chọn tên bài hát đúng.',
    lyrics:
      'Cho bầy trẻ thơ cùng khoe áo mới, cho những người lớn lì xì trẻ con. Tết tết mọi người hân hoan chúc nhau, chúc nhau một năm an lành yên vui.',
    options: [
      'Tết là Tết',
      'Chuông gió leng keng',
      'Chim sáo',
      'Nếu em là…',
    ],
    correctIndex: 0,
    correctAnswer: 'Tết là Tết',
    explanation:
      'Giai điệu rộn rã với câu hát "Cho bầy trẻ thơ cùng khoe áo mới..." thuộc bài hát "Tết là Tết" (Nhạc và lời: Nhất Trung).',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 4, Trang 30–31)',
    sgkPage: 'Trang 30–31',
    durationSeconds: 10,
    maxListens: null,
  },
  {
    id: 'MEL-CD4-02',
    type: 'listen_next_lyric',
    themeId: 'chu-de-4',
    lessonId: 'cd4-hat',
    songTitle: 'Tết là Tết',
    author: 'Nhạc và lời: Nhất Trung',
    audioFile: '/assets/aistudio/tet_la_tet__cut_10sec__7f867004.mp3',
    audioFileName: 'tet_la_tet__cut_10sec__7f867004.mp3',
    imageSrc: '/assets/sgk/theme_4.jpg',
    imageAlt: 'Minh họa Chủ đề 4: Vui đón Tết trong SGK Âm nhạc 4',
    question:
      'Em hãy nghe giai điệu và chọn câu hát tiếp theo đúng với lời bài hát trong SGK.',
    lyricPrompt: '“Cho bầy trẻ thơ cùng khoe áo mới, …”',
    lyrics:
      'Cho bầy trẻ thơ cùng khoe áo mới, cho những người lớn lì xì trẻ con. Tết tết mọi người hân hoan chúc nhau, chúc nhau một năm an lành yên vui.',
    options: [
      'cho những người lớn lì xì trẻ con.',
      'chuông gió là bài ca vui cho mọi nhà.',
      'đem cho em biết bao điều mới lạ.',
      'trong rừng cây xanh sáo đùa sáo bay.',
    ],
    correctIndex: 0,
    correctAnswer: 'cho những người lớn lì xì trẻ con.',
    explanation:
      'Câu hát tiếp theo trong bài "Tết là Tết" là: "cho những người lớn lì xì trẻ con."',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 4, Trang 30)',
    sgkPage: 'Trang 30',
    durationSeconds: 10,
    maxListens: null,
  },
  {
    id: 'MEL-CD4-03',
    type: 'listen_fill_blank',
    themeId: 'chu-de-4',
    lessonId: 'cd4-hat',
    songTitle: 'Tết là Tết',
    author: 'Nhạc và lời: Nhất Trung',
    audioFile: '/assets/aistudio/tet_la_tet__cut_10sec__7f867004.mp3',
    audioFileName: 'tet_la_tet__cut_10sec__7f867004.mp3',
    imageSrc: '/assets/sgk/theme_4.jpg',
    imageAlt: 'Minh họa Chủ đề 4: Vui đón Tết trong SGK Âm nhạc 4',
    question:
      'Em hãy nghe giai điệu và chọn cụm từ còn thiếu để hoàn thành câu hát:',
    lyricPrompt:
      '“Tết tết mọi người hân hoan chúc nhau, chúc nhau một năm [ … ].”',
    lyrics:
      'Cho bầy trẻ thơ cùng khoe áo mới, cho những người lớn lì xì trẻ con. Tết tết mọi người hân hoan chúc nhau, chúc nhau một năm an lành yên vui.',
    options: [
      'an lành yên vui',
      'vui tươi rộn ràng',
      'bình an hạnh phúc',
      'ngập tràn niềm vui',
    ],
    correctIndex: 0,
    correctAnswer: 'an lành yên vui',
    explanation:
      'Câu kết trong đoạn nhạc bài "Tết là Tết" là: "chúc nhau một năm an lành yên vui."',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 4, Trang 30)',
    sgkPage: 'Trang 30',
    durationSeconds: 10,
    maxListens: null,
  },
  {
    id: 'MEL-CD4-04',
    type: 'listen_content',
    themeId: 'chu-de-4',
    lessonId: 'cd4-hat',
    songTitle: 'Tết là Tết',
    author: 'Nhạc và lời: Nhất Trung',
    audioFile: '/assets/aistudio/tet_la_tet__cut_10sec__7f867004.mp3',
    audioFileName: 'tet_la_tet__cut_10sec__7f867004.mp3',
    imageSrc: '/assets/sgk/theme_4.jpg',
    imageAlt: 'Minh họa Chủ đề 4: Vui đón Tết trong SGK Âm nhạc 4',
    question: 'Đoạn nhạc vừa nghe gợi nhắc đến nội dung nào?',
    lyrics:
      'Cho bầy trẻ thơ cùng khoe áo mới, cho những người lớn lì xì trẻ con. Tết tết mọi người hân hoan chúc nhau, chúc nhau một năm an lành yên vui.',
    options: [
      'Niềm vui ngày Tết khi trẻ thơ khoe áo mới, nhận lì xì và mọi người chúc nhau an lành yên vui',
      'Đàn chim sáo rủ nhau bay tìm trái đom boong trong rừng cây',
      'Học sinh tri ân thầy cô giáo nhân ngày 20–11',
      'Chiếc chuông gió ngân nga làm quen khắp nơi gần xa',
    ],
    correctIndex: 0,
    correctAnswer:
      'Niềm vui ngày Tết khi trẻ thơ khoe áo mới, nhận lì xì và mọi người chúc nhau an lành yên vui',
    explanation:
      'Đoạn nhạc bài "Tết là Tết" khắc họa nét đẹp văn hóa ngày Tết cổ truyền: trẻ em khoe áo mới, nhận lì xì và trao nhau lời chúc an lành.',
    source: 'SGK Âm nhạc 4 – Kết nối tri thức với cuộc sống (Chủ đề 4, Trang 30–31)',
    sgkPage: 'Trang 30–31',
    durationSeconds: 10,
    maxListens: null,
  },
];

export const BASE_MELODY_QUESTIONS: MelodyQuestion[] =
  RAW_BASE_MELODY_QUESTIONS.map((mq) => ({
    ...mq,
    requiresAudio: true,
    backgroundMusic: false,
  }));
