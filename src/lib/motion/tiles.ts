import { lit, night, smooth, unlit } from "./palette";
import type { Frame } from "./player";
import { isLand } from "./world";

// The showcase: tiles build a picture of each project, and each finished picture closes up into one
// tile of the next. One camera move without end, described in docs/design/16-project-zoom.md.

/** Milliseconds from one finished picture to the next. */
export const TURN = 6200;
/** The camera never stops: at a finished picture it still shrinks at this rate (1 is 2.7x a turn). */
const DRIFT = 0.2;
/** Half a tile's side, in tiles. The rest is the gap. */
const HALF = 0.42;

const colours = [night, unlit, lit];

type Tile = { x: number; y: number; colour: number; order: number };
/** A place on the square that a finished picture closes up into. */
type Cell = { x: number; y: number; dark: boolean; corner: boolean; order: number };
type Picture = {
  tiles: Tile[];
  /** The tile the picture before becomes. */
  anchor: Tile;
  cells: Cell[];
  width: number;
  height: number;
  size: number;
  last: number;
  /** The finished picture, drawn once for the canvas size `key`. */
  stamp?: { canvas: HTMLCanvasElement; key: number };
};

/** Rows of characters: # dark, + quiet, o lit, anything else empty. */
function picture(rows: string[]): Picture {
  const tiles: Tile[] = [];
  rows.forEach((row, y) =>
    [...row].forEach((char, x) => {
      const colour = "#+o".indexOf(char);
      if (colour >= 0) tiles.push({ x: x + 0.5, y: y + 0.5, colour, order: 0 });
    }),
  );
  const width = Math.max(...rows.map((row) => row.length));
  const height = rows.length;
  // The tile the picture before becomes: a dark one, left of and below the middle.
  const off = (t: Tile) => Math.hypot(t.x - width * 0.35, t.y - height * 0.6) + (t.colour ? 99 : 0);
  const anchor = tiles.reduce((best, t) => (off(t) < off(best) ? t : best));

  // Grow outwards from the anchor with an uneven edge; a fixed seed keeps it the same every time.
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let last = 1;
  for (const t of tiles) {
    const angle = Math.atan2(t.y - anchor.y, t.x - anchor.x);
    const uneven = 1 + 0.3 * Math.sin(3 * angle + 1) + 0.2 * Math.sin(5 * angle);
    t.order = Math.hypot(t.x - anchor.x, t.y - anchor.y) * uneven + random() * 1.2;
    last = Math.max(last, t.order);
  }
  anchor.order = 0;

  const size = Math.max(width, height);
  const cells: Cell[] = [];
  const dark = new Set(tiles.filter((t) => t.colour === 0).map((t) => `${t.x} ${t.y}`));
  const [left, top] = [Math.ceil((size - width) / 2), Math.ceil((size - height) / 2)];
  const bend = size * 0.16;
  const past = (at: number, side: number) =>
    Math.max(0, Math.abs(at - side / 2) + 0.5 - (size / 2 - bend));
  for (let y = 0.5 - top; y < height + top; y++)
    for (let x = 0.5 - left; x < width + left; x++)
      cells.push({
        x,
        y,
        dark: dark.has(`${x} ${y}`),
        corner: Math.hypot(past(x, width), past(y, height)) > bend * 1.05,
        order: Math.min(1, Math.hypot(x - anchor.x, y - anchor.y) / size),
      });
  return { tiles, anchor, cells, width, height, size, last };
}

const round = (size: number, char: (x: number, y: number, distance: number) => string) =>
  Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => {
      const c = (size - 1) / 2;
      const distance = Math.hypot(column - c, row - c);
      return distance > size / 2 ? "." : char(column - c, row - c, distance);
    }).join(""),
  );

const clockHand = (x: number, y: number) =>
  (x === 0 && y <= 0 && y > -5) || (y === 0 && x > 0 && x < 4);

function globe(x: number, y: number) {
  const latitude = Math.asin(-y / 8.6);
  const across = x / 8.6 / Math.cos(latitude);
  if (Math.abs(across) > 1) return "+";
  if (x === 4 && y === -2) return "o";
  const longitude = 55 + Math.asin(across) * 57.3;
  const row = Math.round((78 - latitude * 57.3) / 2);
  return isLand(row, Math.round((longitude + 179) / 2)) ? "#" : "+";
}

/** In the order of `home.showcase.projects`: a dashboard, a clock, a table, a bell, the world. */
export const tileRows = () => [
  [
    "############",
    "#o##########",
    "############",
    "#++++++++++#",
    "#+++++++oo+#",
    "#+++++++oo+#",
    "#++++##+oo+#",
    "#++++##+oo+#",
    "#+##+##+oo+#",
    "#+##+##+oo+#",
    "############",
  ],
  round(13, (x, y, d) => (d > 5.2 ? "#" : clockHand(x, y) ? "o" : "+")),
  [
    "#############",
    "#############",
    "+++#++++#++++",
    "+++#++++#++++",
    "#############",
    "ooo#oooo#oooo",
    "ooo#oooo#oooo",
    "#############",
    "+++#++++#++++",
    "+++#++++#++++",
  ],
  [
    "......##......",
    "....######....",
    "...########...",
    "..##########..",
    "..##########..",
    "..##########..",
    "..##########..",
    ".############.",
    ".############.",
    "##############",
    "..............",
    ".....oooo.....",
    "......oo......",
  ],
  round(17, globe),
];

/** Fills one square at a time: the graphics chip draws a lone square by itself, but a path of two
 *  hundred has to be worked out by the processor. */
function square(g: CanvasRenderingContext2D, x: number, y: number, half: number) {
  const side = half * 2;
  if (side < 5) {
    g.fillRect(x - half, y - half, side, side);
    return;
  }
  g.beginPath();
  g.roundRect(x - half, y - half, side, side, Math.min(half * 0.32, 26));
  g.fill();
}

export function createTiles() {
  const all = tileRows().map(picture);

  /** A finished picture, centred at x, y. It is drawn once and then only resized. */
  function stamp(g: CanvasRenderingContext2D, p: Picture, scale: number, x: number, y: number) {
    const key = Math.round((g.canvas.width + g.canvas.height) / p.size);
    if (p.stamp?.key !== key) {
      const canvas = document.createElement("canvas");
      // Larger than it is ever shown, so it is always resized: at its own size it would turn sharp
      // for a single frame. Plain scaling below, as smoother kinds cost three times as much.
      const one = (Math.min(g.canvas.width, g.canvas.height) * 0.8 * 1.25) / p.size;
      canvas.width = Math.ceil(p.width * one);
      canvas.height = Math.ceil(p.height * one);
      const own = canvas.getContext("2d")!;
      own.scale(canvas.width / p.width, canvas.height / p.height);
      for (const t of p.tiles) {
        own.fillStyle = colours[t.colour];
        own.beginPath();
        own.roundRect(t.x - HALF, t.y - HALF, HALF * 2, HALF * 2, HALF * 0.32);
        own.fill();
      }
      p.stamp = { canvas, key };
    }
    const [w, h] = [p.width * scale, p.height * scale];
    g.imageSmoothingQuality = "low";
    g.drawImage(p.stamp.canvas, x - w / 2, y - h / 2, w, h);
  }

  return (g: CanvasRenderingContext2D, { index, from, time, zoomed, width, height }: Frame) => {
    const next = all[index];
    const previous = all[from];
    const box = Math.min(width, height) * 0.8;
    const end = box / next.size;
    // The scale at which one tile of the next picture is as big as the whole of the previous one.
    const begin = box / (HALF * 2);
    const depth = Math.log(begin / end);
    const drift = DRIFT / depth;
    const shrunk = (drift * Math.min(1, time / TURN) + (1 - drift) * zoomed) * depth;
    const scale = begin * Math.exp(-shrunk);

    const { anchor } = next;
    const moved = (1 / scale - 1 / begin) / (1 / end - 1 / begin);
    const x = width / 2 - (anchor.x + (next.width / 2 - anchor.x) * moved) * scale;
    const y = height / 2 - (anchor.y + (next.height / 2 - anchor.y) * moved) * scale;

    const reach = next.last * (end / scale) * (0.62 + 0.7 * smooth((zoomed - 0.5) / 0.5));
    const soft = next.last * 0.22;
    if (reach >= next.last + soft) {
      stamp(g, next, scale, x + (next.width / 2) * scale, y + (next.height / 2) * scale);
      return;
    }
    for (const t of next.tiles) {
      if (t === anchor || t.order >= reach) continue;
      const tx = x + t.x * scale;
      const ty = y + t.y * scale;
      // Tiles shrink to nothing towards the canvas's edge, so it never cuts through one.
      const inside = Math.min(tx, ty, width - tx, height - ty);
      if (inside <= 0) continue;
      const half = Math.min(scale * HALF * smooth((reach - t.order) / soft), inside * 0.8);
      g.fillStyle = colours[t.colour];
      square(g, tx, ty, half);
    }

    // The previous picture closes its gaps, dark tile by dark tile, until it is one tile of this one.
    const ax = x + anchor.x * scale;
    const ay = y + anchor.y * scale;
    const closed = Math.max(0, Math.min(1, (shrunk - 0.1) / 0.8));
    g.fillStyle = colours[anchor.colour];
    if (closed === 1) {
      square(g, ax, ay, scale * HALF);
      return;
    }
    const small = (scale * HALF * 2) / previous.size;
    if (closed === 0) {
      stamp(g, previous, small, ax, ay);
      return;
    }
    // The corners fade as the rounded square under the cells appears.
    const rounded = smooth((closed - 0.45) / 0.5);
    g.globalAlpha = 1 - rounded;
    stamp(g, previous, small, ax, ay);
    g.globalAlpha = rounded;
    square(g, ax, ay, scale * HALF);
    g.globalAlpha = 1;
    const left = (previous.width - previous.size) / 2;
    const top = (previous.height - previous.size) / 2;
    const cx = ax - (previous.width / 2) * small;
    const cy = ay - (previous.height / 2) * small;
    for (const cell of previous.cells) {
      const grown = smooth(closed * 1.7 - cell.order * 0.7);
      if (grown === 0 || cell.corner) continue;
      // Starts hidden under a dark tile, whose corners are round.
      const from = cell.dark ? 0.37 : 0;
      const half = from + (0.51 - from) * grown;
      const x0 = Math.max(cell.x - half, left);
      const y0 = Math.max(cell.y - half, top);
      const x1 = Math.min(cell.x + half, left + previous.size);
      const y1 = Math.min(cell.y + half, top + previous.size);
      g.fillRect(cx + x0 * small, cy + y0 * small, (x1 - x0) * small, (y1 - y0) * small);
    }
  };
}
