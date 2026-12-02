"use client";

import { ChevronRightIcon, PauseIcon, PlayIcon, SpinnerIcon } from "./Icons";
import type { SentenceDrill } from "@/lib/sentences";

interface Props {
  drill: SentenceDrill;
  index: number;
  total: number;
  onNext: () => void;
  onListen: () => void;
  loading: boolean;
  /** true while this line's model audio is playing */
  playing: boolean;
  /** lock the controls while the mic is open */
  disabled: boolean;
}

/**
 * One model line, big enough to read into the mic without hunting for it.
 * The Korean gloss and the "what to listen for" line stay small so the English
 * line is the only thing competing for the eye.
 */
export default function SentenceCard({
  drill,
  index,
  total,
  onNext,
  onListen,
  loading,
  playing,
  disabled,
}: Props) {
  return (
    <div className="glass overflow-hidden">
      <div className="flex items-center gap-2.5 px-3.5 pb-2 pt-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky/15 text-[13px] ring-1 ring-sky/25">
          🗣️
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-white/90">한 문장 따라 읽기</p>
          <p className="mt-0.5 text-[10px] text-white/35">듣고, 그대로 따라 읽으면 발음만 집어 드려요</p>
        </div>
        <span className="shrink-0 rounded-full bg-white/[0.07] px-1.5 py-[1px] text-[9px] font-semibold tabular-nums tracking-[0.08em] text-white/45">
          {index + 1}/{total}
        </span>
      </div>

      <div className="px-4 pb-1">
        <p className="font-serif text-[19px] leading-[1.55] text-white/[0.94]">{drill.text}</p>
        <p className="mt-1.5 text-[12px] leading-relaxed text-white/45">{drill.ko}</p>
        <p className="mt-2 rounded-xl border border-white/[0.06] bg-white/[0.025] px-2.5 py-2 text-[10.5px] leading-relaxed text-amber/75">
          {drill.tip}
        </p>
      </div>

      <div className="flex items-center gap-2 px-3.5 py-2.5">
        <button
          type="button"
          onClick={onListen}
          disabled={disabled || loading}
          className={`btn-mini gap-1.5 ${
            playing ? "border-violet/35 bg-violet/15 text-violet" : "border-aqua/25 bg-aqua/10 text-aqua"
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

        <button type="button" onClick={onNext} disabled={disabled} className="btn-mini gap-1">
          다음 문장
          <ChevronRightIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
