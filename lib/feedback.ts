import type { CoachFeedback, ScenarioId, Turn } from "./types";

/**
 * 7번 피드백 모음집의 저장소.
 *
 * 코치가 매 턴 돌려주는 피드백(발음·표현·억양·어휘·낭독 오류)을 한 줄씩 잘라
 * `echo.feedback.v1`에 쌓아 둔다. 세션 기록(`echo.session.v1`)은 "새 세션 시작"에
 * 지워지지만 이 모음집은 지우지 않는 한 계속 남는다.
 *
 * 설정 키(`echo.settings.v1`, OpenAI 키 포함)는 절대 건드리지 않는다.
 */
export const FEEDBACK_KEY = "echo.feedback.v1";

/** 모음집 한 줄의 종류. 화면의 필터 탭과 1:1로 대응한다. */
export type FeedbackKind = "pronunciation" | "natural" | "intonation" | "vocabulary" | "miscue";

export const FEEDBACK_KINDS: FeedbackKind[] = [
  "pronunciation",
  "natural",
  "intonation",
  "vocabulary",
  "miscue",
];

/** 탭 이름과 짧은 이름 */
export const KIND_LABEL: Record<FeedbackKind, string> = {
  pronunciation: "발음·강세",
  natural: "자연스러운 표현",
  intonation: "억양·호흡",
  vocabulary: "써먹을 표현",
  miscue: "낭독 오류",
};

export const KIND_TAB: Record<FeedbackKind, string> = {
  pronunciation: "발음",
  natural: "표현",
  intonation: "억양",
  vocabulary: "어휘",
  miscue: "낭독",
};

export const KIND_EMOJI: Record<FeedbackKind, string> = {
  pronunciation: "🎯",
  natural: "💬",
  intonation: "🌊",
  vocabulary: "🧩",
  miscue: "📕",
};

export interface FeedbackItem {
  /** `${turn.id}:p0` 처럼 턴 id에서 만들어 중복 저장을 막는다 */
  id: string;
  kind: FeedbackKind;
  /** 받은 시각 (턴 시각) */
  at: number;
  /** 어느 모드에서 나온 피드백인지 — "경제 기사" 처럼 짧은 한국어 이름 */
  mode: string;
  /** 기사 제목·지문 제목·모델 문장처럼 어디서 나왔는지 */
  source?: string;
  /** 그때 내가 말한 문장 */
  transcript?: string;
  /** 크게 보여 줄 본문 — 단어, 고친 표현, 억양 메모, 용어, 원문 단어 */
  text: string;
  /** 작게 붙는 설명 — 발음 메커니즘, 교정 이유, 뜻 */
  sub?: string;
  /** 발음 기호 */
  ipa?: string;
  /** 원어민 발음으로 들려줄 문장 (없으면 재생 버튼을 숨긴다) */
  speak?: string;
  /** 내가 실제로 말한(잘못 말한) 표현 */
  wrong?: string;
  /** miscue 종류: skipped / substituted / added / repeated */
  wrongKind?: string;
  /** 복습 완료 표시 */
  done?: boolean;
}

interface FeedbackStore {
  items: FeedbackItem[];
  /** 이미 모음집에 넣은 가장 최근 턴 시각 — 지운 항목이 다음 턴에서 되살아나지 않게 한다 */
  lastAt?: number;
  savedAt: number;
}

/** iPhone 브라우저 저장공간을 넘지 않도록 최근 것만 남긴다. */
export const MAX_ITEMS = 400;

const MISCUE_KIND: Record<string, string> = {
  skipped: "건너뜀",
  substituted: "다르게 읽음",
  added: "추가함",
  repeated: "반복함",
};

const MODE_LABEL: Record<ScenarioId, string> = {
  read_aloud: "문학 낭독",
  "free-talk": "자유 대화",
  repeat_sentence: "한 문장 따라",
  situation: "상황 대화",
  "news-read": "경제 기사",
  "photo-read": "사진 지문",
};

export function modeLabel(id: ScenarioId | undefined): string {
  return id ? MODE_LABEL[id] ?? "연습" : "연습";
}

/** 예전에 저장된 턴에는 modeId가 없으니 지문 종류로 되짚는다. */
function inferMode(turn: Turn, fallback: ScenarioId): ScenarioId {
  if (turn.modeId) return turn.modeId;
  if (turn.referenceKind === "passage") return "read_aloud";
  if (turn.referenceKind === "sentence") return "repeat_sentence";
  if (turn.referenceKind === "article") return "news-read";
  if (turn.referenceKind === "photo") return "photo-read";
  return fallback;
}

function itemsFromFeedback(
  turn: Turn,
  feedback: CoachFeedback,
  mode: ScenarioId
): FeedbackItem[] {
  const base = {
    at: turn.at,
    mode: modeLabel(mode),
    source: turn.referenceTitle,
    transcript: turn.text,
  };
  const items: FeedbackItem[] = [];

  (feedback.pronunciation ?? []).forEach((p, i) => {
    if (!p.focus?.trim()) return;
    items.push({
      ...base,
      id: `${turn.id}:p${i}`,
      kind: "pronunciation",
      text: p.focus.trim(),
      sub: p.issue?.trim() || undefined,
      ipa: p.ipa?.trim() || undefined,
      speak: p.drill?.trim() || p.focus.trim(),
    });
  });

  (feedback.natural ?? []).forEach((n, i) => {
    if (!n.better?.trim()) return;
    items.push({
      ...base,
      id: `${turn.id}:n${i}`,
      kind: "natural",
      text: n.better.trim(),
      sub: n.note?.trim() || undefined,
      wrong: n.original?.trim() || undefined,
      speak: n.better.trim(),
    });
  });

  (feedback.intonation ?? []).forEach((line, i) => {
    if (!line?.trim()) return;
    items.push({
      ...base,
      id: `${turn.id}:i${i}`,
      kind: "intonation",
      text: line.trim(),
    });
  });

  (feedback.vocabulary ?? []).forEach((v, i) => {
    if (!v.term?.trim()) return;
    items.push({
      ...base,
      id: `${turn.id}:v${i}`,
      kind: "vocabulary",
      text: v.term.trim(),
      sub: v.meaning?.trim() || undefined,
      speak: v.example?.trim() || v.term.trim(),
    });
  });

  (feedback.miscues ?? []).forEach((m, i) => {
    if (!m.expected?.trim()) return;
    items.push({
      ...base,
      id: `${turn.id}:m${i}`,
      kind: "miscue",
      text: m.expected.trim(),
      wrong: m.read?.trim() || undefined,
      wrongKind: m.kind ? MISCUE_KIND[m.kind] ?? m.kind : undefined,
      speak: m.expected.trim(),
    });
  });

  return items;
}

export interface MergeResult {
  items: FeedbackItem[];
  lastAt: number;
}

/**
 * 세션의 턴들에서 아직 모음집에 없는 피드백만 뽑아 뒤에 붙인다.
 *
 * id가 턴 id에서 나오므로 새로고침해도 같은 줄이 두 번 쌓이지 않고, `sinceAt`
 * 워터마크보다 오래된 턴은 다시 넣지 않으므로 모음집에서 지운 항목이 다음 턴에
 * 되살아나지 않는다.
 */
export function mergeTurns(
  current: FeedbackItem[],
  turns: Turn[],
  fallbackMode: ScenarioId,
  sinceAt = 0
): MergeResult {
  const known = new Set(current.map((item) => item.id));
  const fresh: FeedbackItem[] = [];
  let lastAt = sinceAt;

  for (const turn of turns) {
    if (turn.role !== "user" || !turn.feedback) continue;
    if (turn.at <= sinceAt) continue;
    const mode = inferMode(turn, fallbackMode);
    const items = itemsFromFeedback(turn, turn.feedback, mode);
    lastAt = Math.max(lastAt, turn.at);
    for (const item of items) {
      if (known.has(item.id)) continue;
      known.add(item.id);
      fresh.push(item);
    }
  }

  if (fresh.length === 0) return { items: current, lastAt };

  // 예전 항목의 복습 표시는 그대로 두고, 새 항목만 뒤에 붙인다.
  const next = [...current, ...fresh];
  return {
    items: next.length > MAX_ITEMS ? next.slice(next.length - MAX_ITEMS) : next,
    lastAt,
  };
}

export interface FeedbackState {
  items: FeedbackItem[];
  lastAt: number;
}

/** 저장된 모음집과 워터마크를 함께 읽는다. */
export function loadFeedbackState(): FeedbackState {
  if (typeof window === "undefined") return { items: [], lastAt: 0 };
  try {
    const raw = window.localStorage.getItem(FEEDBACK_KEY);
    if (!raw) return { items: [], lastAt: 0 };
    const parsed = JSON.parse(raw) as Partial<FeedbackStore> | FeedbackItem[];
    const items = Array.isArray(parsed) ? parsed : parsed?.items;
    const lastAt = !Array.isArray(parsed) && typeof parsed?.lastAt === "number" ? parsed.lastAt : 0;
    if (!Array.isArray(items)) return { items: [], lastAt };
    return {
      items: items.filter(
        (item): item is FeedbackItem =>
          !!item &&
          typeof item === "object" &&
          typeof item.id === "string" &&
          typeof item.text === "string"
      ),
      lastAt,
    };
  } catch {
    return { items: [], lastAt: 0 };
  }
}

export function loadFeedback(): FeedbackItem[] {
  return loadFeedbackState().items;
}

export function saveFeedback(items: FeedbackItem[], lastAt = 0): void {
  if (typeof window === "undefined") return;
  try {
    const payload: FeedbackStore = { items, lastAt, savedAt: Date.now() };
    window.localStorage.setItem(FEEDBACK_KEY, JSON.stringify(payload));
  } catch {
    /* 저장공간이 가득 차면 조용히 넘어간다 — 모음집이 앱을 막지 않게 */
  }
}

const WEEKDAY = ["일", "월", "화", "수", "목", "금", "토"];

/** "12월 6일 (일)" */
export function dayLabel(at: number): string {
  const d = new Date(at);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAY[d.getDay()]})`;
}

/** "오후 2:31" — 모음집 한 줄에 붙는 시각 */
export function timeLabel(at: number): string {
  return new Date(at).toLocaleTimeString("ko-KR", { hour: "numeric", minute: "2-digit" });
}

export function sortNewestFirst(items: FeedbackItem[]): FeedbackItem[] {
  return [...items].sort((a, b) => b.at - a.at);
}
