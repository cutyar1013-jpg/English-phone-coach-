"use client";

import { useEffect, useRef, useState } from "react";
import {
  photoDayLabel,
  photoReadSeconds,
  photoText,
  photoTitle,
  photoWordCount,
  type PhotoPassage,
} from "@/lib/photo";
import {
  CameraIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  PencilIcon,
  PauseIcon,
  PlayIcon,
  SpinnerIcon,
  TrashIcon,
} from "./Icons";

interface Props {
  /** the passage on screen — null until the first photo has been read */
  passage: PhotoPassage | null;
  /** position in the saved list (newest first) */
  index: number;
  total: number;
  /** the saved passages, so a page can be picked up again next week */
  saved: PhotoPassage[];
  collapsed: boolean;
  onToggle: () => void;
  /** open the card again, so the editor is visible */
  onExpand: () => void;
  onPrev: () => void;
  onNext: () => void;
  onListen: () => void;
  /** hand the chosen photo up: resize + OCR happen in CoachApp */
  onPickFile: (file: File) => void;
  /** save the edited text (trimmed) */
  onChangeText: (text: string) => void;
  onDelete: () => void;
  onSelectSaved: (id: string) => void;
  /** model reading being fetched */
  loading: boolean;
  /** true while this card's model reading is playing */
  playing: boolean;
  /** the photo is on its way to the model */
  busy: boolean;
  /** lock the controls while the mic is open */
  disabled: boolean;
}

/**
 * 사진 지문 읽기 — the card that holds her own class material. With no photo yet
 * it is the uploader; once a page is read it behaves like the passage card: the
 * extracted text stays on screen while she reads it into the mic, and it can be
 * trimmed in place because a worksheet page usually carries lines she will not
 * read.
 */
export default function PhotoCard({
  passage,
  index,
  total,
  saved,
  collapsed,
  onToggle,
  onExpand,
  onPrev,
  onNext,
  onListen,
  onPickFile,
  onChangeText,
  onDelete,
  onSelectSaved,
  loading,
  playing,
  busy,
  disabled,
}: Props) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  const passageId = passage?.id ?? null;

  // A new page starts at its first line, and never opens in edit mode.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    setEditing(false);
    setConfirmDelete(false);
  }, [passageId]);

  useEffect(() => {
    if (!confirmDelete) return;
    const id = window.setTimeout(() => setConfirmDelete(false), 4000);
    return () => window.clearTimeout(id);
  }, [confirmDelete]);

  const openPicker = () => {
    if (disabled || busy) return;
    fileRef.current?.click();
  };

  const paragraphs = photoText(passage)
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean);

  const words = photoWordCount(passage);
  const seconds = photoReadSeconds(passage);

  const fileInput = (
    <input
      ref={fileRef}
      type="file"
      accept="image/*"
      className="sr-only"
      onChange={(event) => {
        const file = event.target.files?.[0];
        // Reset first so choosing the same photo twice still fires a change.
        event.target.value = "";
        if (file) onPickFile(file);
      }}
    />
  );

  /* ── no page yet: the uploader ─────────────────────────────────────── */
  if (!passage) {
    return (
      <div className="glass overflow-hidden">
        <div className="flex items-start gap-2.5 px-3.5 pb-2 pt-3">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky/15 text-[13px] ring-1 ring-sky/25">
            📸
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[14px] font-semibold text-white/95">사진 지문 읽기</p>
            <p className="mt-0.5 text-[10.5px] leading-snug text-white/40">
              수업 자료 사진을 올리면 영어 지문만 뽑아 드려요
            </p>
          </div>
        </div>

        <div className="px-4 pb-1">
          {busy ? (
            <div className="flex items-center gap-2.5 rounded-2xl border border-sky/25 bg-sky/[0.07] px-3.5 py-3">
              <SpinnerIcon className="h-4 w-4 shrink-0 text-sky" />
              <div className="min-w-0">
                <p className="text-[12px] font-medium text-white/85">사진에서 지문을 뽑고 있어요</p>
                <p className="mt-0.5 text-[10.5px] text-white/40">보통 5~10초 걸려요.</p>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={openPicker}
              className="flex w-full flex-col items-center gap-1 rounded-2xl border border-dashed border-sky/35 bg-sky/[0.06] px-4 py-5 text-sky active:scale-[0.995]"
            >
              <CameraIcon className="h-6 w-6" />
              <span className="text-[13px] font-semibold">사진 찍기 · 보관함에서 고르기</span>
              <span className="text-[10px] font-normal text-white/40">
                지문이 나온 페이지를 위에서 반듯하게
              </span>
            </button>
          )}
          <p className="mt-1.5 px-1 text-[10px] leading-relaxed text-white/30">
            한국어 설명·문제 번호는 빼고 영어 본문만 뽑아요. 사진은 이 기기에 남기지 않고, 남는 건
            뽑은 글자뿐이에요.
          </p>
        </div>

        {saved.length > 0 ? (
          <div className="px-4 pb-3 pt-2">
            <p className="mb-1.5 text-[9.5px] font-semibold uppercase tracking-[0.1em] text-white/30">
              최근 올린 지문
            </p>
            <div className="space-y-1">
              {saved.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSaved(item.id)}
                  className="flex w-full items-center gap-2 rounded-xl border border-white/[0.07] bg-white/[0.03] px-2.5 py-1.5 text-left active:scale-[0.995]"
                >
                  <span className="truncate text-[11.5px] text-white/75">{photoTitle(item)}</span>
                  <span className="ml-auto shrink-0 text-[9px] tabular-nums text-white/25">
                    {photoDayLabel(item.createdAt)} · {photoWordCount(item)}단어
                  </span>
                  <ChevronRightIcon className="h-3 w-3 shrink-0 text-white/25" />
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {fileInput}
      </div>
    );
  }

  /* ── a page is on screen ───────────────────────────────────────────── */
  return (
    <div className="glass overflow-hidden">
      <div className="flex items-start gap-2.5 px-3.5 pb-2 pt-3">
        <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky/15 text-[13px] ring-1 ring-sky/25">
          📸
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-start gap-1.5">
            <p className="line-clamp-2 text-[13.5px] font-semibold leading-snug text-white/95">
              {photoTitle(passage)}
            </p>
            <span className="mt-0.5 shrink-0 rounded-full bg-white/[0.07] px-1.5 py-[1px] text-[9px] font-semibold tabular-nums tracking-[0.08em] text-white/45">
              {index + 1}/{total}
            </span>
          </div>
          <p className="mt-0.5 flex items-center gap-1.5 text-[10px] text-white/40">
            <span className="shrink-0">{photoDayLabel(passage.createdAt)} 사진</span>
            <span className="ml-auto shrink-0 text-[9.5px] tabular-nums text-white/25">
              {words}단어 · 약 {seconds}초
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={openPicker}
          disabled={disabled || busy}
          aria-label="사진 다시 올리기"
          className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/55 active:scale-95 disabled:opacity-40"
        >
          {busy ? <SpinnerIcon className="h-3.5 w-3.5" /> : <CameraIcon className="h-4 w-4" />}
        </button>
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

      {busy ? (
        <div className="px-4 pb-2">
          <div className="flex items-center gap-2 rounded-xl border border-sky/25 bg-sky/[0.07] px-3 py-2">
            <SpinnerIcon className="h-3.5 w-3.5 shrink-0 text-sky" />
            <p className="text-[11px] text-white/70">새 사진에서 지문을 뽑고 있어요…</p>
          </div>
        </div>
      ) : null}

      {!collapsed ? (
        editing ? (
          <div className="px-4 pb-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={8}
              spellCheck={false}
              autoCapitalize="off"
              autoCorrect="off"
              className="input no-scrollbar min-h-[150px] resize-none font-serif text-[15px] leading-[1.7]"
            />
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = draft.trim();
                  if (!next) return;
                  onChangeText(next);
                  setEditing(false);
                }}
                disabled={!draft.trim()}
                className="btn-mini border-aqua/30 bg-aqua/10 px-3 text-aqua"
              >
                이 내용으로 읽기
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft(photoText(passage));
                  setEditing(false);
                }}
                className="btn-mini px-3"
              >
                취소
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!confirmDelete) {
                    setConfirmDelete(true);
                    return;
                  }
                  setConfirmDelete(false);
                  onDelete();
                }}
                className="ml-auto flex items-center gap-1 px-1 text-[10.5px] text-coral/80 active:scale-95"
              >
                <TrashIcon className="h-3.5 w-3.5" />
                {confirmDelete ? "정말 지우기" : "지우기"}
              </button>
            </div>
            <p className="mt-1.5 text-[9.5px] leading-relaxed text-white/25">
              이 페이지에서 읽지 않을 줄은 지워 두세요. 고친 내용이 그대로 읽기·피드백 기준이 돼요.
            </p>
          </div>
        ) : (
          <div
            ref={scrollRef}
            className="no-scrollbar max-h-[40dvh] overflow-y-auto overflow-x-hidden overscroll-contain px-4 pb-1"
          >
            <div className="space-y-2 font-serif text-[15.5px] leading-[1.75] text-white/[0.88]">
              {paragraphs.map((paragraph, i) => (
                <p key={`${passage.id}-${i}`} className="whitespace-pre-line">
                  {paragraph}
                </p>
              ))}
            </div>
            <p className="mt-2.5 border-t border-white/[0.06] pt-2 text-[9.5px] leading-relaxed text-white/25">
              사진에서 뽑은 지문 · 필요 없는 줄은 ‘고치기’에서 지울 수 있어요.
            </p>
          </div>
        )
      ) : null}

      <div className="flex items-center gap-2 px-3.5 py-2.5">
        <button
          type="button"
          onClick={onListen}
          disabled={disabled || loading}
          className={`btn-mini shrink-0 gap-1.5 ${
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

        <button
          type="button"
          onClick={() => {
            if (editing) {
              setEditing(false);
              return;
            }
            setDraft(photoText(passage));
            onExpand();
            setEditing(true);
          }}
          disabled={disabled}
          className="btn-mini shrink-0 gap-1 px-2.5"
        >
          <PencilIcon className="h-3 w-3" />
          고치기
        </button>

        <div className="ml-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrev}
            disabled={disabled || total < 2}
            aria-label="이전 지문"
            className="btn-mini gap-0.5 px-2.5"
          >
            <ChevronLeftIcon className="h-3.5 w-3.5" />
            이전
          </button>
          <button
            type="button"
            onClick={onNext}
            disabled={disabled || total < 2}
            aria-label="다음 지문"
            className="btn-mini gap-0.5 px-2.5"
          >
            다음
            <ChevronRightIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {fileInput}
    </div>
  );
}
