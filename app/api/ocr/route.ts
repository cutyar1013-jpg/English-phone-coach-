import { NextResponse } from "next/server";
import { UpstreamError, extractPassageFromImage, resolveOpenAIKey } from "@/lib/openai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

const NO_STORE = { "Cache-Control": "no-store, no-cache, must-revalidate" };

/**
 * The iPhone photos are resized in the browser before they get here, so a
 * legitimate request is a few hundred KB. This ceiling keeps a stray original
 * photo out of the 4.5MB serverless body limit.
 */
const MAX_IMAGE_CHARS = 4_200_000;

function fail(status: number, error: string, message: string) {
  return NextResponse.json({ ok: false, error, message }, { status, headers: NO_STORE });
}

interface OcrBody {
  image?: string;
  model?: string;
}

/**
 * 사진 지문 읽기 — a photo of class material in, the English reading passage out.
 * The image is sent as a data URL in JSON, so the BYOK key travels in the same
 * `x-openai-key` header every other route uses (server env key as fallback).
 */
export async function POST(req: Request) {
  const started = Date.now();
  try {
    const apiKey = resolveOpenAIKey(req);
    if (!apiKey) {
      return fail(
        401,
        "missing_openai_key",
        "사진에서 지문을 뽑으려면 OpenAI API 키가 필요해요. 설정에서 넣어 주세요."
      );
    }

    let body: OcrBody = {};
    try {
      body = (await req.json()) as OcrBody;
    } catch {
      return fail(400, "invalid_body", "요청을 읽지 못했어요. 사진을 다시 올려 주세요.");
    }

    const image = (body.image ?? "").trim();
    if (!image.startsWith("data:image/") || !image.includes(";base64,")) {
      return fail(400, "invalid_image", "사진을 읽지 못했어요. 사진을 다시 올려 주세요.");
    }
    if (image.length > MAX_IMAGE_CHARS) {
      return fail(
        413,
        "image_too_large",
        "사진이 너무 커요. 페이지 전체가 나오게 다시 찍거나, 화면을 캡처해서 올려 주세요."
      );
    }

    const model = body.model?.trim() || process.env.OPENAI_VISION_MODEL?.trim() || "gpt-4o";
    let extracted;
    try {
      extracted = await extractPassageFromImage({ apiKey, imageDataUrl: image, model });
    } catch (err) {
      // A key without access to the big vision model should still be able to read
      // the page, so fall back once to the mini vision model.
      if (err instanceof UpstreamError && err.status === 404 && model !== "gpt-4o-mini") {
        extracted = await extractPassageFromImage({
          apiKey,
          imageDataUrl: image,
          model: "gpt-4o-mini",
        });
      } else {
        throw err;
      }
    }

    if (!extracted.text) {
      return fail(
        422,
        "no_english",
        "사진에서 영어 지문을 찾지 못했어요. 지문이 크고 반듯하게 나오게 다시 찍어 주세요."
      );
    }

    return NextResponse.json(
      { ok: true, title: extracted.title, text: extracted.text, model: extracted.model },
      {
        headers: {
          ...NO_STORE,
          "X-Timing-Ms": String(Date.now() - started),
          "X-Model": extracted.model,
        },
      }
    );
  } catch (err) {
    if (err instanceof UpstreamError) {
      const status = err.status === 401 || err.status === 403 ? 401 : err.status;
      return fail(
        status,
        status === 401 ? "invalid_openai_key" : "upstream_error",
        status === 401
          ? "OpenAI 키가 거부됐어요. 설정에서 키를 다시 확인해 주세요."
          : err.message || "사진을 읽는 중에 문제가 생겼어요. 잠시 뒤 다시 시도해 주세요."
      );
    }
    const message = err instanceof Error ? err.message : "사진에서 지문을 뽑지 못했어요.";
    return fail(500, "server_error", message);
  }
}
