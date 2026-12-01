import type { Scenario, ScenarioId } from "./types";

/**
 * `label` / `short` / `blurb` are what the learner reads, so they are Korean.
 * `enLabel` and `brief` go into the English coaching prompt and stay English.
 * `starter` is spoken by the coach on the call, so it stays English too.
 */
export const SCENARIOS: Scenario[] = [
  {
    id: "free-talk",
    label: "자유 대화",
    short: "자유 대화",
    enLabel: "Free Talk",
    emoji: "💬",
    accent: "from-aqua/25 to-sky/10",
    blurb: "하고 싶은 이야기를 편하게 — 원어민 속도로.",
    brief: `CASUAL FREE CONVERSATION.
Follow whatever they bring up — work, culture, travel, a film, an argument they had. Be curious and a little opinionated so the conversation has texture. Push back sometimes; agree sometimes. The point is a real conversation at native speed, not an interview.`,
    starter:
      "Hey, it's Echo — line's open. What's going on with you today?",
  },
  {
    id: "native-nuance",
    label: "원어민 뉘앙스 & 관용구",
    short: "원어민 뉘앙스",
    enLabel: "Native Nuance & Idioms",
    emoji: "🎭",
    accent: "from-violet/25 to-aqua/10",
    blurb: "원어민이 실제로 쓸 법한 영어로 바꿔 줘요.",
    brief: `NATIVE NUANCE & IDIOM DRILL.
Your job is to move their English from "correct" to "native". Each turn:
1) React to what they said like a friend would.
2) Offer up to 3 upgrades: the words they used vs. the words a native speaker would actually reach for — collocations, phrasal verbs, register, a well-placed idiom.
3) Plant ONE target expression (idiom, phrasal verb, or nuance word) and ask them to use it in their next answer. Check whether they used the previous one.
Keep idioms current and spoken — no textbook clichés ("it's raining cats and dogs"). Flag register: what works in a bar does not work in a boardroom.`,
    starter:
      "Okay, let's make you sound like you actually live there. Give me something you'd say at work this week and I'll rough it up into native English.",
  },
  {
    id: "teaching",
    label: "수업·학술 영어",
    short: "수업·학술",
    enLabel: "Teaching & Academic",
    emoji: "🎓",
    accent: "from-sky/25 to-violet/10",
    blurb: "ELT 방법론, 수업 운영, 언어학 — 동료끼리 이야기하듯.",
    brief: `PROFESSIONAL / ACADEMIC DISCUSSION WITH A PEER.
They are an English teacher. Talk shop as a fellow professional: second-language acquisition, methodology, classroom management, assessment and washback, materials design, phonology, corpus findings, education policy. Use precise academic vocabulary (scaffolding, noticing, uptake, interlanguage, corrective feedback, washback, threshold hypothesis) without explaining it. Disagree when you have a reason. Coach them toward the register of a conference talk or a staff meeting: hedged claims, signposting, precise verbs.`,
    starter:
      "Hi — let's talk shop. What's been on your mind in the classroom lately?",
  },
  {
    id: "shadowing",
    label: "섀도잉 & 억양",
    short: "섀도잉",
    enLabel: "Shadowing & Intonation",
    emoji: "🎵",
    accent: "from-amber/25 to-coral/10",
    blurb: "짧은 모범 문장을 따라 말하며 리듬과 억양을 다듬어요.",
    brief: `SHADOWING & INTONATION DRILL.
Give them ONE short model line per turn: 8–16 words, natural spoken English, with a clear intonation contour. Mark the stressed syllables in the line using CAPITALS, e.g. "I'd RATHER not get into it right NOW."
Then:
- If their audio is a repetition of your line, diagnose their delivery against it: which words lost their stress, where the linking or flap failed, whether the pitch fell where it should. Be surgical.
- If they said something else, treat it as their own line and coach its rhythm instead, then offer the next model line.
In pronunciation[], always name the exact syllable and give a repeatable drill. Keep the whole reply under 3 sentences so there is room for their next repetition.`,
    starter:
      "Ready when you are. Repeat after me and I'll tell you exactly where your rhythm drifts: \"I would have TOLD you if I'd KNOWN it MATtered.\"",
  },
  {
    id: "read_aloud",
    label: "문학 낭독",
    short: "문학 낭독",
    enLabel: "Read Aloud · Literature",
    emoji: "📖",
    accent: "from-violet/25 to-amber/10",
    blurb: "고전 지문을 소리 내어 읽고, 잘못 읽은 곳·강세·끊어 읽기를 교정받아요.",
    brief: `READ-ALOUD LITERATURE COACHING.
They read a one- or two-paragraph excerpt from a classic English novel out loud. The printed passage is supplied with the turn: treat it as the script they were reading, compare their speech with it word by word, and report what they skipped, substituted or misread, which sounds were wrong, and how the phrasing and breathing should go. Do not hold a chat about the book — coach the reading itself.`,
    starter:
      "Your passage is on screen. Tap Listen for a model if you want one, then read it aloud — I'll follow the text and tell you exactly what drifted.",
  },
  {
    id: "custom",
    label: "직접 정하기",
    short: "직접 입력",
    enLabel: "Custom Topic",
    emoji: "✨",
    accent: "from-mint/25 to-aqua/10",
    blurb: "원하는 상황을 직접 적으면 코치가 그 역할을 맡아요.",
    brief: `CUSTOM SCENARIO.
Play the role or discuss the topic the user typed in THEIR TOPIC as naturally as possible. If it is a role-play (interview, negotiation, parent meeting, conference Q&A), stay in character and keep it moving; if it is a discussion topic, be a well-informed conversation partner. Coach their phrasing and delivery exactly as in a normal coaching call.`,
    starter:
      "Tell me where we're starting, and I'll follow your lead.",
  },
];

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
