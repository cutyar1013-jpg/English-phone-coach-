"use client";

import { PauseIcon, PlayIcon, SpinnerIcon, ChevronRightIcon } from "./Icons";
import { SITUATIONS, type Situation } from "@/lib/situations";

interface Props {
  situation: Situation;
  onSelect: (index: number) => void;
  onNext: () => void;
  onListen: () => void;
  loading: boolean;
  playing: boolean;
  disabled: boolean;
}

/**
 * The scene, in Korean, plus the line the coach will open with in English.
 * The chips let the learner jump straight to the situation they need today.
 */
export default function SituationCard({
  situation,
  onSelect,
  onNext,
  onListen,
  loading,
  playing,
  disabled,
}: Props) {
  return (
    <div className="glass overflow-hidden">
      <div className="flex items-center gap-2.5 px-3.5 pb-2 pt-3">
        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber/15 text-[13px] ring-1 ring-amber/25">
          🎬
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-semibold text-white/90">상황별 실전 대화</p>
          <p className="mt-0.5 text-[10px] text-white/35">코치가 상대역을 맡아요 · 상황을 고르세요</p>
        </div>
      </div>

      <div className="no-scrollbar -mx-0 flex gap-1.5 overflow-x-auto px-3.5 pb-1">
        {SITUATIONS.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onSelect(i)}
            className={`chip shrink-0 ${
              s.id === situation.id
                ? "border-amber/40 bg-amber/15 text-amber"
                : "border-white/10 bg-white/[0.04] text-white/55"
            }`}
          >
            <span className="mr-1">{s.emoji}</span>
            {s.label}
          </button>
        ))}
      </div>

      <div className="px-4 pb-1 pt-2.5">
        <p className="text-[12.5px] leading-relaxed text-white/70">{situation.scene}</p>
        <div className="mt-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-2">
          <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-white/30">
            {situation.role} · 코치의 첫마디
          </p>
          <p className="mt-1 font-serif text-[14.5px] leading-snug text-white/[0.92]">
            “{situation.opening}”
          </p>
        </div>
        <p className="mt-2 text-[10.5px] leading-relaxed text-amber/75">{situation.watch}</p>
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
          다음 상황
          <ChevronRightIcon className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
