"use client";

import { useEffect, useRef } from "react";
import {
  articleDateKo,
  articleLines,
  articleReadSeconds,
  articleWordCount,
  type NewsArticle,
} from "@/lib/news";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
  SpinnerIcon,
} from "./Icons";

interface Props {
  article: NewsArticle;
  index: number;
  total: number;
  collapsed: boolean;
  onToggle: () => void;
  /** 앞 기사로 돌아가기 */
  onPrev: () => void;
  onNext: () => void;
  onListen: () => void;
  loading: boolean;
  /** true while this article's model reading is playing */
  playing: boolean;
  /** lock the controls while the mic is open */
  disabled: boolean;
}

/**
 * The CNBC story for 경제 기사 읽기: headline, one-line Korean summary, the five
 * lines she reads, and the reading tip. Sized to show all five lines on an
 * iPhone without scrolling, and it collapses to a single row once she records.
 */
export default function ArticleCard({
  article,
  index,
  total,
  collapsed,
  onToggle,
  onPrev,
  onNext,
  onListen,
  loading,
  playing,
  disabled,
}: Props) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  // A new article starts at its first line, not wherever the last one was.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [article.id]);

  const lines = articleLines(article);
  const words = articleWordCount(article);
  const seconds = articleReadSeconds(article);

  return (
    <div className="glass overflow-hidden">
      <div className="flex items-start gap-2.5 px-3.5 pb-2 pt-3">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-aqua/15 text-[13px] ring-1 ring-aqua/25">
          📰
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-1.5">
            <p className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-white/95">
              {article.headline}
            </p>
            <span className="mt-0.5 shrink-0 rounded-full bg-white/[0.07] px-1.5 py-[1px] text-[9px] font-semibold tabular-nums tracking-[0.08em] text-white/45">
              {index + 1}/{total}
            </span>
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-[10px] text-white/40">
            <span className="shrink-0 font-semibold uppercase tracking-[0.08em] text-aqua/70">
              {article.source}
            </span>
            <span className="shrink-0 text-white/20">·</span>
            <span className="shrink-0">{articleDateKo(article)}</span>
            <span className="ml-auto shrink-0 text-[9.5px] tabular-nums text-white/25">
              {lines.length}줄 · {words}단어 · 약 {seconds}초
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "기사 펼치기" : "기사 접기"}
          aria-expanded={!collapsed}
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/55 active:scale-95"
        >
          <ChevronDownIcon
            className={`h-4 w-4 transition-transform ${collapsed ? "" : "rotate-180"}`}
          />
        </button>
      </div>

      {!collapsed ? (
        <div
          ref={scrollRef}
          className="no-scrollbar max-h-[44dvh] overflow-y-auto overflow-x-hidden overscroll-contain px-4 pb-1"
        >
          <p className="whitespace-normal break-words rounded-xl bg-amber/[0.07] px-2.5 py-1 text-[10.5px] leading-snug text-amber/85">
            {article.summaryKo}
          </p>

          <div className="mt-2 space-y-1 text-[15px] leading-[1.6] text-white/[0.88]">
            {lines.map((line, i) => (
              <p key={`${article.id}-${i}`} className="flex gap-2">
                <span className="mt-[2px] w-3 shrink-0 text-[9px] font-semibold tabular-nums leading-[1.8] text-white/20">
                  {i + 1}
                </span>
                <span>{line}</span>
              </p>
            ))}
          </div>

          <p className="mt-2.5 whitespace-normal break-words border-t border-white/[0.06] pt-2 text-[10px] italic leading-relaxed text-amber/75">
            읽을 때 신경 쓸 점: {article.tipKo}
          </p>
          <p className="mt-1 text-[9px] text-white/20">
            기사 원문 CNBC · 읽기용으로 다듬은 발췌
          </p>
        </div>
      ) : null}

      <div className="flex items-center gap-2 px-3.5 py-2.5">
        <button
          type="button"
          onClick={onListen}
          disabled={disabled || loading}
          className={`btn-mini shrink-0 gap-1.5 ${
            playing
              ? "border-violet/35 bg-violet/15 text-violet"
              : "border-aqua/25 bg-aqua/10 text-aqua"
          }`}
        >
          {loading ? (
            <SpinnerIcon className="h-3.5 w-3.5" />
          ) : playing ? (
            <PauseIcon className="h-3 w-3" />
          ) : (
            <PlayIcon className="h-3 w-3" />
          )}
          {loading ? "불러오는 중" : playing ? "멈춤" : "들어보기"}
        </button>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrev}
            disabled={disabled}
            aria-label="이전 기사"
            className="btn-mini gap-0.5 px-2.5"
          >
            <ChevronLeftIcon className="h-3.5 w-3.5" />
            이전 기사
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={disabled}
            aria-label="다음 기사"
            className="btn-mini gap-0.5 px-2.5"
          >
            다음 기사
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
