import data from "@/data/news-articles.json";

/**
 * Mode 5 (경제 기사 읽기) material.
 *
 * `data/news-articles.json` is the only place the articles live, so a refresh
 * run replaces that file (and bumps `updatedAt`) without touching any code.
 * Each article is a five-sentence adaptation of a real CNBC story: one
 * sentence per line, because the learner reads five lines aloud.
 */
export interface NewsArticle {
  id: string;
  headline: string;
  source: string;
  /** yyyy-mm-dd */
  publishedAt: string;
  url: string;
  /** one-line Korean summary of the story */
  summaryKo: string;
  /** five sentences, one per line — the lines the learner reads */
  text: string;
  /** one-line Korean reading tip: numbers, business terms, pausing */
  tipKo: string;
}

interface NewsFeed {
  updatedAt: string;
  source: string;
  articles: NewsArticle[];
}

const FEED = data as NewsFeed;

export const NEWS_ARTICLES: NewsArticle[] = FEED.articles;
export const NEWS_UPDATED_AT: string = FEED.updatedAt;

export function articleAt(index: number): NewsArticle {
  const count = NEWS_ARTICLES.length;
  const safe = Number.isFinite(index) ? Math.trunc(index) : 0;
  return NEWS_ARTICLES[((safe % count) + count) % count];
}

/** The five lines exactly as the learner should say them — also the reference text. */
export function articleLines(article: NewsArticle): string[] {
  return article.text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

/** The whole article as one string, for the model and for TTS. */
export function articleText(article: NewsArticle): string {
  return articleLines(article).join(" ");
}

export function articleWordCount(article: NewsArticle): number {
  return articleText(article).split(/\s+/).filter(Boolean).length;
}

/** Rough reading time at a calm 150 wpm. */
export function articleReadSeconds(article: NewsArticle): number {
  return Math.max(8, Math.round((articleWordCount(article) / 150) * 60));
}

/** "2026-12-02" → "12월 2일" */
export function articleDateKo(article: NewsArticle): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(article.publishedAt);
  if (!m) return article.publishedAt;
  return `${Number(m[2])}월 ${Number(m[3])}일`;
}
