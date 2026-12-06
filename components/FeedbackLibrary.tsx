"use client";

import { useMemo, useState } from "react";
import {
  FEEDBACK_KINDS,
  KIND_EMOJI,
  KIND_LABEL,
  KIND_TAB,
  dayLabel,
  sortNewestFirst,
  timeLabel,
  type FeedbackItem,
  type FeedbackKind,
} from "@/lib/feedback";
import Sheet from "./Sheet";
import { CheckIcon, PlayIcon, TrashIcon } from "./Icons";

interface Props {
  open: boolean;
  onClose: () => void;
  items: FeedbackItem[];
  onToggleDone: (id: string) => void;
  onDelete: (id: string) => void;
  onClearAll: () => void;
  onPlay: (text: string) => void;
}

/** 종류별 칩 색 — 발음은 보라, 표현은 민트, 낭독 오류는 코랄 계열로 구분한다. */
const KIND_CHIP: Record<FeedbackKind, string> = {
  pronunciation: "border-violet/25 bg-violet/10 text-violet",
  natural: "border-aqua/25 bg-aqua/10 text-aqua",
  intonation: "border-sky/25 bg-sky/10 text-sky",
  vocabulary: "border-mint/25 bg-mint/10 text-mint",
  miscue: "border-coral/25 bg-coral/10 text-coral/90",
};

type Tab = "all" | FeedbackKind;

export default function FeedbackLibrary({
  open,
  onClose,
  items,
  onToggleDone,
  onDelete,
  onClearAll,
  onPlay,
}: Props) {
  const [tab, setTab] = useState<Tab>("all");
  const [onlyTodo, setOnlyTodo] = useState(false);

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: items.length };
    for (const kind of FEEDBACK_KINDS) map[kind] = 0;
    for (const item of items) map[item.kind] = (map[item.kind] ?? 0) + 1;
    return map;
  }, [items]);

  const doneCount = useMemo(() => items.filter((i) => i.done).length, [items]);

  const visible = useMemo(() => {
    const filtered = items.filter(
      (item) => (tab === "all" || item.kind === tab) && (!onlyTodo || !item.done)
    );
    return sortNewestFirst(filtered);
  }, [items, tab, onlyTodo]);

  /** 날짜별로 묶어서 "12월 6일 (일)" 머리글 아래에 붙인다. */
  const groups = useMemo(() => {
    const out: { day: string; rows: FeedbackItem[] }[] = [];
    for (const item of visible) {
      const day = dayLabel(item.at);
      const last = out[out.length - 1];
      if (last && last.day === day) last.rows.push(item);
      else out.push({ day, rows: [item] });
    }
    return out;
  }, [visible]);

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "all", label: "전체", count: counts.all ?? 0 },
    ...FEEDBACK_KINDS.map((kind) => ({
      id: kind as Tab,
      label: KIND_TAB[kind],
      count: counts[kind] ?? 0,
    })),
  ];

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="피드백 모음집"
      subtitle="코치가 짚어 준 것만 모았어요. 하나씩 다시 들어 보고 복습 완료를 눌러 두세요."
      footer={
        items.length === 0 ? undefined : (
        <div className="flex items-center justify-between gap-2">
          <p className="text-[11px] text-white/40">
            복습 완료 <span className="font-semibold text-aqua">{doneCount}</span> / {items.length}
          </p>
          {items.length > 0 ? (
            <button
              type="button"
              onClick={() => {
                if (window.confirm("모아 둔 피드백을 모두 지울까요? 되돌릴 수 없어요.")) onClearAll();
              }}
              className="btn-mini gap-1.5 border-white/10 bg-white/[0.04] text-white/55"
            >
              <TrashIcon className="h-3 w-3" />
              모음집 비우기
            </button>
          ) : null}
        </div>
        )
      }
    >
      {items.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-white/[0.08] bg-white/[0.025] px-4 py-8 text-center">
          <p className="text-[26px]">🗂️</p>
          <p className="mt-2 text-[13.5px] font-semibold text-white/80">아직 모인 피드백이 없어요</p>
          <p className="mt-1 text-[12px] leading-relaxed text-white/40">
            연습을 한 번 마치면 코치가 짚어 준 발음·표현·억양이
            <br />
            여기에 한 줄씩 쌓여요. 지금 바로 1번부터 시작해 볼까요?
          </p>
        </div>
      ) : (
        <>
          <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pb-1">
            {tabs.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`flex shrink-0 items-center gap-1 rounded-full border px-2.5 py-1.5 text-[11px] transition active:scale-95 ${
                    active
                      ? "border-aqua/45 bg-aqua/[0.12] text-aqua"
                      : "border-white/10 bg-white/[0.04] text-white/55"
                  }`}
                >
                  {t.label}
                  <span
                    className={`text-[10px] tabular-nums ${active ? "text-aqua/70" : "text-white/30"}`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-2 flex items-center justify-between">
            <button
              type="button"
              onClick={() => setOnlyTodo((v) => !v)}
              className={`flex items-center gap-1.5 text-[11px] ${
                onlyTodo ? "text-aqua" : "text-white/40"
              }`}
            >
              <span
                className={`flex h-4 w-4 items-center justify-center rounded-[5px] border ${
                  onlyTodo ? "border-aqua/60 bg-aqua/20 text-aqua" : "border-white/20 text-transparent"
                }`}
              >
                <CheckIcon className="h-2.5 w-2.5" />
              </span>
              복습 안 한 것만
            </button>
            <p className="text-[10.5px] text-white/30">{visible.length}개</p>
          </div>

          {visible.length === 0 ? (
            <p className="mt-8 text-center text-[12px] leading-relaxed text-white/35">
              이 탭에는 아직 쌓인 피드백이 없어요.
              <br />
              다른 탭을 눌러 보세요.
            </p>
          ) : (
            <div className="mt-3 space-y-4">
              {groups.map((group) => (
                <div key={group.day}>
                  <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-white/30">
                    {group.day}
                  </p>
                  <div className="space-y-2">
                    {group.rows.map((item) => (
                      <ItemCard
                        key={item.id}
                        item={item}
                        onToggleDone={() => onToggleDone(item.id)}
                        onDelete={() => onDelete(item.id)}
                        onPlay={() => onPlay(item.speak || item.text)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </Sheet>
  );
}

function ItemCard({
  item,
  onToggleDone,
  onDelete,
  onPlay,
}: {
  item: FeedbackItem;
  onToggleDone: () => void;
  onDelete: () => void;
  onPlay: () => void;
}) {
  return (
    <div
      className={`rounded-2xl border px-3 py-2.5 transition ${
        item.done ? "border-white/[0.05] bg-white/[0.015]" : "border-white/[0.08] bg-white/[0.035]"
      }`}
    >
      <div className="flex items-center gap-1.5">
        <span className={`chip-sm border ${KIND_CHIP[item.kind]}`}>
          <span className="text-[9px]">{KIND_EMOJI[item.kind]}</span>
          {KIND_LABEL[item.kind]}
        </span>
        <span className="truncate text-[10px] text-white/30">
          {item.mode} · {timeLabel(item.at)}
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-0.5">
          <button
            type="button"
            onClick={onToggleDone}
            aria-label={item.done ? "복습 완료 취소" : "복습 완료"}
            className={`flex h-7 w-7 items-center justify-center rounded-full border active:scale-95 ${
              item.done
                ? "border-aqua/50 bg-aqua/15 text-aqua"
                : "border-white/[0.12] bg-white/[0.04] text-white/35"
            }`}
          >
            <CheckIcon className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label="이 피드백 지우기"
            className="flex h-7 w-7 items-center justify-center rounded-full text-white/25 active:scale-95"
          >
            <TrashIcon className="h-3.5 w-3.5" />
          </button>
        </span>
      </div>

      {item.wrong ? (
        <div className="mt-1.5 flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5">
          <span className="text-[12.5px] leading-snug text-white/35 line-through decoration-coral/50">
            {item.wrong}
          </span>
          <span className="text-[10px] text-white/20">→</span>
          <span
            className={`text-[14px] leading-snug ${
              item.kind === "miscue" ? "text-aqua" : "text-aqua"
            } ${item.done ? "opacity-60" : ""}`}
          >
            {item.text}
          </span>
        </div>
      ) : (
        <p
          className={`mt-1 text-[14px] leading-snug text-white/90 ${item.done ? "opacity-60" : ""}`}
        >
          {item.text}
          {item.ipa ? (
            <span className="ml-1.5 rounded bg-violet/15 px-1 py-0.5 align-middle font-mono text-[11px] text-violet">
              /{item.ipa.replace(/^\/|\/$/g, "")}/
            </span>
          ) : null}
        </p>
      )}

      {item.sub ? (
        <p className="mt-1 text-[11.5px] leading-relaxed text-white/45">{item.sub}</p>
      ) : null}

      <div className="mt-1.5 flex items-center gap-2">
        {item.source ? (
          <p className="min-w-0 flex-1 truncate text-[9.5px] text-white/[0.22]">출처 · {item.source}</p>
        ) : (
          <span className="flex-1" />
        )}
        {item.wrongKind ? (
          <span className="shrink-0 rounded bg-coral/10 px-1.5 py-0.5 text-[9px] text-coral/70">
            {item.wrongKind}
          </span>
        ) : null}
        {item.speak ? (
          <button
            type="button"
            onClick={onPlay}
            className="flex shrink-0 items-center gap-1 rounded-full border border-aqua/25 bg-aqua/10 px-2.5 py-1 text-[10.5px] text-aqua active:scale-95"
            aria-label="원어민 발음으로 듣기"
          >
            <PlayIcon className="h-2.5 w-2.5" />
            듣기
          </button>
        ) : null}
      </div>
    </div>
  );
}
