/**
 * The six practice modes, in the order they appear on screen.
 * Ids are stable: `read_aloud` and `free-talk` are kept from earlier versions
 * so the scenarioId already saved in localStorage keeps pointing at the right mode.
 */
export type ScenarioId =
  | "read_aloud"
  | "free-talk"
  | "repeat_sentence"
  | "situation"
  | "news-read"
  | "photo-read";

export interface Scenario {
  id: ScenarioId;
  /** what the learner reads on screen */
  label: string;
  short: string;
  /** the English name used inside the coaching prompt */
  enLabel: string;
  emoji: string;
  blurb: string;
  /** one short line for the mode grid on the start screen */
  hint: string;
  brief: string;
  starter: string;
  accent: string;
}

export interface PhraseUpgrade {
  original: string;
  better: string;
  note?: string;
}

export interface PronunciationTip {
  focus: string;
  ipa?: string;
  issue: string;
  drill?: string;
}

export interface VocabNote {
  term: string;
  meaning: string;
  example?: string;
}

/**
 * "passage" = literature read aloud, "sentence" = one line repeated back,
 * "article" = the five-line CNBC piece in 경제 기사 읽기,
 * "photo" = the passage pulled out of her own class material in 사진 지문 읽기.
 */
export type ReferenceKind = "passage" | "sentence" | "article" | "photo";

/** A word the reader got wrong against the printed passage or model line. */
export interface Miscue {
  /** what they actually said — empty when they skipped the word */
  read: string;
  /** the word(s) in the passage */
  expected: string;
  /** skipped | substituted | added | repeated */
  kind?: string;
}

export interface CoachFeedback {
  headline?: string;
  natural: PhraseUpgrade[];
  pronunciation: PronunciationTip[];
  intonation: string[];
  vocabulary: VocabNote[];
  /** only filled in Read Aloud mode */
  miscues: Miscue[];
}

export interface PhonemeScore {
  phoneme: string;
  score: number;
}

export interface WordScore {
  word: string;
  score: number;
  errorType?: string;
  phonemes: PhonemeScore[];
}

export interface PronunciationAssessment {
  accuracy: number;
  fluency: number;
  completeness: number;
  prosody: number;
  pronunciation: number;
  words: WordScore[];
  recognizedText?: string;
}

export type TurnRole = "coach" | "user";

export interface Turn {
  id: string;
  role: TurnRole;
  text: string;
  at: number;
  durationSec?: number;
  /** OpenAI coaching feedback (per user turn) */
  feedback?: CoachFeedback;
  /** Azure pronunciation assessment (per user turn, optional) */
  assessment?: PronunciationAssessment | null;
  /** which mode this turn was spoken in — used by the feedback collection */
  modeId?: ScenarioId;
  /** the literature passage, model sentence or news article this turn was read from */
  referenceText?: string;
  referenceTitle?: string;
  referenceKind?: ReferenceKind;
  /** ephemeral object URL for coach speech — never persisted */
  audioUrl?: string;
  /** true when the browser blocked autoplay and the user must tap */
  playBlocked?: boolean;
}

export interface CoachPayload {
  scenarioId: ScenarioId;
  topic: string;
  history: { role: "user" | "assistant"; content: string }[];
  voice: string;
  speed: number;
  models: { text: string; transcribe: string; tts: string };
  durationSec: number;
  azure: { enabled: boolean };
  /** Read Aloud / repeat: the text the learner was reading, word for word */
  referenceText?: string;
  referenceKind?: ReferenceKind;
  /** 상황별 실전 대화: which situation the coach should play */
  situationId?: string;
}

export interface CoachResponse {
  ok: boolean;
  transcript: string;
  reply: string;
  feedback: CoachFeedback;
  assessment: PronunciationAssessment | null;
  audioBase64: string | null;
  audioMime: string;
  warnings: string[];
  emptySpeech?: boolean;
  error?: string;
  message?: string;
}

export interface HealthResponse {
  ok: boolean;
  openaiServerKey: boolean;
  azureServerKey: boolean;
  azureRegion: string;
  defaults: { text: string; transcribe: string; tts: string };
}

export const EMPTY_FEEDBACK: CoachFeedback = {
  natural: [],
  pronunciation: [],
  intonation: [],
  vocabulary: [],
  miscues: [],
};
