export type McVoiceState =
  | 'welcome'
  | 'intro_game'
  | 'rules_guide'
  | 'curiosity'
  | 'focus_question'
  | 'listen_music'
  | 'praise_correct'
  | 'encourage_wrong'
  | 'high_score'
  | 'finish_game'
  | 'gentle_reminder';

export type McGesture =
  | 'welcome'
  | 'guide'
  | 'praise'
  | 'encourage'
  | 'celebrate'
  | 'listen'
  | 'focus';

/**
 * Single locked Vietnamese female teacher voice persona used across the ENTIRE application.
 * Never switch speakers or voices between screens or question states.
 */
export const LOCKED_EDGE_VOICE_NAME = 'vi-VN-HoaiMyNeural' as const;
export const LOCKED_MC_VOICE_NAME = 'Zephyr' as const;

export const MC_BASE_PERSONA_STYLE =
  'Single consistent 28-year-old Vietnamese female elementary school music teacher speaking directly to 4th grade students (age 9-10). Warm, gentle, affectionate, clear standard Vietnamese pronunciation, soft smile in her voice, natural conversational rhythm with meaningful pauses, sincere and caring, never robotic, never overly theatrical or childish.';

export interface McVoiceProfile {
  state: McVoiceState;
  label: string;
  gesture: McGesture;
  /** Emotional nuance layered onto the single locked female teacher persona */
  ttsStyle: string;
  /** Locked single voice persona across all 11 states */
  voiceName: typeof LOCKED_MC_VOICE_NAME;
  /** Subtle per-state prosody within the SAME locked female neural voice */
  edgeRate: string;
  edgePitch: string;
  /** Narrow, natural prosody range for browser fallback so the voice identity never shifts */
  fallbackRate: number;
  fallbackPitch: number;
  /** Natural conversational teacher lines without repetitive synthetic vocal bursts */
  lines: string[];
}

export const MC_VOICE_PROFILES: Record<McVoiceState, McVoiceProfile> = {
  welcome: {
    state: 'welcome',
    label: 'Chào đón học sinh',
    gesture: 'welcome',
    voiceName: LOCKED_MC_VOICE_NAME,
    ttsStyle: `${MC_BASE_PERSONA_STYLE} Emotional nuance: warm, welcoming, with a gentle natural smile as if greeting her class.`,
    edgeRate: '-4%',
    edgePitch: '+2Hz',
    fallbackRate: 0.94,
    fallbackPitch: 1.05,
    lines: [
      'Xin chào các bạn nhỏ! Cô rất vui được gặp các em hôm nay.',
      'Xin chào các bạn nhỏ! Cô và các em cùng bắt đầu buổi ôn tập âm nhạc thật vui nhé.',
    ],
  },
  intro_game: {
    state: 'intro_game',
    label: 'Giới thiệu trò chơi',
    gesture: 'guide',
    voiceName: LOCKED_MC_VOICE_NAME,
    ttsStyle: `${MC_BASE_PERSONA_STYLE} Emotional nuance: gently cheerful and inviting, slight excitement without shouting.`,
    edgeRate: '-1%',
    edgePitch: '+4Hz',
    fallbackRate: 0.95,
    fallbackPitch: 1.06,
    lines: [
      'Chào mừng các em đến với sân chơi Em vui ôn tập Âm nhạc 4 – Học kì I thật thú vị nhé!',
      'Chúng ta cùng bước vào sân chơi âm nhạc thật thú vị hôm nay nào!',
    ],
  },
  rules_guide: {
    state: 'rules_guide',
    label: 'Hướng dẫn luật chơi',
    gesture: 'guide',
    voiceName: LOCKED_MC_VOICE_NAME,
    ttsStyle: `${MC_BASE_PERSONA_STYLE} Emotional nuance: calm, clear, unhurried and reassuring while explaining instructions step by step.`,
    edgeRate: '-7%',
    edgePitch: '+1Hz',
    fallbackRate: 0.91,
    fallbackPitch: 1.03,
    lines: [
      'Ở mỗi câu hỏi, các em hãy đọc thật kĩ... rồi chọn một đáp án mà mình cho là đúng nhé!',
    ],
  },
  curiosity: {
    state: 'curiosity',
    label: 'Khơi gợi & chuyển tiếp câu hỏi',
    gesture: 'focus',
    voiceName: LOCKED_MC_VOICE_NAME,
    ttsStyle: `${MC_BASE_PERSONA_STYLE} Emotional nuance: gently curious and encouraging, soft rising inflection inviting students to explore.`,
    edgeRate: '-3%',
    edgePitch: '+3Hz',
    fallbackRate: 0.94,
    fallbackPitch: 1.05,
    lines: [
      'Cùng xem thử thách tiếp theo... có điều gì thú vị đang chờ các em nhé.',
      'Nào, mình cùng khám phá câu hỏi âm nhạc tiếp theo nha các em.',
    ],
  },
  focus_question: {
    state: 'focus_question',
    label: 'Đọc câu hỏi & hướng dẫn chọn đáp án',
    gesture: 'focus',
    voiceName: LOCKED_MC_VOICE_NAME,
    ttsStyle: `${MC_BASE_PERSONA_STYLE} Emotional nuance: clear, steady, moderately paced, helping students read carefully and focus calmly.`,
    edgeRate: '-6%',
    edgePitch: '+1Hz',
    fallbackRate: 0.92,
    fallbackPitch: 1.03,
    lines: [
      'Các em hãy đọc thật kĩ câu hỏi... rồi chọn đáp án mà mình cho là đúng nhé!',
      'Mình cùng quan sát thật chậm, suy nghĩ cẩn thận và chọn đáp án đúng nha các em.',
    ],
  },
  listen_music: {
    state: 'listen_music',
    label: 'Hướng dẫn nghe giai điệu',
    gesture: 'listen',
    voiceName: LOCKED_MC_VOICE_NAME,
    ttsStyle: `${MC_BASE_PERSONA_STYLE} Emotional nuance: soft, attentive, gentle hush inviting students to listen closely to the melody.`,
    edgeRate: '-7%',
    edgePitch: '+1Hz',
    fallbackRate: 0.91,
    fallbackPitch: 1.04,
    lines: [
      'Bây giờ, các em hãy bấm nút phát nhạc và lắng nghe giai điệu thật chăm chú nhé.',
      'Các em hãy lắng nghe thật tinh tế giai điệu này... rồi chọn đáp án đúng nha.',
    ],
  },
  praise_correct: {
    state: 'praise_correct',
    label: 'Khen ngợi khi trả lời đúng',
    gesture: 'praise',
    voiceName: LOCKED_MC_VOICE_NAME,
    ttsStyle: `${MC_BASE_PERSONA_STYLE} Emotional nuance: genuinely pleased, gentle warmth, sincere pride and a warm smile in her voice.`,
    edgeRate: '+1%',
    edgePitch: '+5Hz',
    fallbackRate: 0.95,
    fallbackPitch: 1.07,
    lines: [
      'Đúng rồi em ơi! Cô rất vui vì em đã trả lời chính xác.',
      'Chính xác rồi! Em thật tuyệt vời, cô khen em nghe và nhớ bài rất tốt.',
      'Tuyệt vời lắm em nhé! Câu trả lời hoàn toàn chính xác rồi.',
      'Giỏi lắm em ơi! Tai nghe âm nhạc của em thật tinh tế.',
    ],
  },
  encourage_wrong: {
    state: 'encourage_wrong',
    label: 'Động viên khi trả lời sai',
    gesture: 'encourage',
    voiceName: LOCKED_MC_VOICE_NAME,
    ttsStyle: `${MC_BASE_PERSONA_STYLE} Emotional nuance: extra gentle, comforting, patient and encouraging, zero disappointment or scolding.`,
    edgeRate: '-6%',
    edgePitch: 'default',
    fallbackRate: 0.91,
    fallbackPitch: 1.03,
    lines: [
      'Chưa đúng rồi em nhé... Không sao đâu, chúng ta cùng cố gắng ở câu tiếp theo nào!',
      'Chưa chính xác rồi em ơi... Mình cùng xem lại gợi ý để nhớ kĩ hơn nhé.',
      'Không sao đâu em nhé, cô tin câu sau em sẽ làm tốt hơn đấy!',
    ],
  },
  high_score: {
    state: 'high_score',
    label: 'Chúc mừng đạt điểm cao',
    gesture: 'celebrate',
    voiceName: LOCKED_MC_VOICE_NAME,
    ttsStyle: `${MC_BASE_PERSONA_STYLE} Emotional nuance: warmly proud, bright gentle smile, heartfelt praise for a great result.`,
    edgeRate: '-2%',
    edgePitch: '+4Hz',
    fallbackRate: 0.94,
    fallbackPitch: 1.07,
    lines: [
      'Xuất sắc lắm em ơi! Cô rất tự hào về sự chăm chỉ và đôi tai âm nhạc của em hôm nay.',
    ],
  },
  finish_game: {
    state: 'finish_game',
    label: 'Thông báo điểm & kết thúc trò chơi',
    gesture: 'celebrate',
    voiceName: LOCKED_MC_VOICE_NAME,
    ttsStyle: `${MC_BASE_PERSONA_STYLE} Emotional nuance: warm, grateful, proud and affectionate closing message.`,
    edgeRate: '-4%',
    edgePitch: '+3Hz',
    fallbackRate: 0.93,
    fallbackPitch: 1.05,
    lines: [
      'Cô cảm ơn các em đã cùng tham gia sân chơi âm nhạc hôm nay!',
      'Chúc mừng các em đã hoàn thành trọn vẹn lượt chơi hôm nay! Cô rất vui khi được đồng hành cùng các em.',
    ],
  },
  gentle_reminder: {
    state: 'gentle_reminder',
    label: 'Nhắc nhở nhẹ nhàng',
    gesture: 'encourage',
    voiceName: LOCKED_MC_VOICE_NAME,
    ttsStyle: `${MC_BASE_PERSONA_STYLE} Emotional nuance: soft, patient, unhurried and reassuring.`,
    edgeRate: '-7%',
    edgePitch: '+1Hz',
    fallbackRate: 0.91,
    fallbackPitch: 1.03,
    lines: [
      'Em cứ bình tĩnh suy nghĩ nhé... Khi sẵn sàng thì chọn đáp án mình tin nhất nha.',
      'Nếu cần, em có thể đọc lại câu hỏi hoặc bấm nghe lại giai điệu một lần nữa nhé.',
    ],
  },
};

export function cleanMarkupForDisplay(rawText: string): string {
  return rawText
    .replace(/<laugh>/g, '')
    .replace(/<breath>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Normalizes written Vietnamese music notation/abbreviations into natural spoken Vietnamese
 * so the female teacher voice pronounces every phrase smoothly without changing visual copy.
 */
export function normalizeVietnameseForSpeech(rawText: string): string {
  return rawText
    .replace(/<laugh>/g, '')
    .replace(/<breath>/g, ', ')
    .replace(/_{2,}/g, ' chỗ trống ')
    .replace(/[…]+/g, ', ')
    .replace(/\.\.\.\s*/g, ', ')
    .replace(/Học kì II\b/gi, 'Học kì Hai')
    .replace(/Học kì I\b/gi, 'Học kì Một')
    .replace(/Học kỳ I\b/gi, 'Học kì Một')
    .replace(/\bHK\s*I\b/gi, 'Học kì Một')
    .replace(/\bSGK\b/g, 'sách giáo khoa')
    .replace(/\b0,5\b/g, 'không phẩy năm')
    .replace(/(\d+),5\b/g, '$1 phẩy năm')
    .replace(/\s*[–—]\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function cleanMarkupForBrowserFallback(rawText: string): string {
  return normalizeVietnameseForSpeech(rawText);
}

