import { dots } from "@/lib/motion/globe";
import { dusk, lit, night, sea, smooth, unlit } from "@/lib/motion/palette";
import { isLand } from "@/lib/motion/world";

// The artwork in the link-preview images (ADR 0040), as SVG data URLs: Satori has no canvas. It
// repeats what the pages draw: the Earth's lights, and pictures built from tiles.

const svg = (width: number, height: number, body: string) =>
  `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${body}</svg>`,
  ).toString("base64")}`;

const n = (value: number) => value.toFixed(1);
const circle = (x: number, y: number, r: number) =>
  `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0`;

/** The Earth with India facing the reader, morning crossing it from the right. */
export function earth(size: number) {
  const r = size / 2;
  const latitude = (16 * Math.PI) / 180;
  const longitude = (76 * Math.PI) / 180;
  const paths = dusk.map(() => "");
  for (const [x, y, z, random] of dots((la, i) => isLand((78 - la) / 2, i), 78, -56)) {
    const u = x * Math.cos(longitude) + y * Math.sin(longitude);
    const facing = u * Math.cos(latitude) + z * Math.sin(latitude);
    if (facing < 0.04) continue;
    const across = y * Math.cos(longitude) - x * Math.sin(longitude);
    const up = z * Math.cos(latitude) - u * Math.sin(latitude);
    const light = smooth((across + up * 0.35 + 0.5 + random * 0.12) / 0.75);
    paths[Math.min(5, Math.floor(light * 6))] += circle(
      r + across * r,
      r - up * r,
      r * 0.0125 * (0.45 + 0.55 * facing),
    );
  }
  return svg(
    size,
    size,
    `<circle cx="${r}" cy="${r}" r="${r}" fill="${sea}"/>` +
      paths.map((d, i) => `<path fill="${dusk[i]}" d="${d}"/>`).join(""),
  );
}

/** Rows of characters: # dark, + quiet, o lit, anything else empty (as in motion/tiles.ts). */
export function tiles(rows: string[], box: number) {
  const columns = Math.max(...rows.map((row) => row.length));
  const step = box / Math.max(columns, rows.length);
  const side = step * 0.86;
  const body = rows.flatMap((row, y) =>
    [...row].map((char, x) => {
      const colour = [night, unlit, lit]["#+o".indexOf(char)];
      return colour
        ? `<rect x="${n(x * step)}" y="${n(y * step)}" width="${n(side)}" height="${n(side)}" rx="${n(side * 0.14)}" fill="${colour}"/>`
        : "";
    }),
  );
  const width = Math.round(columns * step);
  const height = Math.round(rows.length * step);
  return { src: svg(width, height, body.join("")), width, height };
}

/** Pictures for the case studies the home page has no tile picture for. */
export const extraTiles = {
  /** A list of job listings with one picked out. */
  "job-matcher": [
    "#############",
    "#++#++++++++#",
    "#++#++++++++#",
    "#############",
    "#oo#oooooooo#",
    "#oo#oooooooo#",
    "#############",
    "#++#++++++++#",
    "#++#++++++++#",
    "#############",
    "#++#++++++++#",
    "#++#++++++++#",
    "#############",
  ],
  /** A quarter of 4, 4 and 5 weeks, its last week lit. */
  fiscalclock: [
    "####.####.####",
    "####.####.####",
    "..............",
    "++++.++++.++++",
    "..............",
    "++++.++++.++++",
    "..............",
    "++++.++++.++++",
    "..............",
    "++++.++++.++++",
    "..............",
    "..........oooo",
  ],
};
