/**
 * One-line drill material for 한 문장 따라 읽기.
 *
 * Each line is something a native speaker actually says in the US, short enough
 * to repeat in one breath (8–14 words), and carries one or two features worth
 * hearing: a flap T, a linking consonant, a weak form, a dropped final -t.
 * `ko` is a plain Korean gloss, `tip` says what to listen for.
 */

export interface SentenceDrill {
  id: string;
  text: string;
  ko: string;
  tip: string;
}

export const SENTENCE_DRILLS: SentenceDrill[] = [
  {
    id: "coffee-order",
    text: "Could I get a large iced americano, please?",
    ko: "큰 아이스 아메리카노 하나 주시겠어요?",
    tip: "'Could I get'은 한 덩어리로 붙여 읽어요. 'get a'의 t는 거의 사라지고, please는 끝을 올리지 말고 가볍게 내려놓으세요.",
  },
  {
    id: "smaller-size",
    text: "Do you have this in a smaller size?",
    ko: "이거 더 작은 사이즈 있나요?",
    tip: "'have this in a'가 연음으로 이어져요. 핵심은 smaller — 첫 음절에 강세, -er는 슈와로 흘려요.",
  },
  {
    id: "running-late",
    text: "I'm running a little late — I'll be there in ten minutes.",
    ko: "조금 늦어요. 10분 뒤에 도착할게요.",
    tip: "'running a' → 'runnin-a'처럼 ng가 약해져요. ten minutes의 ten은 강하게, minutes는 가볍게.",
  },
  {
    id: "come-again",
    text: "Sorry, I didn't catch that. Could you say it again?",
    ko: "죄송해요, 못 알아들었어요. 다시 한 번 말해 주시겠어요?",
    tip: "'didn't'의 t는 거의 들리지 않아요. 'catch that'은 ch와 th가 붙어 '캐치댓'처럼 넘어가요.",
  },
  {
    id: "what-time",
    text: "That sounds great. What time works for you?",
    ko: "좋아요. 몇 시가 괜찮으세요?",
    tip: "문장 끝 works for you는 올라갔다가 내려와요. 'for you'는 'f'r you'로 약하게.",
  },
  {
    id: "think-about-it",
    text: "I'm not really sure yet. Let me think about it.",
    ko: "아직 잘 모르겠어요. 좀 생각해 볼게요.",
    tip: "'Let me'는 'lemme'처럼 붙어요. think about it의 t 세 개가 모두 약해지는 게 자연스러워요.",
  },
  {
    id: "open-window",
    text: "Would you mind if I opened the window?",
    ko: "창문 좀 열어도 괜찮을까요?",
    tip: "'Would you'는 '우쥬'에 가까워요. opened the의 -ed는 d 하나로, the는 짧게.",
  },
  {
    id: "meaning-to-try",
    text: "I've been meaning to try that place.",
    ko: "그 집 한번 가 보려고 했어요.",
    tip: "'I've been'이 한 덩어리, meaning to는 'meanin-a'로 이어져요. try에 강세.",
  },
  {
    id: "no-big-deal",
    text: "It's not a big deal — don't worry about it.",
    ko: "별일 아니에요. 신경 쓰지 마세요.",
    tip: "big deal은 두 단어 모두 강하게. worry about it은 'worry about-it'으로 붙여요.",
  },
  {
    id: "walk-me-through",
    text: "Can you walk me through how this works?",
    ko: "이게 어떻게 되는 건지 차근차근 설명해 주실래요?",
    tip: "walk me는 k와 m이 붙어요. how this works의 this는 거의 'this'가 아니라 'th's'로 짧아져요.",
  },
  {
    id: "prescription",
    text: "I'm here to pick up a prescription for my mother.",
    ko: "어머니 처방약을 받으러 왔어요.",
    tip: "pick up a는 'pick-up-a'로 이어지고, prescription은 두 번째 음절에 강세예요.",
  },
  {
    id: "nearest-station",
    text: "Excuse me, where's the nearest subway station?",
    ko: "실례지만, 가장 가까운 지하철역이 어디예요?",
    tip: "'where's the'는 'werz-thuh'로 약하게. nearest의 t는 거의 사라져요.",
  },
  {
    id: "split-bill",
    text: "Let's split the bill — I'll get the tip.",
    ko: "나눠서 계산해요. 팁은 제가 낼게요.",
    tip: "split the의 t는 약하게, tip은 강하게. I'll은 '아을'이 아니라 '알'에 가까워요.",
  },
  {
    id: "stay-in",
    text: "I'd rather stay in tonight, if that's okay with you.",
    ko: "괜찮으시다면 오늘은 그냥 집에 있고 싶어요.",
    tip: "'I'd rather'는 '아이더래더'. than이 아니라 rather에 강세가 와요.",
  },
  {
    id: "covering",
    text: "He's swamped this week, so I'm covering for him.",
    ko: "그 사람이 이번 주에 일이 산더미라서 제가 대신 맡고 있어요.",
    tip: "swamped의 -ed는 t로. covering for him은 'covering-fer-im'으로 약하게 붙여요.",
  },
  {
    id: "on-the-fence",
    text: "Honestly, I'm on the fence about it.",
    ko: "솔직히 아직 결정을 못 했어요.",
    tip: "on the fence가 한 덩어리예요. honestly 뒤에 짧게 쉬고 fence에 강세.",
  },
  {
    id: "slower",
    text: "Could you speak a little slower, please?",
    ko: "조금만 천천히 말씀해 주시겠어요?",
    tip: "'speak a'는 k로 이어져요. little의 t는 flap T — '리를'처럼 부드럽게.",
  },
  {
    id: "same-thing",
    text: "I'll have the same thing she's having.",
    ko: "저도 저분이 드시는 것과 같은 걸로 주세요.",
    tip: "'I'll have'는 '알해브'. same thing의 m과 th가 붙어 '쎄임띵'처럼 들려요.",
  },
];

export function sentenceAt(index: number): SentenceDrill {
  const count = SENTENCE_DRILLS.length;
  const safe = Number.isFinite(index) ? Math.trunc(index) : 0;
  return SENTENCE_DRILLS[((safe % count) + count) % count];
}
