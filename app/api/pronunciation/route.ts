import { NextResponse } from "next/server";
import { assessPronunciation } from "@/lib/azure";
import { UpstreamError, resolveAzure } from "@/lib/openai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const NO_STORE = { "Cache-Control": "no-store, no-cache, must-revalidate" };

/**
 * Optional Azure Speech Pronunciation Assessment.
 *
 * POST multipart/form-data
 *   audio: 16 kHz mono PCM WAV (the client converts MediaRecorder output)
 *   text:  the reference transcript to score against
 * Headers: x-azure-key / x-azure-region (or server-side AZURE_SPEECH_KEY / _REGION)
 */
export async function POST(req: Request) {
  try {
    const { key, region } = resolveAzure(req);
    if (!key || !region) {
      return NextResponse.json(
        {
          ok: false,
          error: "missing_azure_config",
          message: "발음 채점을 쓰려면 설정에서 Azure Speech 키와 지역을 넣어 주세요.",
        },
        { status: 400, headers: NO_STORE }
      );
    }

    const form = await req.formData();
    const audio = form.get("audio");
    const text = String(form.get("text") ?? "").slice(0, 4000);
    const miscue = String(form.get("miscue") ?? "") === "true";

    if (!(audio instanceof File) || audio.size === 0) {
      return NextResponse.json(
        { ok: false, error: "missing_audio", message: "WAV 오디오가 없었어요." },
        { status: 400, headers: NO_STORE }
      );
    }
    if (!(audio.type || "").includes("wav")) {
      return NextResponse.json(
        {
          ok: false,
          error: "unsupported_format",
          message: "Azure 채점에는 16kHz 모노 WAV가 필요해요. Azure를 끄거나, 켠 상태에서 다시 녹음해 주세요.",
        },
        { status: 415, headers: NO_STORE }
      );
    }

    const wav = Buffer.from(await audio.arrayBuffer());
    const assessment = await assessPronunciation({ key, region, wav, referenceText: text, miscue });

    return NextResponse.json({ ok: true, assessment }, { headers: NO_STORE });
  } catch (err) {
    const status = err instanceof UpstreamError ? err.status : 500;
    return NextResponse.json(
      {
        ok: false,
        error: "pronunciation_failed",
        message: err instanceof Error ? err.message : "발음 채점에 실패했어요.",
      },
      { status, headers: NO_STORE }
    );
  }
}
