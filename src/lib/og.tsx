import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactNode } from "react";
import sharp from "sharp";
import { day, lit, night, sea } from "@/lib/motion/palette";
import { earth, tiles } from "@/lib/og-art";
import { site } from "@/lib/site";

// Link-preview images (ADR 0040): one sentence set large and one picture, so they still read when
// LinkedIn or WhatsApp shows them small. The page's title appears under the image there, so the
// image never repeats it. X covers the bottom left corner with a label: keep words out of it.
// After changing how the images look, bump "Look v" in every opengraph-image.tsx so the image URLs
// change; otherwise LinkedIn and others keep showing their cached copy.
export const ogSize = { width: 1200, height: 630 };

const white = "#eef6f4";
const dawn = "#ffdf9f";

const asset = (path: string) => readFile(join(process.cwd(), "assets", path));

const [medium, semibold, hello] = await Promise.all([
  asset("fonts/static/FamiljenGrotesk-Medium.ttf"),
  asset("fonts/static/FamiljenGrotesk-SemiBold.ttf"),
  asset("photo/about/hello-poster.jpg"),
]);
const helloSrc = `data:image/jpeg;base64,${hello.toString("base64")}`;

const fonts = [
  { name: "Familjen Grotesk", data: medium, weight: 500 as const, style: "normal" as const },
  { name: "Familjen Grotesk", data: semibold, weight: 600 as const, style: "normal" as const },
];

/** The ground, the name with its light at the top, and the words under it. */
function card({
  ground,
  ink,
  light = lit,
  title,
  size,
  width,
  below,
  behind,
}: {
  ground: string;
  ink: string;
  light?: string;
  title: string;
  /** Font size of the title. */
  size: number;
  /** Room for the words, up to the picture. */
  width: number;
  below?: ReactNode;
  /** The picture, placed absolutely. */
  behind?: ReactNode;
}) {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        backgroundColor: ground,
        color: ink,
        fontFamily: "Familjen Grotesk",
      }}
    >
      {behind}
      <div style={{ display: "flex", flexDirection: "column", padding: "56px 0 0 64px", width }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: light }} />
          <span style={{ fontSize: 34, fontWeight: 600 }}>{site.name}</span>
        </div>
        <span
          style={{
            marginTop: 44,
            fontSize: size,
            fontWeight: 600,
            lineHeight: 0.98,
            letterSpacing: "-0.035em",
            whiteSpace: "pre-wrap",
          }}
        >
          {title}
        </span>
        {below}
      </div>
    </div>,
    { ...ogSize, fonts },
  );
}

function Picture({
  src,
  width,
  height,
  left,
  top,
}: {
  src: string;
  width: number;
  height: number;
  left: number;
  top: number;
}) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser
    <img
      src={src}
      width={width}
      height={height}
      alt=""
      style={{ position: "absolute", left, top }}
    />
  );
}

/** Home: the Earth's lights, larger than the card. */
export function renderEarthCard({ title, after }: { title: string; after: string }) {
  return card({
    ground: night,
    ink: white,
    title,
    size: 112,
    width: 740,
    below: (
      <span style={{ marginTop: 28, fontSize: 44, fontWeight: 500, color: lit }}>{after}</span>
    ),
    behind: <Picture src={earth(900)} width={900} height={900} left={620} top={-60} />,
  });
}

/** About: Karthik in front of the sun. A JPEG: as a PNG the photo is over WhatsApp's limit. */
export async function renderPosterCard({ title, role }: { title: string; role: string }) {
  const png = await card({
    ground: night,
    ink: white,
    title,
    size: 132,
    width: 520,
    below: (
      <span style={{ marginTop: 28, fontSize: 44, fontWeight: 500, lineHeight: 1.1, color: lit }}>
        {role}
      </span>
    ),
    behind: <Picture src={helloSrc} width={640} height={763} left={560} top={-86} />,
  }).arrayBuffer();
  const jpeg = await sharp(png).jpeg({ quality: 86 }).toBuffer();
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": "image/jpeg" } });
}

/** Resume: one dot for each customer deployment. */
export function renderCountCard({ title, count }: { title: string; count: number }) {
  return card({
    ground: lit,
    ink: night,
    light: night,
    title,
    size: 92,
    width: 1160,
    behind: (
      <div
        style={{
          position: "absolute",
          left: 64,
          bottom: 56,
          width: 1080,
          display: "flex",
          flexWrap: "wrap",
          gap: 29,
        }}
      >
        {Array.from({ length: count }, (_, i) => (
          <div
            key={i}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: night }}
          />
        ))}
      </div>
    ),
  });
}

/** Open source: a light for each pull request, hollow while it waits. */
export function renderLightsCard({ title, lights }: { title: string; lights: boolean[] }) {
  return card({
    ground: night,
    ink: white,
    title,
    size: 88,
    width: 1140,
    behind: (
      <div
        style={{
          position: "absolute",
          left: 64,
          bottom: 48,
          width: 1080,
          display: "flex",
          flexWrap: "wrap",
          gap: 14,
        }}
      >
        {lights.map((merged, i) => (
          <div
            key={i}
            style={{
              width: 46,
              height: 46,
              borderRadius: 23,
              border: `4px solid ${lit}`,
              backgroundColor: merged ? lit : night,
            }}
          />
        ))}
      </div>
    ),
  });
}

/** Case study: what was hard about it, beside the project's picture in tiles. */
export function renderProjectCard({
  title,
  name,
  rows,
}: {
  title: string;
  name: string;
  rows: string[];
}) {
  const art = tiles(rows, 500);
  return card({
    ground: day,
    ink: night,
    title,
    size: 84,
    width: 620,
    below: <span style={{ marginTop: 28, fontSize: 44, fontWeight: 500 }}>{name}</span>,
    behind: <Picture {...art} left={1140 - art.width} top={(630 - art.height) / 2} />,
  });
}

/** Notes: the sun coming up beside the title. */
export function renderNoteCard({ title }: { title: string }) {
  return card({
    ground: dawn,
    ink: night,
    title,
    size: title.length > 60 ? 80 : 116,
    width: 1080,
    behind: (
      <div
        style={{
          position: "absolute",
          left: 700,
          top: 330,
          width: 760,
          height: 760,
          borderRadius: 380,
          backgroundColor: lit,
        }}
      />
    ),
  });
}

/**
 * A note with a hero (ADR 0035): the hero on the right. `hero.src` is a data URL (PNG or SVG;
 * Satori can't read WebP or AVIF).
 */
export function renderNoteHeroCard({
  title,
  hero,
}: {
  title: string;
  hero: { src: string; width: number; height: number };
}) {
  const scale = Math.min(560 / hero.width, 502 / hero.height);
  const width = Math.round(hero.width * scale);
  const height = Math.round(hero.height * scale);
  return card({
    ground: night,
    ink: white,
    title,
    size: title.length > 50 ? 56 : 72,
    width: 560,
    behind: (
      <div
        style={{
          position: "absolute",
          left: 592,
          top: 0,
          width: 608,
          height: 630,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: sea,
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- rendered by Satori, not the browser */}
        <img src={hero.src} width={width} height={height} alt="" />
      </div>
    ),
  });
}
