"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  baseMime,
  extensionForMime,
  isRecordingSupported,
  pickRecorderMime,
  startLevelMeter,
  type LevelMeter,
} from "@/lib/audio";
import { base64ToBlob, countWords, formatClock, formatDuration, uid } from "@/lib/format";
import { loadFeedbackState, mergeTurns, saveFeedback, type FeedbackItem } from "@/lib/feedback";
import { NEWS_ARTICLES, articleAt, articleText } from "@/lib/news";
import { PASSAGES, passageAt, passageText } from "@/lib/passages";
import {
  MAX_PHOTOS,
  loadPhotoPassages,
  photoText,
  photoTitle,
  savePhotoPassages,
  titleFromText,
  type PhotoPassage,
} from "@/lib/photo";
import { prepareImageFile } from "@/lib/image";
import { SENTENCE_DRILLS, sentenceAt } from "@/lib/sentences";
import { SITUATIONS, situationAt } from "@/lib/situations";
import { freeTalkOpener, getScenario, SCENARIOS } from "@/lib/scenarios";
import {
  DEFAULT_SETTINGS,
  SESSION_KEY,
  buildApiHeaders,
  loadSettings,
  saveSettings,
  type AppSettings,
} from "@/lib/settings";
import type {
  CoachResponse,
  HealthResponse,
  ReferenceKind,
  ScenarioId,
  Turn,
} from "@/lib/types";
import { blobToWav16kMono, silentWavObjectUrl } from "@/lib/wav";
import type { CallStatus } from "./types";
import ArticleCard from "./ArticleCard";
import AudioVisualizer from "./AudioVisualizer";
import CoachAvatar from "./CoachAvatar";
import FeedbackCard from "./FeedbackCard";
import FeedbackLibrary from "./FeedbackLibrary";
import MicButton from "./MicButton";
import PassageCard from "./PassageCard";
import PhotoCard from "./PhotoCard";
import ReviewSheet from "./ReviewSheet";
import ScenarioSheet from "./ScenarioSheet";
import SentenceCard from "./SentenceCard";
import SettingsSheet from "./SettingsSheet";
import SituationCard from "./SituationCard";
import {
  ChevronRightIcon,
  GearIcon,
  HistoryIcon,
  LibraryIcon,
  PhoneOffIcon,
  PlayIcon,
  SparkIcon,
  VolumeIcon,
  WaveLogo,
  XIcon,
} from "./Icons";

const STATUS_LINE: Record<CallStatus, string> = {
  idle: "통화 종료 · 마이크를 누르면 다시 연결돼요",
  ready: "마이크를 누르고 말하세요 · 다시 누르면 전송돼요",
  recording: "듣고 있어요…",
  processing: "무슨 말인지 정리하는 중",
  speaking: "코치가 말하는 중 · 마이크를 누르면 끼어들 수 있어요",
};

const HINTS: Record<CallStatus, string> = {
  idle: "한 번 누르면 통화가 시작돼요",
  ready: "듣고 있어요",
  recording: "눌러서 전송",
  processing: "피드백 만드는 중…",
  speaking: "마이크를 누르면 바로 끼어들 수 있어요",
};

const READ_ALOUD_STATUS: Record<CallStatus, string> = {
  idle: "마이크를 누르고 지문을 소리 내어 읽어 보세요",
  ready: "지문을 읽으세요 · 다 읽으면 다시 누르세요",
  recording: "읽는 중 · 다 읽으면 눌러서 전송",
  processing: "지문과 단어 하나하나 대조하는 중",
  speaking: "코치가 말하는 중 · 마이크를 누르면 끼어들 수 있어요",
};

const REPEAT_STATUS: Record<CallStatus, string> = {
  idle: "마이크를 누르고 문장을 따라 읽어 보세요",
  ready: "문장을 읽으세요 · 다 읽으면 다시 누르세요",
  recording: "읽는 중 · 다 읽으면 눌러서 전송",
  processing: "문장과 하나하나 맞춰 보는 중",
  speaking: "코치가 말하는 중 · 마이크를 누르면 끼어들 수 있어요",
};

const SITUATION_STATUS: Record<CallStatus, string> = {
  idle: "마이크를 누르면 상황 대화가 시작돼요",
  ready: "상황에 맞게 대답해 보세요",
  recording: "듣고 있어요…",
  processing: "무슨 말인지 정리하는 중",
  speaking: "코치가 말하는 중 · 마이크를 누르면 끼어들 수 있어요",
};

const NEWS_STATUS: Record<CallStatus, string> = {
  idle: "마이크를 누르고 기사를 소리 내어 읽어 보세요",
  ready: "기사를 읽으세요 · 다 읽으면 다시 누르세요",
  recording: "읽는 중 · 다 읽으면 눌러서 전송",
  processing: "기사와 단어 하나하나 대조하는 중",
  speaking: "코치가 말하는 중 · 마이크를 누르면 끼어들 수 있어요",
};

const PHOTO_STATUS: Record<CallStatus, string> = {
  idle: "사진을 올리고 마이크를 누르면 지문 읽기가 시작돼요",
  ready: "지문을 읽으세요 · 다 읽으면 다시 누르세요",
  recording: "읽는 중 · 다 읽으면 눌러서 전송",
  processing: "지문과 단어 하나하나 대조하는 중",
  speaking: "코치가 말하는 중 · 마이크를 누르면 끼어들 수 있어요",
};

const PASSAGE_KEY = "echo.passage.v1";
const SENTENCE_KEY = "echo.sentence.v1";
const SITUATION_KEY = "echo.situation.v1";
const NEWS_KEY = "echo.news.v1";

/** Which card is playing a model reading right now. */
type ModelKey = "passage" | "sentence" | "situation" | "article" | "photo";

export default function CoachApp() {
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [status, setStatus] = useState<CallStatus>("idle");
  const [callSeconds, setCallSeconds] = useState(0);
  const [recSeconds, setRecSeconds] = useState(0);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [scenarioOpen, setScenarioOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [keyMissing, setKeyMissing] = useState(false);
  const [recheckBusyId, setRecheckBusyId] = useState<string | null>(null);
  /** 7번 피드백 모음집 — 세션과 따로 쌓이는 코치 피드백 */
  const [libraryItems, setLibraryItems] = useState<FeedbackItem[]>([]);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [secureContext, setSecureContext] = useState(true);
  const [passageIndex, setPassageIndex] = useState(0);
  const [passageCollapsed, setPassageCollapsed] = useState(false);
  const [modelLoading, setModelLoading] = useState(false);
  const [sentenceIndex, setSentenceIndex] = useState(0);
  const [situationIndex, setSituationIndex] = useState(0);
  const [articleIndex, setArticleIndex] = useState(0);
  const [articleCollapsed, setArticleCollapsed] = useState(false);
  /** 사진 지문 읽기 — pages she photographed, newest first */
  const [photoList, setPhotoList] = useState<PhotoPassage[]>([]);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [photoCollapsed, setPhotoCollapsed] = useState(false);
  /** true from picking the photo until the passage comes back */
  const [photoBusy, setPhotoBusy] = useState(false);
  const [openerIndex, setOpenerIndex] = useState(0);
  /** the model reading currently loaded: which card it belongs to, and its url */
  const [modelAudio, setModelAudio] = useState<{ key: ModelKey; url: string } | null>(null);
  /** the one feedback card left open — the newest one after every turn */
  const [openFeedbackId, setOpenFeedbackId] = useState<string | null>(null);

  // Mode state, declared before the callbacks that close over them.
  const readAloud = settings.scenarioId === "read_aloud";
  const repeatMode = settings.scenarioId === "repeat_sentence";
  const situationMode = settings.scenarioId === "situation";
  const newsMode = settings.scenarioId === "news-read";
  const photoMode = settings.scenarioId === "photo-read";
  const passage = passageAt(passageIndex);
  const drill = sentenceAt(sentenceIndex);
  const situation = situationAt(situationIndex);
  const article = articleAt(articleIndex);
  /** the saved page on screen, with the cursor kept inside the list */
  const photoCursor =
    photoList.length > 0 ? ((photoIndex % photoList.length) + photoList.length) % photoList.length : 0;
  const photo = photoList.length > 0 ? photoList[photoCursor] : null;
  const opener = freeTalkOpener(settings.customTopic, openerIndex);

  const statusRef = useRef<CallStatus>("idle");
  const settingsRef = useRef<AppSettings>(DEFAULT_SETTINGS);
  const turnsRef = useRef<Turn[]>([]);
  /** 모음집에 이미 넣은 가장 최근 턴 시각 */
  const feedbackMarkRef = useRef(0);
  const healthRef = useRef<HealthResponse | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const meterRef = useRef<LevelMeter | null>(null);
  const levelRef = useRef(0);
  const recTimerRef = useRef<number | null>(null);
  const recSecondsRef = useRef(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioUnlockedRef = useRef(false);
  const objectUrlsRef = useRef<string[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const wavByTurnRef = useRef<Map<string, Blob>>(new Map());
  const discardCaptureRef = useRef(false);
  /** the newest feedback card, so Read Aloud can scroll straight to it */
  const feedbackAnchorRef = useRef<HTMLDivElement | null>(null);

  const setStatusSafe = useCallback((next: CallStatus) => {
    statusRef.current = next;
    setStatus(next);
  }, []);

  useEffect(() => {
    turnsRef.current = turns;
  }, [turns]);

  useEffect(() => {
    settingsRef.current = settings;
    if (hydrated) saveSettings(settings);
  }, [settings, hydrated]);

  useEffect(() => {
    healthRef.current = health;
  }, [health]);

  /* ── boot: settings, saved session, server capability ─────────────── */
  useEffect(() => {
    if (typeof window !== "undefined") {
      setSecureContext(
        window.isSecureContext ||
          ["localhost", "127.0.0.1"].includes(window.location.hostname)
      );
    }

    const loaded = loadSettings();
    setSettings(loaded);
    settingsRef.current = loaded;

    try {
      const readIndex = (key: string): number | null => {
        const raw = window.localStorage.getItem(key);
        if (raw === null) return null;
        const n = Number.parseInt(raw, 10);
        return Number.isFinite(n) && n >= 0 ? n : null;
      };
      const p = readIndex(PASSAGE_KEY);
      if (p !== null) setPassageIndex(p);
      const s = readIndex(SENTENCE_KEY);
      if (s !== null) setSentenceIndex(s);
      const sit = readIndex(SITUATION_KEY);
      if (sit !== null) setSituationIndex(sit);
      const nw = readIndex(NEWS_KEY);
      if (nw !== null) setArticleIndex(nw);
    } catch {
      /* ignore */
    }

    try {
      const raw = window.localStorage.getItem(SESSION_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { turns?: Turn[]; callSeconds?: number };
        if (Array.isArray(parsed.turns) && parsed.turns.length > 0) {
          setTurns(
            parsed.turns.map((t) => ({ ...t, audioUrl: undefined, playBlocked: false }))
          );
          // Keep the last turn's feedback visible after a reload, as before.
          const lastUser = [...parsed.turns].reverse().find((t) => t.role === "user");
          if (lastUser) setOpenFeedbackId(lastUser.id);
          setCallSeconds(typeof parsed.callSeconds === "number" ? parsed.callSeconds : 0);
          statusRef.current = "ready";
          setStatus("ready");
        }
      }
    } catch {
      /* corrupt session — start clean */
    }

    // 7번 피드백 모음집은 세션 기록과 별도 키에 쌓여 있다. 세션을 새로 시작해도 남는다.
    const savedLibrary = loadFeedbackState();
    feedbackMarkRef.current = savedLibrary.lastAt;
    setLibraryItems(savedLibrary.items);

    // 사진 지문 읽기 — 올렸던 페이지들은 따로 남는다. 사진이 아니라 뽑은 글자만 저장돼 있다.
    const savedPhotos = loadPhotoPassages();
    setPhotoList(savedPhotos);
    setPhotoIndex(0);

    setHydrated(true);

    fetch("/api/health", { cache: "no-store" })
      .then((r) => r.json() as Promise<HealthResponse>)
      .then(setHealth)
      .catch(() => setHealth(null));
  }, []);

  /* ── call clock ───────────────────────────────────────────────────── */
  useEffect(() => {
    const id = window.setInterval(() => {
      if (statusRef.current !== "idle") setCallSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(PASSAGE_KEY, String(passageIndex));
      window.localStorage.setItem(SENTENCE_KEY, String(sentenceIndex));
      window.localStorage.setItem(SITUATION_KEY, String(situationIndex));
      window.localStorage.setItem(NEWS_KEY, String(articleIndex));
    } catch {
      /* quota — ignore */
    }
  }, [passageIndex, sentenceIndex, situationIndex, articleIndex, hydrated]);

  /* ── persist transcript (audio blobs are intentionally not stored) ── */
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload = {
        turns: turns.map((t) => ({ ...t, audioUrl: undefined, playBlocked: false })),
        callSeconds,
        savedAt: Date.now(),
      };
      window.localStorage.setItem(SESSION_KEY, JSON.stringify(payload));
    } catch {
      /* quota — ignore */
    }
  }, [turns, hydrated, callSeconds]);

  /* ── 7번 피드백 모음집: 새 턴의 코치 피드백을 한 줄씩 쌓는다 ────────── */
  useEffect(() => {
    if (!hydrated || turns.length === 0) return;
    setLibraryItems((prev) => {
      const merged = mergeTurns(prev, turns, settingsRef.current.scenarioId, feedbackMarkRef.current);
      if (merged.lastAt !== feedbackMarkRef.current) feedbackMarkRef.current = merged.lastAt;
      return merged.items;
    });
  }, [turns, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    saveFeedback(libraryItems, feedbackMarkRef.current);
  }, [libraryItems, hydrated]);

  /* ── 사진 지문: 뽑은 글자를 기기에 남긴다 (사진 자체는 저장하지 않는다) ── */
  useEffect(() => {
    if (!hydrated) return;
    savePhotoPassages(photoList);
  }, [photoList, hydrated]);

  /* ── auto-scroll the transcript ───────────────────────────────────── */
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    // Reading and repeating are about the feedback card, so bring that to the
    // top instead of the bottom of a long card.
    const focusFeedback = readAloud || repeatMode || newsMode || photoMode;
    const id = window.setTimeout(() => {
      const anchor = focusFeedback ? feedbackAnchorRef.current : null;
      if (anchor) {
        anchor.scrollIntoView({ block: "start", behavior: "smooth" });
      } else {
        el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
      }
    }, focusFeedback ? 200 : 80);
    return () => window.clearTimeout(id);
  }, [turns.length, status, readAloud, repeatMode, newsMode, photoMode, openFeedbackId]);

  /* ── toast auto-hide ──────────────────────────────────────────────── */
  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 3600);
    return () => window.clearTimeout(id);
  }, [toast]);

  const trackUrl = useCallback((url: string) => {
    objectUrlsRef.current.push(url);
    return url;
  }, []);

  const requestTts = useCallback(
    async (text: string, s: AppSettings): Promise<{ base64: string; mime: string } | null> => {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...buildApiHeaders(s, { azure: false }),
        },
        body: JSON.stringify({
          text,
          voice: s.voice,
          speed: s.speed,
          model: s.ttsModel,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        audioBase64?: string;
        audioMime?: string;
        message?: string;
      };
      if (!res.ok || !data.ok || !data.audioBase64) return null;
      return { base64: data.audioBase64, mime: data.audioMime || "audio/mpeg" };
    },
    []
  );

  const playUrl = useCallback(
    async (url: string, turnId?: string) => {
      const el = audioRef.current;
      if (!el) return;
      // Any other clip (a coach reply, a phrase model) ends the card playback state.
      setModelAudio((prev) => (prev && prev.url !== url ? null : prev));
      el.src = url;
      try {
        await el.play();
        if (statusRef.current !== "idle") setStatusSafe("speaking");
      } catch {
        if (statusRef.current === "speaking") setStatusSafe("ready");
        if (turnId) {
          setTurns((prev) =>
            prev.map((t) => (t.id === turnId ? { ...t, playBlocked: true } : t))
          );
        }
      }
    },
    [setStatusSafe]
  );

  const stopPlayback = useCallback(() => {
    const el = audioRef.current;
    if (el) {
      el.pause();
      try {
        el.currentTime = 0;
      } catch {
        /* ignore */
      }
    }
  }, []);

  const unlockAudio = useCallback(() => {
    const el = audioRef.current;
    if (!el || audioUnlockedRef.current) return;
    el.src = silentWavObjectUrl();
    el.play()
      .then(() => {
        el.pause();
        audioUnlockedRef.current = true;
      })
      .catch(() => undefined);
  }, []);

  const speakInto = useCallback(
    async (turnId: string, text: string) => {
      const s = settingsRef.current;
      if (!s.openaiKey.trim() && !healthRef.current?.openaiServerKey) return;
      try {
        const audio = await requestTts(text, s);
        if (!audio) return;
        const url = trackUrl(URL.createObjectURL(base64ToBlob(audio.base64, audio.mime)));
        setTurns((prev) => prev.map((t) => (t.id === turnId ? { ...t, audioUrl: url } : t)));
        if (statusRef.current === "ready") await playUrl(url, turnId);
      } catch {
        /* greeting audio is a nicety, never an error */
      }
    },
    [playUrl, requestTts, trackUrl]
  );

  const startCall = useCallback(
    async (withVoice: boolean) => {
      if (statusRef.current !== "idle") return;
      setStatusSafe("ready");
      setCallSeconds(0);
      unlockAudio();

      if (turnsRef.current.length === 0) {
        const s = settingsRef.current;
        // Every mode has a line the coach says first, so the learner never has
        // to invent an opening. 상황 대화 opens inside the scene, 자유 대화 opens
        // with a question they only have to answer.
        const opening =
          s.scenarioId === "situation"
            ? situation.opening
            : s.scenarioId === "free-talk"
              ? freeTalkOpener(s.customTopic, openerIndex)
              : getScenario(s.scenarioId).starter;
        const greeting: Turn = {
          id: uid(),
          role: "coach",
          text: opening,
          at: Date.now(),
        };
        setTurns([greeting]);
        if (withVoice) void speakInto(greeting.id, opening);
      }
    },
    [openerIndex, setStatusSafe, situation, speakInto, unlockAudio]
  );

  const cleanupCapture = useCallback(() => {
    if (recTimerRef.current !== null) {
      window.clearInterval(recTimerRef.current);
      recTimerRef.current = null;
    }
    meterRef.current?.stop();
    meterRef.current = null;
    levelRef.current = 0;
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    recorderRef.current = null;
  }, []);

  const handleClip = useCallback(
    async (rawBlob: Blob, durationSec: number) => {
      const mode = settingsRef.current.scenarioId;
      // Reading modes give the screen back to the text whenever the turn did
      // not produce feedback — nothing is more annoying than a closed card
      // when you want to try the same lines again.
      const reopenMaterial = () => {
        if (mode === "read_aloud") setPassageCollapsed(false);
        if (mode === "news-read") setArticleCollapsed(false);
        if (mode === "photo-read") setPhotoCollapsed(false);
      };

      if (durationSec < 0.45 || rawBlob.size < 1200) {
        setStatusSafe("ready");
        // Nothing was read — put the text back in front of them.
        reopenMaterial();
        setToast("너무 짧았어요. 문장 하나를 끝까지 말하고 다시 눌러 주세요.");
        return;
      }

      const s = settingsRef.current;
      // Read Aloud / 경제 기사 / 사진 지문: the reading is over, so give the screen to the feedback.
      if (mode === "read_aloud") setPassageCollapsed(true);
      if (mode === "news-read") setArticleCollapsed(true);
      if (mode === "photo-read") setPhotoCollapsed(true);
      const azureConfigured =
        s.azureEnabled && (!!s.azureKey.trim() || !!healthRef.current?.azureServerKey);
      // The printed text this turn was read from — a literature excerpt, one
      // drill line or the five CNBC lines. All go to the coach (and to Azure)
      // as the reference.
      const referenceKind: ReferenceKind | null =
        mode === "read_aloud"
          ? "passage"
          : mode === "repeat_sentence"
            ? "sentence"
            : mode === "news-read"
              ? "article"
              : mode === "photo-read"
                ? "photo"
                : null;
      const readReference =
        referenceKind === "passage"
          ? passageText(passage)
          : referenceKind === "sentence"
            ? drill.text
            : referenceKind === "article"
              ? articleText(article)
              : referenceKind === "photo"
                ? photoText(photo)
                : "";

      let upload: Blob = rawBlob;
      let filename = `speech.${extensionForMime(baseMime(rawBlob.type))}`;
      let wav: Blob | null = null;

      if (azureConfigured) {
        try {
          wav = await blobToWav16kMono(rawBlob);
          upload = wav;
          filename = "speech.wav";
        } catch {
          setToast("Azure 채점용 오디오를 만들지 못해 이번엔 점수를 건너뜁니다.");
        }
      }

      const history = turnsRef.current
        .filter((t) => t.text.trim().length > 0)
        .slice(-10)
        .map((t) => ({ role: t.role === "coach" ? ("assistant" as const) : ("user" as const), content: t.text }));

      const form = new FormData();
      form.append("audio", upload, filename);
      form.append(
        "payload",
        JSON.stringify({
          scenarioId: s.scenarioId,
          topic: mode === "free-talk" ? s.customTopic : "",
          history,
          voice: s.voice,
          speed: s.speed,
          models: { text: s.textModel, transcribe: s.transcribeModel, tts: s.ttsModel },
          durationSec,
          azure: { enabled: !!wav },
          referenceText: readReference || undefined,
          referenceKind: referenceKind ?? undefined,
          situationId: mode === "situation" ? situation.id : undefined,
        })
      );

      try {
        const res = await fetch("/api/coach", {
          method: "POST",
          headers: buildApiHeaders(s, { azure: !!wav }),
          body: form,
        });
        const data = (await res.json()) as Partial<CoachResponse> & {
          error?: string;
          message?: string;
        };

        if (!res.ok || !data.ok) {
          setStatusSafe("ready");
          reopenMaterial();
          if (data.error === "missing_openai_key" || data.error === "invalid_openai_key") {
            setKeyMissing(true);
            setSettingsOpen(true);
          }
          setError(data.message || "코치가 답하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
          return;
        }

        if (data.emptySpeech || !data.transcript) {
          setStatusSafe("ready");
          reopenMaterial();
          setToast("말을 알아듣지 못했어요. 마이크에 조금 더 가까이 대고 한 번만 더 해 주세요.");
          return;
        }

        const userTurn: Turn = {
          id: uid(),
          role: "user",
          text: data.transcript,
          at: Date.now(),
          durationSec,
          feedback: data.feedback,
          assessment: data.assessment ?? null,
          modeId: mode,
          referenceText: readReference || undefined,
          referenceTitle:
            referenceKind === "passage"
              ? passage.title
              : referenceKind === "sentence"
                ? "한 문장 따라 읽기"
                : referenceKind === "article"
                  ? article.headline
                  : referenceKind === "photo"
                    ? photoTitle(photo)
                    : undefined,
          referenceKind: referenceKind ?? undefined,
        };
        const coachTurn: Turn = {
          id: uid(),
          role: "coach",
          text: data.reply ?? "",
          at: Date.now() + 1,
        };
        if (data.audioBase64) {
          coachTurn.audioUrl = trackUrl(
            URL.createObjectURL(base64ToBlob(data.audioBase64, data.audioMime || "audio/mpeg"))
          );
        }
        if (wav) wavByTurnRef.current.set(userTurn.id, wav);

        setTurns((prev) => [...prev, userTurn, coachTurn]);
        // The newest card is the one left open, so the learner sees this turn's
        // feedback (and in Read Aloud, nothing else) straight away.
        setOpenFeedbackId(userTurn.id);
        setKeyMissing(false);

        const warnings = data.warnings ?? [];
        if (warnings.length > 0) console.warn("[echo]", ...warnings);

        if (coachTurn.audioUrl && settingsRef.current.autoPlay) {
          await playUrl(coachTurn.audioUrl, coachTurn.id);
        } else {
          setStatusSafe("ready");
          if (!coachTurn.audioUrl) setToast("답장이 왔어요. 음성은 만들지 못했으니 글로 읽어 주세요.");
        }
      } catch {
        setStatusSafe("ready");
        reopenMaterial();
        setError("네트워크가 불안정해요. 연결을 확인하고 다시 시도해 주세요.");
      }
    },
    [article, drill, passage, photo, playUrl, setStatusSafe, situation, trackUrl]
  );

  const startRecording = useCallback(async () => {
    if (statusRef.current === "recording" || statusRef.current === "processing") return;
    setError(null);

    if (!isRecordingSupported()) {
      setError(
        "이 브라우저에서는 녹음이 안 돼요. 아이폰 Safari나 PC Chrome에서 HTTPS(또는 localhost) 주소로 열어 주세요."
      );
      return;
    }

    if (settingsRef.current.scenarioId === "photo-read" && !photo) {
      setToast("먼저 사진을 올려 주세요. 사진 속 영어 지문을 함께 읽어요.");
      return;
    }

    if (statusRef.current === "idle") await startCall(false);
    stopPlayback();
    setModelAudio(null);
    // Reading needs the text on screen, even if it was collapsed after the last turn.
    if (settingsRef.current.scenarioId === "read_aloud") setPassageCollapsed(false);
    if (settingsRef.current.scenarioId === "news-read") setArticleCollapsed(false);
    if (settingsRef.current.scenarioId === "photo-read") setPhotoCollapsed(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: 1,
        },
      });
      streamRef.current = stream;

      const mime = pickRecorderMime();
      let recorder: MediaRecorder;
      try {
        recorder = mime
          ? new MediaRecorder(stream, { mimeType: mime, audioBitsPerSecond: 64000 })
          : new MediaRecorder(stream);
      } catch {
        recorder = new MediaRecorder(stream);
      }

      const chunks: Blob[] = [];
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) chunks.push(event.data);
      };
      recorder.onerror = () => {
        cleanupCapture();
        setStatusSafe("ready");
        setError("녹음이 갑자기 멈췄어요. 다시 시도해 주세요.");
      };
      recorder.onstop = () => {
        const type = recorder.mimeType || mime || "audio/webm";
        const blob = new Blob(chunks, { type });
        const duration = recSecondsRef.current;
        const discard = discardCaptureRef.current;
        discardCaptureRef.current = false;
        cleanupCapture();
        if (discard) {
          setStatusSafe("idle");
          return;
        }
        void handleClip(blob, duration);
      };

      discardCaptureRef.current = false;
      recorderRef.current = recorder;
      recorder.start(200);

      const startedAt = Date.now();
      recSecondsRef.current = 0;
      setRecSeconds(0);
      recTimerRef.current = window.setInterval(() => {
        const secs = (Date.now() - startedAt) / 1000;
        recSecondsRef.current = secs;
        setRecSeconds(secs);
        if (secs >= 120 && recorder.state === "recording") {
          try {
            recorder.stop();
          } catch {
            /* ignore */
          }
          setStatusSafe("processing");
        }
      }, 120);

      meterRef.current = startLevelMeter(stream, (value) => {
        levelRef.current = value;
      });
      setStatusSafe("recording");
    } catch (err) {
      cleanupCapture();
      setStatusSafe("ready");
      const name = (err as DOMException)?.name;
      if (name === "NotAllowedError" || name === "SecurityError") {
        setError(
          "마이크 권한이 막혀 있어요. Safari에서 “aA” → 웹사이트 설정 → 마이크 → 허용을 누른 뒤 새로고침해 주세요."
        );
      } else if (name === "NotFoundError") {
        setError("이 기기에서 마이크를 찾지 못했어요.");
      } else {
        setError("마이크를 켜지 못했어요. " + (err instanceof Error ? err.message : ""));
      }
    }
  }, [cleanupCapture, handleClip, photo, setStatusSafe, startCall, stopPlayback]);

  const stopRecording = useCallback(() => {
    const recorder = recorderRef.current;
    if (!recorder || recorder.state === "inactive") return;
    setStatusSafe("processing");
    try {
      recorder.stop();
    } catch {
      cleanupCapture();
      setStatusSafe("ready");
    }
  }, [cleanupCapture, setStatusSafe]);

  const toggleMic = useCallback(() => {
    if (statusRef.current === "recording") stopRecording();
    else if (statusRef.current === "processing") return;
    else {
      stopPlayback();
      void startRecording();
    }
  }, [startRecording, stopPlayback, stopRecording]);

  const endCall = useCallback(() => {
    stopPlayback();
    // Ending the call discards whatever was mid-recording instead of sending it.
    discardCaptureRef.current = true;
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      try {
        recorderRef.current.stop();
      } catch {
        discardCaptureRef.current = false;
      }
    }
    cleanupCapture();
    setStatusSafe("idle");
  }, [cleanupCapture, setStatusSafe, stopPlayback]);

  const playPhrase = useCallback(
    async (text: string) => {
      if (!text.trim()) return;
      stopPlayback();
      try {
        const audio = await requestTts(text, settingsRef.current);
        if (!audio) {
          setToast("음성을 만들지 못했어요. OpenAI 키를 확인해 주세요.");
          return;
        }
        const url = trackUrl(URL.createObjectURL(base64ToBlob(audio.base64, audio.mime)));
        await playUrl(url);
      } catch {
        setToast("음성을 만들지 못했어요.");
      }
    },
    [playUrl, requestTts, stopPlayback, trackUrl]
  );

  const prevPassage = useCallback(() => {
    stopPlayback();
    setModelAudio(null);
    setPassageCollapsed(false);
    setPassageIndex((prev) => (prev - 1 + PASSAGES.length) % PASSAGES.length);
  }, [stopPlayback]);

  const nextPassage = useCallback(() => {
    stopPlayback();
    setModelAudio(null);
    // A new passage has to be readable, so open the card again.
    setPassageCollapsed(false);
    setPassageIndex((prev) => (prev + 1) % PASSAGES.length);
  }, [stopPlayback]);

  const nextSentence = useCallback(() => {
    stopPlayback();
    setModelAudio(null);
    setSentenceIndex((prev) => (prev + 1) % SENTENCE_DRILLS.length);
  }, [stopPlayback]);

  const prevArticle = useCallback(() => {
    stopPlayback();
    setModelAudio(null);
    setArticleCollapsed(false);
    setArticleIndex((prev) => (prev - 1 + NEWS_ARTICLES.length) % NEWS_ARTICLES.length);
  }, [stopPlayback]);

  const nextArticle = useCallback(() => {
    stopPlayback();
    setModelAudio(null);
    // A new article has to be readable, so open the card again.
    setArticleCollapsed(false);
    setArticleIndex((prev) => (prev + 1) % NEWS_ARTICLES.length);
  }, [stopPlayback]);

  const goToSituation = useCallback(
    (index: number) => {
      stopPlayback();
      setModelAudio(null);
      const count = SITUATIONS.length;
      const next = ((Math.trunc(index) % count) + count) % count;
      setSituationIndex(next);
      const scene = situationAt(next);
      // Mid-call the scene has to change out loud, or the learner is left looking
      // at a new card with nothing to answer.
      if (statusRef.current !== "idle" && turnsRef.current.length > 0) {
        const turn: Turn = { id: uid(), role: "coach", text: scene.opening, at: Date.now() };
        setTurns((prev) => [...prev, turn]);
        if (settingsRef.current.autoPlay) void speakInto(turn.id, scene.opening);
      }
    },
    [speakInto, stopPlayback]
  );

  const nextSituation = useCallback(() => {
    goToSituation(situationIndex + 1);
  }, [goToSituation, situationIndex]);

  /** Load (or stop) the model reading for one card: the passage, the drill line, or a scene's opener. */
  const listenToModel = useCallback(
    async (key: ModelKey, text: string) => {
      if (modelAudio?.key === key) {
        stopPlayback();
        setModelAudio(null);
        return;
      }
      if (statusRef.current === "recording") return;
      setModelLoading(true);
      try {
        stopPlayback();
        const audio = await requestTts(text, settingsRef.current);
        if (!audio) {
          setToast("모범 음성을 불러오지 못했어요. OpenAI 키를 확인해 주세요.");
          return;
        }
        const url = trackUrl(URL.createObjectURL(base64ToBlob(audio.base64, audio.mime)));
        setModelAudio({ key, url });
        await playUrl(url);
      } catch {
        setToast("모범 음성을 불러오지 못했어요.");
      } finally {
        setModelLoading(false);
      }
    },
    [modelAudio, playUrl, requestTts, stopPlayback, trackUrl]
  );

  /* ── 사진 지문 읽기: 사진 → 영어 지문 ──────────────────────────────────── */

  const pickPhotoFile = useCallback(
    async (file: File) => {
      const s = settingsRef.current;
      setError(null);
      if (!s.openaiKey.trim() && !healthRef.current?.openaiServerKey) {
        setKeyMissing(true);
        setSettingsOpen(true);
        setError("사진에서 지문을 뽑으려면 OpenAI API 키가 필요해요. 설정에서 넣어 주세요.");
        return;
      }

      stopPlayback();
      setModelAudio(null);
      setPhotoBusy(true);
      try {
        // The phone makes the photo small enough to upload: 1600px long side, JPEG.
        const prepared = await prepareImageFile(file);
        const res = await fetch("/api/ocr", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...buildApiHeaders(s, { azure: false }),
          },
          body: JSON.stringify({ image: prepared.dataUrl }),
        });
        const data = (await res.json()) as {
          ok?: boolean;
          title?: string;
          text?: string;
          error?: string;
          message?: string;
        };

        if (!res.ok || !data.ok || !data.text?.trim()) {
          if (data.error === "missing_openai_key" || data.error === "invalid_openai_key") {
            setKeyMissing(true);
            setSettingsOpen(true);
          }
          setError(data.message || "사진에서 지문을 뽑지 못했어요. 다시 찍어서 올려 주세요.");
          return;
        }

        const text = data.text.trim();
        const page: PhotoPassage = {
          id: uid(),
          title: (data.title ?? "").trim() || titleFromText(text),
          text,
          createdAt: Date.now(),
        };
        setPhotoList((prev) => [page, ...prev].slice(0, MAX_PHOTOS));
        setPhotoIndex(0);
        setPhotoCollapsed(false);
        setToast("지문을 뽑았어요. 읽지 않을 줄은 ‘고치기’에서 지울 수 있어요.");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "사진을 올리지 못했어요. 다시 시도해 주세요."
        );
      } finally {
        setPhotoBusy(false);
      }
    },
    [stopPlayback]
  );

  const changePhotoText = useCallback(
    (text: string) => {
      if (!photo) return;
      const clean = text
        .replace(/[ \t]+/g, " ")
        .split("\n")
        .map((line) => line.trim())
        .join("\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();
      if (!clean) return;
      setPhotoList((prev) => prev.map((p) => (p.id === photo.id ? { ...p, text: clean } : p)));
      setToast("지문을 고쳤어요. 이 내용 그대로 읽고 피드백받아요.");
    },
    [photo]
  );

  const deletePhoto = useCallback(() => {
    if (!photo) return;
    stopPlayback();
    setModelAudio(null);
    setPhotoList((prev) => prev.filter((p) => p.id !== photo.id));
    setPhotoIndex(0);
    setPhotoCollapsed(false);
    setToast("지문을 지웠어요. 사진은 처음부터 저장되지 않아요.");
  }, [photo, stopPlayback]);

  const stepPhoto = useCallback(
    (delta: number) => {
      const count = photoList.length;
      if (count < 2) return;
      stopPlayback();
      setModelAudio(null);
      setPhotoCollapsed(false);
      setPhotoIndex((prev) => (((prev + delta) % count) + count) % count);
    },
    [photoList.length, stopPlayback]
  );

  const selectSavedPhoto = useCallback(
    (id: string) => {
      const at = photoList.findIndex((p) => p.id === id);
      if (at < 0) return;
      stopPlayback();
      setModelAudio(null);
      setPhotoIndex(at);
      setPhotoCollapsed(false);
    },
    [photoList, stopPlayback]
  );

  const previewVoice = useCallback(
    async (draft: AppSettings) => {
      const sample = "Here's how I sound. Tell me when you're ready, and we'll start the call.";
      const audio = await requestTts(sample, draft);
      if (!audio) {
        setToast("음성이 없어요. 먼저 OpenAI 키를 확인해 주세요.");
        return;
      }
      const url = trackUrl(URL.createObjectURL(base64ToBlob(audio.base64, audio.mime)));
      await playUrl(url);
    },
    [playUrl, requestTts, trackUrl]
  );

  const recheckPronunciation = useCallback(async (turn: Turn) => {
    const wav = wavByTurnRef.current.get(turn.id);
    if (!wav) {
      setToast("이 기기에 그 녹음이 남아 있지 않아요. 다시 읽으면 채점할 수 있어요.");
      return;
    }
    setRecheckBusyId(turn.id);
    try {
      const form = new FormData();
      form.append("audio", wav, "speech.wav");
      form.append("text", turn.referenceText ?? turn.text);
      form.append("miscue", turn.referenceText ? "true" : "false");
      const res = await fetch("/api/pronunciation", {
        method: "POST",
        headers: buildApiHeaders(settingsRef.current, { azure: true }),
        body: form,
      });
      const data = (await res.json()) as {
        ok?: boolean;
        assessment?: Turn["assessment"];
        message?: string;
      };
      if (!res.ok || !data.ok || !data.assessment) {
        setToast(data.message || "그 녹음을 채점하지 못했어요.");
        return;
      }
      setTurns((prev) =>
        prev.map((t) => (t.id === turn.id ? { ...t, assessment: data.assessment ?? null } : t))
      );
    } catch {
      setToast("발음 채점에 실패했어요. 다시 시도해 주세요.");
    } finally {
      setRecheckBusyId(null);
    }
  }, []);

  const clearSession = useCallback(() => {
    stopPlayback();
    discardCaptureRef.current = true;
    cleanupCapture();
    objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    objectUrlsRef.current = [];
    wavByTurnRef.current.clear();
    try {
      window.localStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignore */
    }
    setTurns([]);
    setCallSeconds(0);
    setRecSeconds(0);
    setModelAudio(null);
    setStatusSafe("idle");
  }, [cleanupCapture, setStatusSafe, stopPlayback]);

  /* ── 7번 피드백 모음집: 복습 표시·개별 삭제·전체 비우기 ─────────────── */

  const toggleLibraryDone = useCallback((id: string) => {
    setLibraryItems((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  }, []);

  const deleteLibraryItem = useCallback((id: string) => {
    setLibraryItems((prev) => prev.filter((it) => it.id !== id));
  }, []);

  const clearLibrary = useCallback(() => {
    // 비운 모음집이 다음 턴에 세션 기록에서 되살아나지 않도록 워터마크를 지금으로 옮긴다.
    feedbackMarkRef.current = Date.now();
    setLibraryItems([]);
  }, []);

  const selectScenario = useCallback(
    (id: ScenarioId, topic: string) => {
      stopPlayback();
      setModelAudio(null);
      setSettings((prev) => ({ ...prev, scenarioId: id, customTopic: topic }));
      // The reading card has to be open before they can read it.
      if (id === "read_aloud") setPassageCollapsed(false);
      if (id === "news-read") setArticleCollapsed(false);
      if (id === "photo-read") setPhotoCollapsed(false);
    },
    [stopPlayback]
  );

  useEffect(() => {
    return () => {
      cleanupCapture();
      objectUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [cleanupCapture]);

  const scenario = getScenario(settings.scenarioId);
  const statusLine = readAloud
    ? READ_ALOUD_STATUS[status]
    : repeatMode
      ? REPEAT_STATUS[status]
      : situationMode
        ? SITUATION_STATUS[status]
        : newsMode
          ? NEWS_STATUS[status]
          : photoMode
            ? PHOTO_STATUS[status]
            : STATUS_LINE[status];
  const azureAvailable =
    settings.azureEnabled && (!!settings.azureKey.trim() || !!health?.azureServerKey);
  const needsKey = hydrated && !settings.openaiKey.trim() && health !== null && !health.openaiServerKey;

  const stats = useMemo(() => {
    const userTurns = turns.filter((t) => t.role === "user");
    return {
      userTurns: userTurns.length,
      words: userTurns.reduce((sum, t) => sum + countWords(t.text), 0),
    };
  }, [turns]);

  const showHero = turns.length === 0;

  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col">
      {/* header */}
      <header className="flex items-center justify-between px-4 pt-safe">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
            <WaveLogo className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[13.5px] font-semibold leading-none tracking-tight text-white">Echo</p>
            <p className="mt-1 text-[9.5px] uppercase tracking-[0.12em] text-white/30">전화 영어 코치</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setLibraryOpen(true)}
            aria-label="피드백 모음집"
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/55 active:scale-95"
          >
            <LibraryIcon className="h-4 w-4" />
            {libraryItems.length > 0 ? (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-aqua px-1 text-[8.5px] font-bold tabular-nums text-ink-950">
                {libraryItems.length > 99 ? "99+" : libraryItems.length}
              </span>
            ) : null}
          </button>
          <button
            type="button"
            onClick={() => setReviewOpen(true)}
            aria-label="세션 리뷰"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/55 active:scale-95"
          >
            <HistoryIcon className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="설정"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/55 active:scale-95"
          >
            <GearIcon className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* call card */}
      <div className="px-4 pt-3.5">
        <div className="glass px-4 py-3.5">
          <div className="flex items-center gap-3">
            <CoachAvatar status={status} size={52} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="truncate text-[14px] font-semibold text-white/95">{scenario.label}</p>
                {status !== "idle" ? (
                  <span className="flex items-center gap-1 rounded-full bg-mint/10 px-1.5 py-[1px] text-[8.5px] font-semibold uppercase tracking-[0.12em] text-mint">
                    <span className="h-1 w-1 animate-pulse rounded-full bg-mint" />
                    통화 중
                  </span>
                ) : null}
              </div>
              <p className="mt-0.5 truncate text-[11.5px] text-white/45">{statusLine}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-mono text-[20px] font-medium leading-none tabular-nums text-white/90">
                {formatClock(callSeconds)}
              </p>
              <p className="mt-1 text-[9px] uppercase tracking-[0.14em] text-white/30">
                {settings.voice} · {settings.speed.toFixed(2)}×
              </p>
            </div>
          </div>
          <AudioVisualizer levelRef={levelRef} status={status} className="mt-2.5" />
        </div>
      </div>

      {/* notices */}
      {!secureContext ? (
        <div className="mx-4 mt-3 rounded-2xl border border-amber/25 bg-amber/[0.08] px-3.5 py-2.5 text-[11.5px] leading-relaxed text-amber/90">
          마이크는 HTTPS(또는 localhost)에서만 쓸 수 있어요. 배포된 Vercel 주소로 열어 주세요. 아이폰
          Safari는 http 주소에서 녹음을 막아요.
        </div>
      ) : null}

      {needsKey ? (
        <div className="mx-4 mt-3 flex items-start gap-2.5 rounded-2xl border border-aqua/25 bg-aqua/[0.07] px-3.5 py-3">
          <SparkIcon className="mt-0.5 h-4 w-4 shrink-0 text-aqua" />
          <div className="min-w-0 flex-1">
            <p className="text-[12px] font-medium text-white/85">OpenAI API 키를 넣어 주세요</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-white/45">
              키는 이 브라우저에만 저장돼요. 한 번 붙여 넣으면 바로 코치를 쓸 수 있어요.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            className="shrink-0 rounded-full bg-aqua px-3 py-1.5 text-[11px] font-semibold text-ink-950"
          >
            넣기
          </button>
        </div>
      ) : null}

      {error ? (
        <div className="mx-4 mt-3 flex items-start gap-2 rounded-2xl border border-coral/25 bg-coral/[0.08] px-3.5 py-2.5">
          <p className="flex-1 text-[11.5px] leading-relaxed text-coral/90">{error}</p>
          <button
            type="button"
            onClick={() => setError(null)}
            aria-label="닫기"
            className="mt-0.5 text-coral/60"
          >
            <XIcon className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : null}

      {/* the material for the chosen mode — stays on screen while the mic is open */}
      {readAloud ? (
        <div className="px-4 pt-3">
          <PassageCard
            passage={passage}
            index={passageIndex}
            total={PASSAGES.length}
            collapsed={passageCollapsed}
            onToggle={() => setPassageCollapsed((v) => !v)}
            onPrev={prevPassage}
            onNext={nextPassage}
            onListen={() => void listenToModel("passage", passageText(passage))}
            loading={modelLoading}
            playing={modelAudio?.key === "passage"}
            disabled={status === "recording" || status === "processing"}
          />
        </div>
      ) : null}

      {repeatMode ? (
        <div className="px-4 pt-3">
          <SentenceCard
            drill={drill}
            index={sentenceIndex}
            total={SENTENCE_DRILLS.length}
            onNext={nextSentence}
            onListen={() => void listenToModel("sentence", drill.text)}
            loading={modelLoading}
            playing={modelAudio?.key === "sentence"}
            disabled={status === "recording" || status === "processing"}
          />
        </div>
      ) : null}

      {situationMode ? (
        <div className="px-4 pt-3">
          <SituationCard
            situation={situation}
            onSelect={goToSituation}
            onNext={nextSituation}
            onListen={() => void listenToModel("situation", situation.opening)}
            loading={modelLoading}
            playing={modelAudio?.key === "situation"}
            disabled={status === "recording" || status === "processing"}
          />
        </div>
      ) : null}

      {newsMode ? (
        <div className="px-4 pt-3">
          <ArticleCard
            article={article}
            index={articleIndex}
            total={NEWS_ARTICLES.length}
            collapsed={articleCollapsed}
            onToggle={() => setArticleCollapsed((v) => !v)}
            onPrev={prevArticle}
            onNext={nextArticle}
            onListen={() => void listenToModel("article", articleText(article))}
            loading={modelLoading}
            playing={modelAudio?.key === "article"}
            disabled={status === "recording" || status === "processing"}
          />
        </div>
      ) : null}

      {photoMode ? (
        <div className="px-4 pt-3">
          <PhotoCard
            passage={photo}
            index={photoCursor}
            total={photoList.length}
            saved={photoList}
            collapsed={photoCollapsed}
            onToggle={() => setPhotoCollapsed((v) => !v)}
            onExpand={() => setPhotoCollapsed(false)}
            onPrev={() => stepPhoto(-1)}
            onNext={() => stepPhoto(1)}
            onListen={() => {
              if (photo) void listenToModel("photo", photoText(photo));
            }}
            onPickFile={(file) => void pickPhotoFile(file)}
            onChangeText={changePhotoText}
            onDelete={deletePhoto}
            onSelectSaved={selectSavedPhoto}
            loading={modelLoading}
            playing={modelAudio?.key === "photo"}
            busy={photoBusy}
            disabled={status === "recording" || status === "processing"}
          />
        </div>
      ) : null}

      {/* transcript */}
      <main
        ref={scrollRef}
        className="no-scrollbar min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 pt-4"
      >
        {showHero ? (
          <div className="animate-fade">
            {readAloud || repeatMode || situationMode || newsMode || photoMode ? null : (
              <div className="flex flex-col items-center text-center">
                <CoachAvatar status="ready" size={58} live={false} />
                <h1 className="mt-3 text-[21px] font-semibold leading-tight tracking-tight text-white">
                  말하면, 바로 교정받고
                  <br />
                  <span className="bg-gradient-to-r from-aqua via-sky to-violet bg-clip-text text-transparent">
                    여섯 가지로 연습하기
                  </span>
                </h1>
                <p className="mt-1.5 max-w-[300px] text-[11.5px] leading-relaxed text-white/45">
                  고를 것도, 혼자 말을 꺼낼 일도 없어요. 어떤 모드든 코치가 먼저 말을 걸고,
                  받은 피드백은 7번 모음집에 차곡차곡 쌓여요.
                </p>
              </div>
            )}

            <div className="mt-3 grid w-full grid-cols-2 gap-2">
              {SCENARIOS.map((s, i) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => selectScenario(s.id, settings.customTopic)}
                  className={`flex flex-col items-start rounded-xl border px-2.5 py-2 text-left transition ${
                    SCENARIOS.length % 2 === 1 && i === SCENARIOS.length - 1 ? "col-span-2" : ""
                  } ${
                    settings.scenarioId === s.id
                      ? "border-aqua/40 bg-aqua/[0.08]"
                      : "border-white/[0.08] bg-white/[0.03] active:scale-[0.99]"
                  }`}
                >
                  <span className="flex w-full items-center gap-1.5">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full text-[9px] font-bold tabular-nums ${
                        settings.scenarioId === s.id
                          ? "bg-aqua text-ink-950"
                          : "bg-white/10 text-white/50"
                      }`}
                    >
                      {i + 1}
                    </span>
                    <span className="text-[13px]">{s.emoji}</span>
                    <span
                      className={`truncate text-[12px] font-semibold leading-tight ${
                        settings.scenarioId === s.id ? "text-aqua" : "text-white/80"
                      }`}
                    >
                      {s.short}
                    </span>
                  </span>
                  <span className="mt-1 truncate text-[9.5px] leading-tight text-white/35">
                    {s.hint}
                  </span>
                </button>
              ))}

              {/* 7번: 연습이 아니라, 지금까지 받은 피드백을 모아 보는 곳 */}
              <button
                type="button"
                onClick={() => setLibraryOpen(true)}
                className="col-span-2 flex items-center gap-2 rounded-xl border border-aqua/25 bg-gradient-to-r from-aqua/[0.1] via-sky/[0.05] to-violet/[0.08] px-2.5 py-2 text-left transition active:scale-[0.99]"
              >
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-aqua/80 text-[9px] font-bold tabular-nums text-ink-950">
                  7
                </span>
                <span className="text-[13px]">🗂️</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-1.5">
                    <span className="truncate text-[12px] font-semibold leading-tight text-white/85">
                      피드백 모음집
                    </span>
                    {libraryItems.length > 0 ? (
                      <span className="shrink-0 rounded-full bg-aqua/15 px-1.5 py-[1px] text-[9px] font-semibold tabular-nums text-aqua">
                        {libraryItems.length}개
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-1 block truncate text-[9.5px] leading-tight text-white/35">
                    코치가 짚어 준 발음·표현·억양 다시 보기
                  </span>
                </span>
                <ChevronRightIcon className="h-3.5 w-3.5 shrink-0 text-aqua/60" />
              </button>
            </div>

            {settings.scenarioId === "free-talk" ? (
              <div className="mt-2.5 rounded-2xl border border-aqua/20 bg-aqua/[0.05] px-3 py-2.5 text-left">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-aqua/80">
                    코치의 첫마디
                  </p>
                  <button
                    type="button"
                    onClick={() => setOpenerIndex((i) => i + 1)}
                    className="shrink-0 text-[10px] text-white/45 active:scale-95"
                  >
                    다른 질문 ↻
                  </button>
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-white/90">“{opener}”</p>
                <input
                  value={settings.customTopic}
                  onChange={(e) =>
                    setSettings((prev) => ({ ...prev, customTopic: e.target.value }))
                  }
                  maxLength={120}
                  placeholder="다뤄 보고 싶은 주제 (선택)"
                  className="input mt-2 text-[12px]"
                />
              </div>
            ) : (
              <p className="mt-2.5 text-[11px] leading-relaxed text-white/40">
                {settings.scenarioId === "read_aloud"
                  ? "위 지문을 소리 내어 읽으면 단어 하나하나 대조해서 짚어 드려요."
                  : settings.scenarioId === "repeat_sentence"
                    ? "위 문장을 들어 보고 그대로 따라 읽으면 그 한 문장만 집중해서 봐 드려요."
                    : settings.scenarioId === "news-read"
                      ? "위 기사를 소리 내어 읽으면 원문과 다른 곳, 숫자·경제 용어 발음을 짚어 드려요."
                      : settings.scenarioId === "photo-read"
                        ? "위 사진에서 뽑은 지문을 소리 내어 읽으면 단어 하나하나 대조해서 짚어 드려요."
                        : "위 상황에 맞게 대답하면 코치가 상대역으로 받아 줘요."}
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                unlockAudio();
                void startCall(true);
              }}
              disabled={photoMode && !photo}
              className="btn-primary mt-2.5 w-full py-3 text-[14.5px]"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink-950/15">
                <PlayIcon className="h-2.5 w-2.5" />
              </span>
              {settings.scenarioId === "read_aloud"
                ? "지문 읽기 시작"
                : settings.scenarioId === "repeat_sentence"
                  ? "따라 읽기 시작"
                  : settings.scenarioId === "situation"
                    ? "상황 시작"
                    : settings.scenarioId === "news-read"
                      ? "기사 읽기 시작"
                      : settings.scenarioId === "photo-read"
                        ? photo
                          ? "지문 읽기 시작"
                          : "먼저 사진을 올려 주세요"
                        : "코치가 먼저 말 걸기"}
            </button>
          </div>
        ) : (
          <div className="space-y-3.5">
            {turns.length === 0 && (readAloud || newsMode || photoMode) ? (
              <div className="rounded-2xl border border-white/[0.07] bg-white/[0.025] px-3.5 py-3 text-center animate-fade">
                <p className="text-[12px] leading-relaxed text-white/45">
                  {newsMode
                    ? "위 기사를 소리 내어 읽어 보세요. 마이크를 눌러 시작하고, 다 읽으면 다시 누르세요. 원문과 다른 곳과 숫자·경제 용어 발음을 짚어 드릴게요."
                    : photoMode
                      ? "위 사진에서 뽑은 지문을 소리 내어 읽어 보세요. 마이크를 눌러 시작하고, 다 읽으면 다시 누르세요. 지문과 다른 곳을 단어 하나하나 짚어 드릴게요."
                      : "위 지문을 소리 내어 읽어 보세요. 마이크를 눌러 시작하고, 다 읽으면 다시 누르세요. 단어 하나하나 지문과 대조해서 어긋한 곳을 짚어 드릴게요."}
                </p>
              </div>
            ) : null}

            {turns.map((turn) =>
              turn.role === "coach" ? (
                <div key={turn.id} className="flex items-start gap-2.5 animate-rise">
                  <div className="mt-0.5 h-7 w-7 shrink-0 rounded-full bg-gradient-to-br from-aqua via-sky to-violet p-[1px]">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-ink-900">
                      <WaveLogo className="h-4 w-4" />
                    </div>
                  </div>
                  <div className="max-w-[85%] rounded-2xl rounded-tl-md border border-white/[0.07] bg-white/[0.05] px-3.5 py-2.5">
                    <p className="whitespace-pre-wrap text-[14.5px] leading-relaxed text-white/90">
                      {turn.text}
                    </p>
                    <div className="mt-1.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          turn.audioUrl ? playUrl(turn.audioUrl, turn.id) : playPhrase(turn.text)
                        }
                        className="flex items-center gap-1 text-[10.5px] text-white/40 active:scale-95"
                      >
                        {turn.audioUrl ? (
                          <PlayIcon className="h-2.5 w-2.5" />
                        ) : (
                          <VolumeIcon className="h-3 w-3" />
                        )}
                        {turn.playBlocked ? "눌러서 듣기" : "다시 듣기"}
                      </button>
                      <span className="text-[9.5px] text-white/20">
                        {new Date(turn.at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div key={turn.id} className="flex flex-col items-end animate-rise">
                  <div className="max-w-[88%] rounded-2xl rounded-tr-md border border-aqua/20 bg-gradient-to-br from-aqua/[0.16] to-sky/[0.09] px-3.5 py-2.5">
                    <p className="whitespace-pre-wrap text-[14.5px] leading-relaxed text-white/95">
                      {turn.text}
                    </p>
                    <div className="mt-1 flex items-center justify-end gap-2 text-[9.5px] text-white/35">
                      {turn.durationSec ? <span>{formatDuration(turn.durationSec)}</span> : null}
                      <span>
                        {new Date(turn.at).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                  <div
                    className="w-full max-w-[94%]"
                    ref={turn.id === openFeedbackId ? feedbackAnchorRef : undefined}
                  >
                    <FeedbackCard
                      turn={turn}
                      open={turn.id === openFeedbackId}
                      onToggle={() =>
                        setOpenFeedbackId((prev) => (prev === turn.id ? null : turn.id))
                      }
                      onPlayPhrase={playPhrase}
                      onRecheck={() => void recheckPronunciation(turn)}
                      recheckBusy={recheckBusyId === turn.id}
                      azureAvailable={azureAvailable}
                    />
                  </div>
                </div>
              )
            )}

            {status === "processing" ? (
              <div className="flex items-center gap-2.5 animate-fade">
                <div className="h-7 w-7 shrink-0 rounded-full bg-gradient-to-br from-aqua via-sky to-violet p-[1px]">
                  <div className="flex h-full w-full items-center justify-center rounded-full bg-ink-900">
                    <WaveLogo className="h-4 w-4" />
                  </div>
                </div>
                <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-md border border-white/[0.07] bg-white/[0.05] px-3.5 py-3">
                  {[0, 1, 2].map((i) => (
                    <span
                      key={i}
                      className="h-1.5 w-1.5 rounded-full bg-white/50 animate-bounce"
                      style={{ animationDelay: `${i * 0.12}s`, animationDuration: "0.9s" }}
                    />
                  ))}
                  <span className="ml-1 text-[11px] text-white/40">받아쓰고 피드백 준비 중</span>
                </div>
              </div>
            ) : null}

            <div className="h-1" />
          </div>
        )}
      </main>

      {/* controls */}
      <footer className="relative border-t border-white/[0.06] bg-ink-950/60 px-4 pt-3 backdrop-blur-xl safe-bottom">
        <div className="mb-2 flex h-4 items-center justify-center gap-2 text-[10.5px] text-white/40">
          {status === "recording" ? (
            <span className="flex items-center gap-1.5 font-medium text-coral">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-coral" />
              REC {formatClock(recSeconds)}
            </span>
          ) : (
            <span>{HINTS[status]}</span>
          )}
          {stats.userTurns > 0 ? (
            <span className="text-white/20">
              · {stats.userTurns}번 발화, {stats.words}단어
            </span>
          ) : null}
        </div>

        <div className="flex items-center justify-between gap-2 pb-1">
          <button
            type="button"
            onClick={() => setScenarioOpen(true)}
            aria-label="시나리오 바꾸기"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-base active:scale-95"
          >
            {scenario.emoji}
          </button>

          <MicButton
            status={status}
            onClick={toggleMic}
            disabled={status === "processing"}
          />

          {status === "idle" ? (
            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              aria-label="목소리와 속도"
              className="flex h-11 w-11 flex-col items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-[8px] font-semibold uppercase tracking-wider text-white/45 active:scale-95"
            >
              <span className="text-[11px] font-mono normal-case tracking-normal text-white/70">
                {settings.speed.toFixed(1)}×
              </span>
              속도
            </button>
          ) : (
            <button
              type="button"
              onClick={endCall}
              aria-label="통화 종료"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-coral/30 bg-coral/10 text-coral active:scale-95"
            >
              <PhoneOffIcon className="h-[18px] w-[18px]" />
            </button>
          )}
        </div>
      </footer>

      {toast ? (
        <div className="pointer-events-none fixed bottom-[150px] left-1/2 z-40 -translate-x-1/2 rounded-full border border-white/10 bg-ink-800/95 px-4 py-2 text-[11.5px] text-white/80 shadow-card backdrop-blur animate-fade">
          {toast}
        </div>
      ) : null}

      <audio
        ref={audioRef}
        preload="auto"
        playsInline
        onEnded={() => {
          setModelAudio(null);
          if (statusRef.current === "speaking") setStatusSafe("ready");
        }}
        onError={() => {
          if (statusRef.current === "speaking") setStatusSafe("ready");
        }}
        className="hidden"
      />

      <SettingsSheet
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSave={(next) => {
          setSettings(next);
          settingsRef.current = next;
          setKeyMissing(false);
        }}
        onReset={() => {
          setSettings(DEFAULT_SETTINGS);
          settingsRef.current = DEFAULT_SETTINGS;
        }}
        health={health}
        onPreviewVoice={previewVoice}
        onClearSession={() => {
          clearSession();
          setSettingsOpen(false);
        }}
      />

      <ScenarioSheet
        open={scenarioOpen}
        onClose={() => setScenarioOpen(false)}
        scenarioId={settings.scenarioId}
        topic={settings.customTopic}
        onSelect={selectScenario}
      />

      <FeedbackLibrary
        open={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        items={libraryItems}
        onToggleDone={toggleLibraryDone}
        onDelete={deleteLibraryItem}
        onClearAll={clearLibrary}
        onPlay={(text) => void playPhrase(text)}
      />

      <ReviewSheet
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        turns={turns}
        callSeconds={callSeconds}
        onClear={clearSession}
      />
    </div>
  );
}
