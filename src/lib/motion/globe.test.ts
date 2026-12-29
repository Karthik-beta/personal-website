import { afterAll, beforeAll, expect, setSystemTime, test } from "bun:test";
import { createGlobe, LOOP, WHOLE } from "./globe";

// Pins what the hero draws (docs/design/15-hero.md): a change here changes what visitors see.

type Arc = [x: number, y: number, r: number];
class Path {
  arcs: Arc[] = [];
  moveTo() {}
  arc(x: number, y: number, r: number) {
    this.arcs.push([x, y, r]);
  }
}
const realPath = globalThis.Path2D;
beforeAll(() => {
  globalThis.Path2D = Path as unknown as typeof Path2D;
  // Fixes where on the Earth it is daytime.
  setSystemTime(new Date("2026-12-29T12:00:00Z"));
});
afterAll(() => {
  globalThis.Path2D = realPath;
  setSystemTime();
});

/** Everything one frame puts on the canvas, in order, and the line under the headline. */
function frame(time: number, width: number, height: number, yours?: string) {
  const drawn: string[] = [];
  let caption = "";
  let current: Arc[] = [];
  const g = {
    globalAlpha: 1,
    fillStyle: "" as unknown,
    beginPath: () => (current = []),
    arc: (...arc: Arc) => current.push(arc),
    fill(path?: Path) {
      const arcs = path?.arcs ?? current;
      if (arcs.length === 0) return;
      const places = arcs.map((arc) => arc.slice(0, 3).map((n) => n.toFixed(2)));
      const hash = Bun.hash(places.join(" ")).toString(16);
      drawn.push(`${arcs.length} x ${this.fillStyle} @${this.globalAlpha.toFixed(2)} ${hash}`);
    },
    fillRect: (...box: number[]) => drawn.push(`glow ${box.map((n) => n.toFixed(1))}`),
    createRadialGradient: () => ({ addColorStop() {} }),
  };
  const draw = createGlobe(
    (text, opacity) => (caption = `${text} @${opacity.toFixed(2)}`),
    "It starts with one person.",
    () => yours,
  );
  draw(g as unknown as CanvasRenderingContext2D, {
    index: 0,
    from: 0,
    time,
    zoomed: 0,
    width,
    height,
  });
  return { caption, drawn };
}

test("the loop keeps its length and the moment the whole Earth is in view", () => {
  expect([Math.round(LOOP), Math.round(WHOLE)]).toMatchSnapshot();
});

const sizes: [string, number, number][] = [
  ["desktop", 1440, 836],
  ["phone", 390, 780],
];
for (const [name, width, height] of sizes) {
  for (const time of [0, 1500, 3500, 4500, WHOLE, 8000, 10500, 12000, LOOP]) {
    test(`${name}, ${(time / 1000).toFixed(1)} s`, () => {
      expect(frame(time, width, height)).toMatchSnapshot();
    });
  }
}

test("a visitor's own light is one white dot over the usual Earth, on the side facing us", () => {
  const usual = frame(WHOLE, 1440, 836).drawn;
  const added = frame(WHOLE, 1440, 836, "13,77").drawn.filter((line) => !usual.includes(line));
  expect(added).toHaveLength(1);
  expect(added[0]).toStartWith("1 x #ffffff");
  expect(frame(WHOLE, 1440, 836, "-13,-103").drawn).toEqual(usual);
});
