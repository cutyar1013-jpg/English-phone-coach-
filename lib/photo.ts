/**
 * 사진 지문 읽기 — the passages she pulled out of photos of her class material.
 *
 * Only the extracted text is kept, never the photo: a text is a few KB and the
 * same page can be read again next week without photographing it again. Stored
 * under its own key so a new session (`echo.session.v1`) or a settings save does
 * not touch it.
 */
export const PHOTO_KEY = "echo.photo.v1";

/** iPhone browser storage is small; eight recent pages is plenty. */
export const MAX_PHOTOS = 8;

export interface PhotoPassage {
  id: string;
  /** the printed heading if the page had one, otherwise a short English title */
  title: string;
  /** the English passage exactly as it will be read aloud, paragraphs by blank line */
  text: string;
  createdAt: number;
}

function isPhotoPassage(value: unknown): value is PhotoPassage {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === "string" &&
    typeof item.text === "string" &&
    typeof item.createdAt === "number" &&
    item.text.trim().length > 0
  );
}

export function loadPhotoPassages(): PhotoPassage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PHOTO_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isPhotoPassage)
      .map((item) => ({
        id: item.id,
        title: item.title?.trim() || titleFromText(item.text),
        text: item.text,
        createdAt: item.createdAt,
      }))
      .slice(0, MAX_PHOTOS);
  } catch {
    return [];
  }
}

export function savePhotoPassages(items: PhotoPassage[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PHOTO_KEY, JSON.stringify(items.slice(0, MAX_PHOTOS)));
  } catch {
    /* 저장공간이 가득 차면 조용히 넘어간다 — 사진 지문이 앱을 막지 않게 */
  }
}

/** The text as the reader should say it — also the reference the coach scores. */
export function photoText(passage: PhotoPassage | null): string {
  return passage?.text.trim() ?? "";
}

export function photoTitle(passage: PhotoPassage | null): string {
  if (!passage) return "사진 지문";
  return passage.title.trim() || titleFromText(passage.text);
}

export function photoWordCount(passage: PhotoPassage | null): number {
  return photoText(passage).split(/\s+/).filter(Boolean).length;
}

/** Rough reading time at a calm 150 wpm. */
export function photoReadSeconds(passage: PhotoPassage | null): number {
  return Math.max(3, Math.round((photoWordCount(passage) / 150) * 60));
}

/** A page without a heading still needs a name in the list: its first words. */
export function titleFromText(text: string): string {
  const flat = text.replace(/\s+/g, " ").trim();
  if (!flat) return "사진 지문";
  const words = flat.split(" ").slice(0, 7).join(" ");
  const trimmed = words.length > 56 ? `${words.slice(0, 56)}…` : words;
  return /[.!?,;:]$/.test(trimmed) ? trimmed : `${trimmed}…`;
}

const WEEKDAY = ["일", "월", "화", "수", "목", "금", "토"];

/** "12월 13일 (일)" — the day she photographed the page */
export function photoDayLabel(at: number): string {
  const d = new Date(at);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 (${WEEKDAY[d.getDay()]})`;
}
