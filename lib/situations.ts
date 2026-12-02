/**
 * Situations for 상황별 실전 대화. The coach plays the other side of the counter,
 * so every entry needs the scene in Korean for the learner, the scene in English
 * for the prompt, and the line the coach opens with.
 */

export interface Situation {
  id: string;
  /** Korean chip label */
  label: string;
  emoji: string;
  /** who the coach is playing, in Korean */
  role: string;
  /** the scene, in Korean, shown on screen */
  scene: string;
  /** the coach's first line, English */
  opening: string;
  /** the same scene for the coaching prompt, English */
  enScene: string;
  /** what to practise, in Korean */
  watch: string;
}

export const SITUATIONS: Situation[] = [
  {
    id: "cafe",
    label: "카페 주문",
    emoji: "☕",
    role: "바리스타",
    scene: "한산한 동네 카페. 사이즈와 온도, 우유 종류까지 말해야 주문이 끝나요.",
    opening: "Hi there! What can I get started for you today?",
    enScene: `You are the barista at a small neighbourhood café in Portland. The learner is a customer at the counter ordering a drink. Ask naturally for the size and whether it is hot or iced, offer oat or almond milk once, upsell a pastry once, then ask for a name, read the total, and take the card. Keep your lines short like a real barista working a line.`,
    watch: "사이즈와 온도, 우유 종류를 한 번에 말해 보세요. 'Could I get…'으로 시작하면 부드러워요.",
  },
  {
    id: "hotel",
    label: "호텔 체크인",
    emoji: "🏨",
    role: "프런트 직원",
    scene: "저녁 8시, 도착한 호텔 프런트. 예약 확인부터 조식 시간 안내까지 이어져요.",
    opening: "Good evening, welcome to the Harbor View Hotel. Checking in?",
    enScene: `You are the front-desk clerk at a mid-size city hotel at eight in the evening. The learner is a guest checking in. Ask for the reservation name, confirm the number of nights, ask for a card and ID, then mention breakfast hours and the Wi-Fi password and offer help with luggage. One small snag is fine — the room type differs from what they booked, or the card does not go through on the first try.`,
    watch: "이름 철자를 말하고, 요청은 'Would it be possible to…'로 정중하게 해 보세요.",
  },
  {
    id: "airport",
    label: "공항·기내",
    emoji: "✈️",
    role: "게이트 직원",
    scene: "탑승구 카운터. 좌석 변경을 부탁하고, 기내에서 옆자리 승객과 짧게 이야기해요.",
    opening: "Good afternoon — may I see your boarding pass, please?",
    enScene: `You are the gate agent at an international departure gate. The learner is a passenger with a question about their seat. Ask to see the boarding pass, then handle a seat-change request and check whether they have checked a bag. If they finish quickly, switch briefly to being the passenger in the next seat on board who says hello. Natural, brisk airport English.`,
    watch: "좌석·수하물 요청은 짧고 분명하게. 기내 대화에서는 한두 문장으로 가볍게 받아 치세요.",
  },
  {
    id: "restaurant",
    label: "레스토랑",
    emoji: "🍽️",
    role: "서버",
    scene: "예약 없이 들어간 저녁 식당. 자리 안내, 주문, 알레르기 확인까지 이어져요.",
    opening: "Hi, welcome in. Do you have a reservation with us tonight?",
    enScene: `You are the server at a busy but friendly bistro. The learner arrives without a reservation, or with one for two. Seat them, ask about drinks, answer one question about the menu (what a dish is, whether it is spicy), take the order, and check for allergies once. One realistic complication: the dish they want is sold out.`,
    watch: "메뉴 질문은 'What's in the…?'로, 요청은 'Could we get…'로. 원하지 않는 건 'I'll pass, thanks'로 가볍게.",
  },
  {
    id: "pharmacy",
    label: "병원·약국",
    emoji: "💊",
    role: "약사",
    scene: "약국 카운터. 증상을 설명하고, 처방전 없이 살 수 있는 약을 물어봐요.",
    opening: "Hi, how can I help you today?",
    enScene: `You are the pharmacist at a neighbourhood drugstore. The learner describes a symptom (a sore throat, a headache, a cough that will not quit). Ask how long it has lasted, whether they are taking anything else, and whether they want something for day or night. Offer two options with a short difference in plain language. Do not give real medical advice; keep it to ordinary over-the-counter conversation.`,
    watch: "증상은 'I've had a sore throat for three days'처럼 기간과 함께. 약 이름은 천천히 또박또박.",
  },
  {
    id: "shopping",
    label: "교환·환불",
    emoji: "🛍️",
    role: "매장 직원",
    scene: "옷 가게 계산대. 사이즈가 안 맞아 교환하러 왔는데 영수증이 없어요.",
    opening: "Hi! Did you find everything okay? What can I do for you?",
    enScene: `You are the sales assistant at a clothing store. The learner wants to exchange an item that does not fit but has lost the receipt. Ask what is wrong with it, check whether the tags are still on, explain the store policy briefly, and offer an exchange or store credit. Be helpful but not a pushover.`,
    watch: "이유와 원하는 것을 먼저 말하세요. 'I'd like to exchange this for…'가 가장 자연스러워요.",
  },
  {
    id: "small-talk",
    label: "가벼운 스몰토크",
    emoji: "🛗",
    role: "옆 사람",
    scene: "아침 엘리베이터, 그리고 커피 대기 줄. 처음 보는 사람과 30초씩 두 번.",
    opening: "Morning! Crazy weather we're having, huh?",
    enScene: `You are a friendly stranger in the elevator of an office building on a Monday morning, then the person behind them in a coffee line. Make ordinary small talk: weather, the week ahead, the long line, the neighbourhood. Two short exchanges, then a polite exit line. Never interview them — offer your own detail first.`,
    watch: "짧게 받아 치고 한 가지를 되돌려 주세요. 'How about you?' 하나면 대화가 이어져요.",
  },
];

export function getSituation(id?: string): Situation {
  return SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];
}

export function situationAt(index: number): Situation {
  const count = SITUATIONS.length;
  const safe = Number.isFinite(index) ? Math.trunc(index) : 0;
  return SITUATIONS[((safe % count) + count) % count];
}
