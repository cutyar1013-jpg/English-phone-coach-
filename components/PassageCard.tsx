"use client";

import { useEffect, useRef } from "react";
import {
  PASSAGES_ATTRIBUTION,
  passageReadSeconds,
  passageWordCount,
  type Passage,
} from "@/lib/passages";
import {
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PauseIcon,
  PlayIcon,
  SpinnerIcon,
} from "./Icons";

interface Props {
  passage: Passage;
  index: number;
  total: number;
  collapsed: boolean;
  onToggle: () => void;
  /** 앞 지문으로 돌아가기 */
  onPrev: () => void;
  onNext: () => void;
  onListen: () => void;
  loading: boolean;
  /** true while this passage's model reading is playing */
  playing: boolean;
  /** lock the controls while the mic is open */
  disabled: boolean;
}

/**
 * The printed passage, kept on screen (and scrollable) while the learner reads
 * it into the mic. Sized for iPhone Safari: 16px serif, 1.85 line height.
 */
export default function PassageCard({
  passage,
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

  // A new passage should start at its first line, not wherever the last one was.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [passage.id]);

  const words = passageWordCount(passage);
  const seconds = passageReadSeconds(passage);

  return (
    <div className="glass overflow-hidden">
      <div className="flex items-start gap-2.5 px-3.5 pb-2.5 pt-3">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet/15 text-[13px] ring-1 ring-violet/25">
          📖
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="truncate font-serif text-[14px] font-semibold text-white/95">
              {passage.title}
            </p>
            <span className="shrink-0 rounded-full bg-white/[0.07] px-1.5 py-[1px] text-[9px] font-semibold tabular-nums tracking-[0.08em] text-white/45">
              {index + 1}/{total}
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 text-[10.5px] text-white/40">
            <span className="truncate">
              {passage.author} · {passage.year}
            </span>
            <span className="ml-auto shrink-0 text-[9.5px] tabular-nums text-white/25">
              {words}단어 · 약 {seconds}초
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "지문 펼치기" : "지문 접기"}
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
          className="no-scrollbar max-h-[33dvh] overflow-y-auto overflow-x-hidden overscroll-contain px-4 pb-1"
        >
          <div className="space-y-2.5 font-serif text-[16px] leading-[1.85] text-white/[0.88]">
            {passage.paragraphs.map((paragraph, i) => (
              <p key={`${passage.id}-${i}`}>{paragraph}</p>
            ))}
          </div>

          <p className="mt-3 whitespace-normal break-words border-t border-white/[0.06] pt-2 text-[10.5px] italic leading-relaxed text-amber/75">
            읽을 때 신경 쓸 점: {passage.note}
          </p>
          <p className="mt-1 text-[9px] text-white/20">
            {passage.source} · {PASSAGES_ATTRIBUTION}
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
            aria-label="이전 지문"
            className="btn-mini gap-0.5 px-2.5"
          >
            <ChevronLeftIcon className="h-3.5 w-3.5" />
            이전 지문
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={disabled}
            aria-label="다음 지문"
            className="btn-mini gap-0.5 px-2.5"
          >
            다음 지문
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
