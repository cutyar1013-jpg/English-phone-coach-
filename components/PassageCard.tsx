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
          <p className="mt-0.5 truncate text-[10.5px] text-white/40">
            {passage.author} · {passage.year} · {passage.source}
          </p>
        </div>
        <button
          type="button"
          onClick={onToggle}
          aria-label={collapsed ? "Show the passage" : "Hide the passage"}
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
          className="no-scrollbar max-h-[33dvh] overflow-y-auto overscroll-contain px-4 pb-1"
        >
          <div className="space-y-2.5 font-serif text-[16px] leading-[1.85] text-white/[0.88]">
            {passage.paragraphs.map((paragraph, i) => (
              <p key={`${passage.id}-${i}`}>{paragraph}</p>
            ))}
          </div>

          <p className="mt-3 border-t border-white/[0.06] pt-2 text-[10.5px] italic leading-relaxed text-amber/75">
            Listen for: {passage.note}
          </p>
          <p className="mt-1 text-[9px] text-white/20">{PASSAGES_ATTRIBUTION}</p>
        </div>
      ) : null}

      <div className="flex items-center gap-2 px-3.5 py-2.5">
        <button
          type="button"
          onClick={onListen}
          disabled={disabled || loading}
          className={`btn-mini gap-1.5 ${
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
          {loading ? "Loading" : playing ? "Stop" : "Listen"}
        </button>

        <button
          type="button"
          onClick={onNext}
          disabled={disabled}
          className="btn-mini gap-1"
        >
          Next passage
          <ChevronRightIcon className="h-3.5 w-3.5" />
        </button>

        <span className="ml-auto text-[9.5px] tabular-nums text-white/25">
          {words} words · ~{seconds}s
        </span>
      </div>
    </div>
  );
}
