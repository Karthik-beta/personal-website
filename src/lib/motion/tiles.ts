import { lit, night, smooth, unlit } from "./palette";
import type { Frame } from "./player";
import { isLand } from "./world";

// The showcase: tiles build a picture of each project, and each finished picture shrinks into
// one tile of the next.

const colours = [night, unlit, lit];

type Tile = { x: number; y: number; colour: number; order: number };
type Picture = { tiles: Tile[]; anchor: Tile; width: number; height: number; last: number };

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
  return { tiles, anchor, width, height, last };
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
const pictures = () => [
  picture([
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
  ]),
  picture(round(13, (x, y, d) => (d > 5.2 ? "#" : clockHand(x, y) ? "o" : "+"))),
  picture([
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
  ]),
  picture([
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
  ]),
  picture(round(17, globe)),
];

export function createTiles() {
  const all = pictures();

  const square = (g: CanvasRenderingContext2D, x: number, y: number, half: number) => {
    const side = half * 2;
    if (side < 5) g.rect(x - half, y - half, side, side);
    else g.roundRect(x - half, y - half, side, side, Math.min(side * 0.16, 26));
  };

  /** Draws a picture's tiles up to the growing edge, all but `skip`. */
  function put(
    g: CanvasRenderingContext2D,
    p: Picture,
    scale: number,
    x: number,
    y: number,
    reach: number,
    skip?: Tile,
  ) {
    colours.forEach((colour, i) => {
      g.beginPath();
      for (const t of p.tiles) {
        if (t.colour !== i || t === skip) continue;
        const shown = smooth((reach - t.order) / (p.last * 0.22));
        if (shown > 0) square(g, x + t.x * scale, y + t.y * scale, scale * 0.42 * shown);
      }
      g.fillStyle = colour;
      g.fill();
    });
  }

  return (g: CanvasRenderingContext2D, { index, zoomed, width, height }: Frame) => {
    const next = all[index];
    const previous = all[(index + all.length - 1) % all.length];
    const box = Math.min(width, height) * 0.8;
    const fit = (p: Picture) => box / Math.max(p.width, p.height);
    const end = fit(next);
    // The scale at which one tile of the next picture covers the whole of the previous one.
    const begin = (Math.max(previous.width, previous.height) * 1.1 * fit(previous)) / 0.84;
    const scale = Math.exp(Math.log(begin) * (1 - zoomed) + Math.log(end) * zoomed);

    const { anchor } = next;
    const moved = (1 / scale - 1 / begin) / (1 / end - 1 / begin);
    const x = width / 2 - (anchor.x + (next.width / 2 - anchor.x) * moved) * scale;
    const y = height / 2 - (anchor.y + (next.height / 2 - anchor.y) * moved) * scale;
    const reach =
      zoomed >= 1
        ? Infinity
        : next.last * 1.25 * (end / scale) * (0.5 + 0.5 * smooth((zoomed - 0.5) / 0.5));
    put(g, next, scale, x, y, reach, anchor);

    const ax = x + anchor.x * scale;
    const ay = y + anchor.y * scale;
    const filled = smooth(zoomed / 0.28);
    g.globalAlpha = filled;
    g.beginPath();
    square(g, ax, ay, scale * 0.42);
    g.fillStyle = colours[anchor.colour];
    g.fill();
    g.globalAlpha = 1;
    if (filled < 1) {
      const small = (scale / begin) * fit(previous);
      put(
        g,
        previous,
        small,
        ax - (previous.width / 2) * small,
        ay - (previous.height / 2) * small,
        Infinity,
      );
    }
  };
}
