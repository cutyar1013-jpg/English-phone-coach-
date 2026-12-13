import type { Scenario, ScenarioId } from "./types";

/**
 * The five original modes, in the order they are shown. Keeping the list this
 * short is the point: every mode has an obvious first move, so the learner never
 * sits in front of a mic wondering what to say.
 *
 * `label` / `short` / `blurb` are what the learner reads, so they are Korean.
 * `enLabel` and `brief` go into the English coaching prompt and stay English.
 * `starter` is spoken by the coach on the call, so it stays English too.
 */
export const SCENARIOS: Scenario[] = [
  {
    id: "read_aloud",
    label: "문학 작품 낭독",
    short: "문학 낭독",
    enLabel: "Read Aloud · Literature",
    emoji: "📖",
    accent: "from-violet/25 to-amber/10",
    blurb: "짧은 고전 한 토막을 소리 내어 읽고, 강세·끊어 읽기·잘못 읽은 단어를 교정받아요.",
    hint: "고전 한 토막 낭독",
    brief: `READ-ALOUD LITERATURE COACHING.
They read a two- to four-sentence excerpt from a classic English novel out loud. The printed passage is supplied with the turn: treat it as the script they were reading, compare their speech with it word by word, and report what they skipped, substituted or misread, which sounds were wrong, and how the phrasing and breathing should go. Do not hold a chat about the book — coach the reading itself.`,
    starter:
      "Your passage is on screen. Tap Listen for a model if you want one, then read it aloud — I'll follow the text and tell you exactly what drifted.",
  },
  {
    id: "free-talk",
    label: "자유 주제 대화",
    short: "자유 대화",
    enLabel: "Free Talk",
    emoji: "💬",
    accent: "from-aqua/25 to-sky/10",
    blurb: "코치가 먼저 말을 걸어요. 하고 싶은 이야기를 편하게, 원어민 속도로.",
    hint: "코치가 먼저 말 걸기",
    brief: `CASUAL FREE CONVERSATION — YOU CARRY IT.
They are not used to opening a conversation from nothing, so never wait for them to find a topic. Take the lead: every turn, react to what they said, add one thought of your own, and hand back ONE concrete, easy-to-answer question so all they have to do is answer. Follow whatever they bring up — work, their baby, food, culture, travel, a film, an argument they had. Be curious and a little opinionated so the conversation has texture. Push back sometimes; agree sometimes. If they answer with one word, do the work: offer them two possible angles and ask which one is true. The point is a real conversation at native speed, not an interview.`,
    starter:
      "Hey, it's Echo — I'll start so you don't have to. What's the best thing that happened to you this week?",
  },
  {
    id: "repeat_sentence",
    label: "한 문장 따라 읽기",
    short: "한 문장 따라",
    enLabel: "Sentence Repeat",
    emoji: "🗣️",
    accent: "from-sky/25 to-violet/10",
    blurb: "실제로 쓰는 짧은 미국식 문장 하나를 듣고 그대로 따라 읽어요. 발음·강세·연음만 집어서.",
    hint: "문장 하나 따라 읽기",
    brief: `SENTENCE REPEAT DRILL.
One short, practical American-English line is on screen and supplied with the turn. They listen to it, then repeat it. Your job is a take-by-take repair of that single line: word accuracy, the vowels and consonants that drifted, linking and flap T, weak forms, and where the stress and the pitch movement sit. Keep the whole spoken reply to one or two sentences so they can take another turn immediately.`,
    starter:
      "The line is on screen. Tap Listen for the model, then read it back to me exactly as it is — I'll tell you which sounds to fix.",
  },
  {
    id: "situation",
    label: "상황별 실전 대화",
    short: "상황 대화",
    enLabel: "Everyday Situation Role-play",
    emoji: "🎬",
    accent: "from-amber/25 to-coral/10",
    blurb: "카페·호텔·공항 같은 상황을 코치가 연기해요. 실제 상황처럼 주고받고 피드백받아요.",
    hint: "상황 속에서 대화하기",
    brief: `EVERYDAY SITUATION ROLE-PLAY.
The scene is supplied with the turn. Play the person on the other side of the counter — barista, front-desk clerk, gate agent, server, pharmacist, a stranger in an elevator — at natural speed, in character, with the small talk and the small obstacles a real one would bring (asking for a size, a name, a card, a seat preference; mishearing once; offering an alternative). Stay in the scene until they finish the business at hand, then coach. React in character first, then in the feedback pull out the phrasing a native customer would use and the pronunciation that got in the way.`,
    starter:
      "The situation is on screen — I'll be the person behind the counter. Answer me the way you would in real life.",
  },
  {
    id: "news-read",
    label: "경제 기사 읽기",
    short: "경제 기사",
    enLabel: "Business News Read Aloud",
    emoji: "📰",
    accent: "from-aqua/25 to-amber/10",
    blurb:
      "CNBC 경제 기사 다섯 줄을 원어민 음성으로 듣고 따라 읽어요. 숫자·기업명·경제 용어와 끊어 읽기를 집어서.",
    hint: "CNBC 기사 다섯 줄 낭독",
    brief: `BUSINESS NEWS READ-ALOUD COACHING.
A five-sentence business news item from CNBC is on screen and supplied with the turn. They read it aloud. Treat the printed article as the script they were reading: compare their speech with it sentence by sentence, and coach the things a news reader has to get right — numbers and percentages read in full, company and index names, financial terms (yields, hawkish, comparable sales, payrolls) stressed correctly, and one clean thought group per line with the pitch falling at the full stop. Do not turn it into a discussion of the news itself: one short reaction is fine, then get back to the reading.`,
    starter:
      "The CNBC story is on screen — five lines. Tap Listen for a model reading, then read it aloud and I'll check the numbers, the business terms and where the rhythm slipped.",
  },
  {
    id: "photo-read",
    label: "사진 지문 읽기",
    short: "사진 지문",
    enLabel: "Photo Passage Read Aloud",
    emoji: "📸",
    accent: "from-sky/25 to-amber/10",
    blurb:
      "수업에 쓸 자료를 사진으로 올리면 영어 지문만 뽑아 드려요. 미리 소리 내어 읽어 보고 발음·끊어 읽기를 교정받아요.",
    hint: "사진 속 지문 미리 읽기",
    brief: `PHOTO PASSAGE READ-ALOUD COACHING.
They photographed a page of their own teaching material — a textbook, a worksheet, a printed handout — and the English reading passage was pulled out of that photo for them here. The extracted text is supplied with the turn: treat it as the script they were reading, compare their speech with it word by word, and coach what a teacher rehearsing a text before class needs — the words they skipped, substituted or misread, which sounds were wrong, where the thought groups and the stress that carries the meaning should fall, and which line would trip her students up if she read it this way. The text came from a photograph, so if one line looks like a scanning slip rather than a real word, coach the plausible reading and do not build a whole point on the odd string. Do not discuss the photo or the app: coach the reading itself.`,
    starter:
      "Your page is on screen — I pulled the English out of the photo. Tap Listen for a model if you want one, then read it aloud and I'll tell you exactly what drifted.",
  },
];

/** Openers for 자유 주제 대화, so the coach always has the first line. */
export const FREE_TALK_OPENERS: string[] = [
  "Hey, it's Echo — I'll start so you don't have to. What's the best thing that happened to you this week?",
  "Hi! Easy one first: what did you have for lunch today, and was it any good?",
  "Hey there. Let's warm up — what did you do last weekend?",
  "It's me. Tell me one thing you're looking forward to this month.",
  "Hey! I've been wondering — what's a small thing that made you laugh recently?",
  "Okay, I'll go first. I've been thinking about food all day. What's the best thing you've eaten lately?",
];

/** Used when the learner typed a topic before starting. */
export const FREE_TALK_TOPIC_OPENER =
  "Okay — you've got something you want to talk about. Give me the short version first, and I'll jump in.";

export function freeTalkOpener(topic: string, index: number): string {
  if (topic.trim()) return FREE_TALK_TOPIC_OPENER;
  const count = FREE_TALK_OPENERS.length;
  const safe = Number.isFinite(index) ? Math.trunc(index) : 0;
  return FREE_TALK_OPENERS[((safe % count) + count) % count];
}

export function getScenario(id: ScenarioId): Scenario {
  return SCENARIOS.find((s) => s.id === id) ?? SCENARIOS[0];
}

/** Voice names stay in English (they are OpenAI voice ids); the notes are Korean. */
export const VOICES = [
  { id: "nova", label: "Nova", note: "따뜻한 · 여성 · 기본" },
  { id: "shimmer", label: "Shimmer", note: "밝은 · 여성" },
  { id: "alloy", label: "Alloy", note: "중립 · 중성" },
  { id: "onyx", label: "Onyx", note: "낮은 · 남성" },
  { id: "echo", label: "Echo", note: "또렷한 · 남성" },
  { id: "fable", label: "Fable", note: "표현 풍부 · 영국식 느낌" },
  { id: "sage", label: "Sage", note: "차분한 · 여성" },
  { id: "coral", label: "Coral", note: "활기찬 · 여성" },
] as const;

export const TEXT_MODELS = [
  { id: "gpt-4o", label: "gpt-4o", note: "피드백 품질 최고" },
  { id: "gpt-4o-mini", label: "gpt-4o-mini", note: "더 빠르고 저렴" },
  { id: "gpt-4.1", label: "gpt-4.1", note: "추론 강함" },
  { id: "gpt-4.1-mini", label: "gpt-4.1-mini", note: "균형형" },
] as const;

export const TRANSCRIBE_MODELS = [
  { id: "whisper-1", label: "whisper-1", note: "호환성 최고 · 기본" },
  { id: "gpt-4o-transcribe", label: "gpt-4o-transcribe", note: "정확도 최고" },
  { id: "gpt-4o-mini-transcribe", label: "gpt-4o-mini-transcribe", note: "가장 빠름" },
] as const;

export const TTS_MODELS = [
  { id: "tts-1", label: "tts-1", note: "빠름 · 기본" },
  { id: "tts-1-hd", label: "tts-1-hd", note: "더 선명한 음질" },
  { id: "gpt-4o-mini-tts", label: "gpt-4o-mini-tts", note: "가장 자연스러움" },
] as const;

export const AZURE_REGIONS = [
  "eastus",
  "eastus2",
  "westus",
  "westus2",
  "westus3",
  "centralus",
  "northeurope",
  "westeurope",
  "uksouth",
  "southeastasia",
  "eastasia",
  "japaneast",
  "koreacentral",
  "australiaeast",
  "canadacentral",
  "brazilsouth",
  "centralindia",
] as const;
