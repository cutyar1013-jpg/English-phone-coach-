import { NextResponse } from "next/server";
import { UpstreamError, resolveOpenAIKey, synthesizeSpeech } from "@/lib/openai";
import { clamp } from "@/lib/format";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store, no-cache, must-revalidate" };

interface TtsBody {
  text?: string;
  voice?: string;
  speed?: number;
  model?: string;
}

/** "Play native model" — turns any phrase into native-sounding audio. */
export async function POST(req: Request) {
  try {
    const apiKey = resolveOpenAIKey(req);
    if (!apiKey) {
      return NextResponse.json(
        {
          ok: false,
          error: "missing_openai_key",
          message: "원어민 음성을 들으려면 설정에서 OpenAI API 키를 넣어 주세요.",
        },
        { status: 401, headers: NO_STORE }
      );
    }

    const body = (await req.json()) as TtsBody;
    const text = (body.text ?? "").trim();
    if (!text) {
      return NextResponse.json(
        { ok: false, error: "empty_text", message: "읽을 문장이 없어요." },
        { status: 400, headers: NO_STORE }
      );
    }

    const speech = await synthesizeSpeech({
      apiKey,
      text: text.slice(0, 1200),
      voice: body.voice?.trim() || "nova",
      speed: clamp(typeof body.speed === "number" ? body.speed : 1, 0.5, 2),
      model: body.model?.trim() || process.env.OPENAI_TTS_MODEL || "tts-1",
    });

    return NextResponse.json(
      { ok: true, audioBase64: speech.base64, audioMime: speech.mime },
      { headers: NO_STORE }
    );
  } catch (err) {
    const status = err instanceof UpstreamError ? err.status : 500;
    return NextResponse.json(
      {
        ok: false,
        error: "tts_failed",
        message: err instanceof Error ? err.message : "음성을 만들지 못했어요.",
      },
      { status, headers: NO_STORE }
    );
  }
}
