import { NextResponse } from "next/server";
import { assessPronunciation } from "@/lib/azure";
import {
  UpstreamError,
  extensionForMime,
  generateCoaching,
  resolveAzure,
  resolveOpenAIKey,
  synthesizeSpeech,
  transcribeAudio,
} from "@/lib/openai";
import { buildSystemPrompt, buildUserTurnContent, transcriptHint } from "@/lib/prompts";
import { getScenario } from "@/lib/scenarios";
import { getSituation } from "@/lib/situations";
import { EMPTY_FEEDBACK } from "@/lib/types";
import type {
  CoachFeedback,
  CoachPayload,
  CoachResponse,
  PronunciationAssessment,
  ReferenceKind,
} from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const NO_STORE = { "Cache-Control": "no-store, no-cache, must-revalidate" };

function fail(status: number, error: string, message: string) {
  return NextResponse.json({ ok: false, error, message }, { status, headers: NO_STORE });
}

function sanitizeHistory(input: unknown): { role: "user" | "assistant"; content: string }[] {
  if (!Array.isArray(input)) return [];
  return input
    .filter(
      (m): m is { role: "user" | "assistant"; content: string } =>
        !!m &&
        typeof m === "object" &&
        (m as { role?: unknown }).role !== undefined &&
        ((m as { role: string }).role === "user" || (m as { role: string }).role === "assistant") &&
        typeof (m as { content?: unknown }).content === "string"
    )
    .map((m) => ({ role: m.role, content: m.content.slice(0, 2000) }))
    .slice(-12);
}

export async function POST(req: Request) {
  const started = Date.now();
  try {
    const apiKey = resolveOpenAIKey(req);
    if (!apiKey) {
      return fail(
        401,
        "missing_openai_key",
        "OpenAI API 키가 아직 없어요. 설정에서 넣거나 서버에 OPENAI_API_KEY를 설정해 주세요."
      );
    }

    const form = await req.formData();
    const audio = form.get("audio");
    if (!(audio instanceof File) || audio.size === 0) {
      return fail(400, "missing_audio", "요청에 오디오가 없었어요.");
    }
    if (audio.size < 1200) {
      return fail(400, "too_short", "녹음이 너무 짧았어요. 조금 더 길게 말하고 다시 눌러 주세요.");
    }

    let payload: Partial<CoachPayload> = {};
    try {
      payload = JSON.parse(String(form.get("payload") ?? "{}")) as Partial<CoachPayload>;
    } catch {
      payload = {};
    }

    const scenario = getScenario(payload.scenarioId ?? "free-talk");
    const topic = (payload.topic ?? "").slice(0, 300);
    const history = sanitizeHistory(payload.history);
    // The printed text the learner was reading — a literature excerpt (Read Aloud),
    // one model line (Sentence Repeat), a CNBC article (경제 기사 읽기) or the passage
    // pulled out of her own class material (사진 지문 읽기). Only trusted for those
    // modes, trimmed hard, and never fed to Whisper as a prompt.
    const referenceKind: ReferenceKind | null =
      scenario.id === "read_aloud"
        ? "passage"
        : scenario.id === "repeat_sentence"
          ? "sentence"
          : scenario.id === "news-read"
            ? "article"
            : scenario.id === "photo-read"
              ? "photo"
              : null;
    const referenceText =
      referenceKind && typeof payload.referenceText === "string"
        ? payload.referenceText
            .replace(/[ \t]+/g, " ")
            .replace(/\n{3,}/g, "\n\n")
            .trim()
            .slice(0, referenceKind === "sentence" ? 600 : 4000)
        : "";
    // 상황별 실전 대화: which scene the coach should play, from our own list.
    const situation = scenario.id === "situation" ? getSituation(payload.situationId) : null;
    const textModel = payload.models?.text?.trim() || process.env.OPENAI_TEXT_MODEL || "gpt-4o";
    const transcribeModel =
      payload.models?.transcribe?.trim() || process.env.OPENAI_TRANSCRIBE_MODEL || "whisper-1";
    const ttsModel = payload.models?.tts?.trim() || process.env.OPENAI_TTS_MODEL || "tts-1";
    const voice = payload.voice?.trim() || "nova";
    const speed = typeof payload.speed === "number" ? payload.speed : 1;
    const durationSec = typeof payload.durationSec === "number" ? payload.durationSec : 0;

    const bytes = Buffer.from(await audio.arrayBuffer());
    const mime = audio.type || "audio/webm";
    const warnings: string[] = [];

    // 1) Transcribe (Whisper / gpt-4o-transcribe)
    const transcript = await transcribeAudio({
      apiKey,
      bytes,
      mime,
      model: transcribeModel,
      hint: transcriptHint(scenario.id),
    });

    if (!transcript) {
      const empty: CoachResponse = {
        ok: true,
        transcript: "",
        reply: "",
        feedback: EMPTY_FEEDBACK,
        assessment: null,
        audioBase64: null,
        audioMime: "audio/mpeg",
        warnings: ["Nothing was heard in that clip."],
        emptySpeech: true,
      };
      return NextResponse.json(empty, { headers: NO_STORE });
    }

    // 2) Coach reply + feedback, and (optionally) Azure pronunciation scoring in parallel
    const azure = resolveAzure(req);
    const azureWanted = payload.azure?.enabled !== false && !!azure.key && !!azure.region;
    const isWav = mime.includes("wav");

    const coachingPromise = generateCoaching({
      apiKey,
      model: textModel,
      system: buildSystemPrompt(scenario, topic, referenceText, {
        referenceKind: referenceKind ?? undefined,
        situation,
      }),
      history,
      userContent: buildUserTurnContent(
        transcript,
        scenario.id,
        referenceText,
        referenceKind ?? undefined
      ),
    });

    const azurePromise: Promise<PronunciationAssessment | null> = (async () => {
      if (!azureWanted) return null;
      if (!isWav) {
        warnings.push("Pronunciation scoring skipped: the clip was not WAV.");
        return null;
      }
      try {
        return await assessPronunciation({
          key: azure.key,
          region: azure.region,
          wav: bytes,
          referenceText: referenceText || transcript,
          miscue: !!referenceText,
        });
      } catch (err) {
        warnings.push(
          `Azure pronunciation: ${err instanceof Error ? err.message : "assessment failed"}`
        );
        return null;
      }
    })();

    const [coaching, assessment] = await Promise.all([coachingPromise, azurePromise]);

    // 3) Native voice for the reply (non-fatal if it fails)
    let audioBase64: string | null = null;
    let audioMime = "audio/mpeg";
    try {
      const speech = await synthesizeSpeech({
        apiKey,
        text: coaching.reply,
        voice,
        speed,
        model: ttsModel,
      });
      audioBase64 = speech.base64;
      audioMime = speech.mime;
    } catch (err) {
      warnings.push(`Voice: ${err instanceof Error ? err.message : "TTS failed"}`);
    }

    const feedback: CoachFeedback = coaching.feedback ?? EMPTY_FEEDBACK;

    const body: CoachResponse = {
      ok: true,
      transcript,
      reply: coaching.reply,
      feedback,
      assessment,
      audioBase64,
      audioMime,
      warnings,
    };

    return NextResponse.json(body, {
      headers: {
        ...NO_STORE,
        "X-Timing-Ms": String(Date.now() - started),
        "X-Models": `${textModel}|${transcribeModel}|${ttsModel}`,
      },
    });
  } catch (err) {
    if (err instanceof UpstreamError) {
      const status = err.status === 401 || err.status === 403 ? 401 : err.status;
      return fail(
        status,
        status === 401 ? "invalid_openai_key" : "upstream_error",
        err.message || "모델 쪽에서 오류가 났어요. 잠시 뒤 다시 시도해 주세요."
      );
    }
    const message = err instanceof Error ? err.message : "서버에서 예상치 못한 오류가 났어요.";
    return fail(500, "server_error", message);
  }
}
