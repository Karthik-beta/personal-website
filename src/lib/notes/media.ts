// A note's media (ADR 0035): files in images/<slug>/ of the notes repo, served by
// /notes/<slug>/media/<file>. Pure helpers, unit-tested: which names are allowed, what type each
// is served as, and how big an image is (so the page reserves its space before it loads).

import { site } from "@/lib/site";

/** The only types a note may carry, and what each is served as. */
export const mediaTypes = {
  svg: "image/svg+xml",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
  json: "application/json; charset=utf-8",
  csv: "text/csv; charset=utf-8",
} as const;

export type MediaExtension = keyof typeof mediaTypes;
export const imageExtensions = new Set<MediaExtension>(["svg", "png", "webp", "avif"]);

/** At most this many files per note, each at most this big. */
export const maxMediaFiles = 20;
export const maxMediaBytes = 1024 * 1024;

/** The repo folder for a note's media. */
export const mediaFolder = (slug: string) => `images/${slug}`;

/** A file name inside that folder: no folders, no "..", one of the allowed extensions. */
const fileName = /^[A-Za-z0-9][A-Za-z0-9_.-]{0,99}$/;

export function mediaExtension(name: string): MediaExtension | null {
  if (!fileName.test(name) || name.includes("..")) return null;
  const ext = name.slice(name.lastIndexOf(".") + 1).toLowerCase();
  return ext in mediaTypes ? (ext as MediaExtension) : null;
}

export const isImageName = (name: string) => {
  const ext = mediaExtension(name);
  return ext !== null && imageExtensions.has(ext);
};

/** The page's URL for a media file. `version` (the file's git sha) makes the URL change with it. */
export function mediaUrl(slug: string, name: string, version?: string, ref?: string) {
  const query = new URLSearchParams();
  if (version) query.set("v", version.slice(0, 12));
  if (ref) query.set("ref", ref);
  const search = query.size > 0 ? `?${query}` : "";
  return `/notes/${slug}/media/${encodeURIComponent(name)}${search}`;
}

export const absoluteMediaUrl = (slug: string, name: string, version?: string) =>
  `${site.url}${mediaUrl(slug, name, version)}`;

/** "shift.svg" → "shift-dark.svg": the dark-theme partner of an image, if the note has one. */
export function darkName(name: string): string {
  const dot = name.lastIndexOf(".");
  return `${name.slice(0, dot)}-dark${name.slice(dot)}`;
}

// ---- Image size -----------------------------------------------------------------------------

export type Size = { width: number; height: number };

const u32 = (bytes: Uint8Array, at: number) =>
  ((bytes[at] << 24) | (bytes[at + 1] << 16) | (bytes[at + 2] << 8) | bytes[at + 3]) >>> 0;
const u24le = (bytes: Uint8Array, at: number) =>
  bytes[at] | (bytes[at + 1] << 8) | (bytes[at + 2] << 16);
const ascii = (bytes: Uint8Array, at: number, length: number) =>
  String.fromCharCode(...bytes.subarray(at, at + length));

function pngSize(bytes: Uint8Array): Size | null {
  if (bytes.length < 24 || ascii(bytes, 1, 3) !== "PNG" || ascii(bytes, 12, 4) !== "IHDR")
    return null;
  return { width: u32(bytes, 16), height: u32(bytes, 20) };
}

function webpSize(bytes: Uint8Array): Size | null {
  if (bytes.length < 30 || ascii(bytes, 0, 4) !== "RIFF" || ascii(bytes, 8, 4) !== "WEBP")
    return null;
  const chunk = ascii(bytes, 12, 4);
  if (chunk === "VP8X") return { width: u24le(bytes, 24) + 1, height: u24le(bytes, 27) + 1 };
  if (chunk === "VP8L") {
    const b = bytes.subarray(21, 25);
    return {
      width: 1 + (((b[1] & 0x3f) << 8) | b[0]),
      height: 1 + (((b[3] & 0x0f) << 10) | (b[2] << 2) | ((b[1] & 0xc0) >> 6)),
    };
  }
  if (chunk === "VP8 ")
    return {
      width: (bytes[26] | (bytes[27] << 8)) & 0x3fff,
      height: (bytes[28] | (bytes[29] << 8)) & 0x3fff,
    };
  return null;
}

/** AVIF keeps its size in an "ispe" box; finding the first one is enough for a still image. */
function avifSize(bytes: Uint8Array): Size | null {
  if (bytes.length < 12 || ascii(bytes, 4, 4) !== "ftyp") return null;
  const limit = Math.min(bytes.length - 16, 64 * 1024);
  for (let at = 0; at < limit; at++) {
    if (bytes[at] === 0x69 && ascii(bytes, at, 4) === "ispe")
      return { width: u32(bytes, at + 8), height: u32(bytes, at + 12) };
  }
  return null;
}

function svgSize(text: string): Size | null {
  const tag = /<svg\b[^>]*>/i.exec(text)?.[0];
  if (!tag) return null;
  const attr = (name: string) =>
    new RegExp(`\\s${name}\\s*=\\s*["']([^"']*)["']`, "i").exec(tag)?.[1];
  const box = attr("viewBox")
    ?.trim()
    .split(/[\s,]+/)
    .map(Number);
  if (box?.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0)
    return { width: Math.round(box[2]), height: Math.round(box[3]) };
  const px = (value?: string) =>
    value && /^\d+(\.\d+)?(px)?$/.test(value) ? parseFloat(value) : 0;
  const width = px(attr("width"));
  const height = px(attr("height"));
  return width > 0 && height > 0 ? { width: Math.round(width), height: Math.round(height) } : null;
}

/** The size an image declares, read from its header (or the SVG's viewBox), or null. */
export function imageSize(name: string, bytes: Uint8Array): Size | null {
  const size = (() => {
    switch (mediaExtension(name)) {
      case "png":
        return pngSize(bytes);
      case "webp":
        return webpSize(bytes);
      case "avif":
        return avifSize(bytes);
      case "svg":
        return svgSize(new TextDecoder().decode(bytes.subarray(0, 8192)));
      default:
        return null;
    }
  })();
  return size && size.width > 0 && size.height > 0 && size.width < 20_000 && size.height < 20_000
    ? size
    : null;
}
