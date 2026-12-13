/**
 * 사진 지문 읽기 — prepare an iPhone photo for the OCR route.
 *
 * An original iPhone shot is 3–6MB and would hit the 4.5MB serverless request
 * limit, so the picture is drawn onto a canvas at most 1600px on its long side
 * and re-encoded as JPEG before it ever leaves the phone. The same step applies
 * the EXIF rotation, so a photo taken sideways still arrives upright.
 */

const MAX_SIDE = 1600;
const JPEG_QUALITY = 0.82;
/** Stay well under the 4.5MB body limit even with base64's 4/3 expansion. */
const MAX_DATA_URL_CHARS = 3_600_000;

export interface PreparedImage {
  dataUrl: string;
  mime: string;
  width: number;
  height: number;
  /** approximate bytes of the encoded image */
  bytes: number;
}

interface LoadedImage {
  source: CanvasImageSource;
  width: number;
  height: number;
  close?: () => void;
}

async function loadImage(file: File): Promise<LoadedImage> {
  // createImageBitmap decodes with the EXIF orientation applied where Safari
  // supports it; the <img> element is the fallback for older WebKit.
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        close: () => bitmap.close(),
      };
    } catch {
      /* fall through to <img> */
    }
  }

  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("IMAGE_DECODE_FAILED"));
      img.src = url;
    });
    return {
      source: img,
      width: img.naturalWidth || img.width,
      height: img.naturalHeight || img.height,
    };
  } finally {
    // The element keeps the decoded frame; the URL can go.
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  }
}

function drawToJpeg(
  image: LoadedImage,
  maxSide: number,
  quality: number
): { dataUrl: string; width: number; height: number } {
  const longest = Math.max(image.width, image.height) || 1;
  const scale = Math.min(1, maxSide / longest);
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("이 브라우저에서는 사진을 처리할 수 없어요.");
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  // A transparent PNG/HEIC frame should not turn black behind the page.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image.source, 0, 0, width, height);

  return { dataUrl: canvas.toDataURL("image/jpeg", quality), width, height };
}

function approximateBytes(dataUrl: string): number {
  const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  return Math.round((base64.length * 3) / 4);
}

export async function prepareImageFile(file: File): Promise<PreparedImage> {
  if (!file.size) throw new Error("빈 사진이에요. 다른 사진을 골라 주세요.");
  if (file.type && !file.type.startsWith("image/")) {
    throw new Error("사진 파일만 올릴 수 있어요.");
  }

  let image: LoadedImage;
  try {
    image = await loadImage(file);
  } catch {
    throw new Error(
      "이 사진은 읽지 못했어요. 아이폰 사진 앱에서 JPEG로 저장하거나 화면을 캡처해서 올려 주세요."
    );
  }

  try {
    let maxSide = MAX_SIDE;
    let quality = JPEG_QUALITY;
    let shot = drawToJpeg(image, maxSide, quality);

    // A very detailed page can still come out big; step down until it fits.
    for (let attempt = 0; attempt < 3 && shot.dataUrl.length > MAX_DATA_URL_CHARS; attempt += 1) {
      maxSide = Math.round(maxSide * 0.75);
      quality = Math.max(0.6, quality - 0.08);
      shot = drawToJpeg(image, maxSide, quality);
    }

    if (shot.dataUrl.length > MAX_DATA_URL_CHARS) {
      throw new Error("사진이 너무 커요. 페이지가 크게 나오게 다시 찍어 주세요.");
    }

    return {
      dataUrl: shot.dataUrl,
      mime: "image/jpeg",
      width: shot.width,
      height: shot.height,
      bytes: approximateBytes(shot.dataUrl),
    };
  } finally {
    image.close?.();
  }
}
