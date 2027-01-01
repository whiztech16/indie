import { UPLOAD_LIMITS } from "@indie/shared";
import { imageSize } from "image-size";
import { parseBuffer } from "music-metadata";
import { AppError } from "../../errors";

const MB = 1024 * 1024;
const TOLERANCE_SECONDS = 0.5;
const MAX_COVER_PIXELS = 8000;

export function inspectCover(data: Buffer): { ext: "jpg" | "png" } {
  if (data.length > UPLOAD_LIMITS.coverBytes) {
    throw new AppError(413, `That image is too large. The limit is ${UPLOAD_LIMITS.coverBytes / MB} MB.`);
  }

  let info: { type?: string; width?: number; height?: number };
  try {
    info = imageSize(data);
  } catch {
    throw new AppError(400, "Please upload a JPG or PNG image.");
  }

  const ext = info.type === "jpg" ? "jpg" : info.type === "png" ? "png" : null;
  if (!ext) throw new AppError(400, "Please upload a JPG or PNG image.");

  const min = UPLOAD_LIMITS.coverMinPixels;
  const width = info.width ?? 0;
  const height = info.height ?? 0;
  if (width < min || height < min) {
    throw new AppError(400, `Cover art must be at least ${min} by ${min} pixels.`);
  }
  if (width > MAX_COVER_PIXELS || height > MAX_COVER_PIXELS) {
    throw new AppError(400, `Cover art must be ${MAX_COVER_PIXELS} by ${MAX_COVER_PIXELS} pixels or smaller.`);
  }
  return { ext };
}

function detectAudio(data: Buffer): "mp3" | "wav" | "m4a" | null {
  if (data.length < 12) return null;
  const ascii = (start: number, end: number) => data.subarray(start, end).toString("latin1");

  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WAVE") return "wav";
  if (ascii(4, 8) === "ftyp" && ["M4A ", "M4B ", "mp42", "mp41", "isom"].includes(ascii(8, 12))) {
    return "m4a";
  }
  if (ascii(0, 3) === "ID3") return "mp3";
  if ((data[0] ?? 0) === 0xff && ((data[1] ?? 0) & 0xe0) === 0xe0) return "mp3";
  return null;
}

export async function inspectSnippet(data: Buffer): Promise<{ ext: "mp3" | "wav" | "m4a" }> {
  if (data.length > UPLOAD_LIMITS.snippetBytes) {
    throw new AppError(413, `That file is too large. The limit is ${UPLOAD_LIMITS.snippetBytes / MB} MB.`);
  }

  const ext = detectAudio(data);
  if (!ext) throw new AppError(400, "Please upload an MP3, WAV or M4A file.");

  let seconds: number | undefined;
  try {
    const { format } = await parseBuffer(data);
    if (format.trackInfo?.some(track => track.video)) throw new Error("Expected audio only");
    seconds = format.duration;
  } catch {
    throw new AppError(400, "We could not read that audio file. Please try another.");
  }

  const { snippetMinSeconds: min, snippetMaxSeconds: max } = UPLOAD_LIMITS;
  if (!seconds || seconds < min - TOLERANCE_SECONDS || seconds > max + TOLERANCE_SECONDS) {
    throw new AppError(400, `Your snippet must be ${min} to ${max} seconds long.`);
  }
  return { ext };
}

function detectVideo(data: Buffer): "mp4" | "mov" | "webm" | null {
  if (data.length < 12) return null;
  const ascii = (start: number, end: number) => data.subarray(start, end).toString("latin1");

  if (ascii(4, 8) === "ftyp") {
    const brand = ascii(8, 12);
    if (brand === "qt  ") return "mov";
    if (["isom", "iso2", "mp41", "mp42", "avc1", "M4V "].includes(brand)) return "mp4";
  }
  if (
    data[0] === 0x1a &&
    data[1] === 0x45 &&
    data[2] === 0xdf &&
    data[3] === 0xa3
  ) {
    return "webm";
  }
  return null;
}

export async function inspectVideoSnippet(data: Buffer): Promise<{ ext: "mp4" | "mov" | "webm" }> {
  if (data.length > UPLOAD_LIMITS.videoSnippetBytes) {
    throw new AppError(
      413,
      `That video is too large. The limit is ${UPLOAD_LIMITS.videoSnippetBytes / MB} MB.`,
    );
  }

  const ext = detectVideo(data);
  if (!ext) throw new AppError(400, "Please upload an MP4, MOV or WebM video.");

  let seconds: number | undefined;
  try {
    const { format } = await parseBuffer(data);
    if (!format.trackInfo?.some(track => track.video || track.type === 1)) {
      throw new Error("Missing video stream");
    }
    seconds = format.duration;
  } catch {
    throw new AppError(400, "We could not read a video stream. Please try another file.");
  }

  const { snippetMinSeconds: min, snippetMaxSeconds: max } = UPLOAD_LIMITS;
  if (!seconds || seconds < min - TOLERANCE_SECONDS || seconds > max + TOLERANCE_SECONDS) {
    throw new AppError(400, `Your video snippet must be ${min} to ${max} seconds long.`);
  }
  return { ext };
}
