import { afterAll, beforeAll, expect, test } from "bun:test";
import { createTiles, TURN } from "./tiles";

// Pins what the project zoom draws (docs/design/16-project-zoom.md): a change here changes what
// visitors see.

const realDocument = globalThis.document;
let made = 0;
beforeAll(() => {
  globalThis.document = {
    createElement: () => ({
      name: `picture ${++made}`,
      getContext: () => ({ scale() {}, beginPath() {}, roundRect() {}, fill() {} }),
    }),
  } as unknown as Document;
});
afterAll(() => {
  globalThis.document = realDocument;
});

type Shape = { what: string; box: number[]; opacity: number };
const draw = createTiles();

function frame(index: number, part: number, width = 599, height = 634) {
  const shapes: Shape[] = [];
  let box: number[] = [];
  const g = {
    canvas: { width: width * 2, height: height * 2 },
    globalAlpha: 1,
    fillStyle: "",
    beginPath() {},
    roundRect: (...next: number[]) => (box = next),
    fill() {
      shapes.push({ what: this.fillStyle, box, opacity: this.globalAlpha });
    },
    fillRect(...next: number[]) {
      shapes.push({ what: this.fillStyle, box: next, opacity: this.globalAlpha });
    },
    drawImage(image: { name: string }, ...next: number[]) {
      shapes.push({ what: image.name, box: next, opacity: this.globalAlpha });
    },
  };
  const zoomed = part * part * part * (part * (6 * part - 15) + 10);
  draw(g as unknown as CanvasRenderingContext2D, {
    index,
    from: (index + 4) % 5,
    time: part * TURN,
    zoomed,
    width,
    height,
  });
  return shapes;
}

const names = ["dashboard", "clock", "table", "bell", "world"];
names.forEach((name, i) => {
  const next = (i + 1) % names.length;

  test(`${name}: the end of its turn and the start of the next are one picture`, () => {
    const [end, start] = [frame(i, 1), frame(next, 0)].map((shapes) =>
      shapes.filter(({ box: [x, y, w, h] }) => x < 599 && y < 634 && x + w > 0 && y + h > 0),
    );
    expect(end).toHaveLength(1);
    expect(start).toHaveLength(1);
    expect(start[0].what).toBe(end[0].what);
    start[0].box.forEach((n, k) => expect(n).toBeCloseTo(end[0].box[k], 6));
  });

  test(`${name}: it shrinks at the same speed on both sides of that join, and never stops`, () => {
    const wide = (index: number, part: number) => frame(index, part)[0].box[2];
    const step = 0.002;
    const before = wide(i, 1 - step) / wide(i, 1);
    const after = wide(next, 0) / wide(next, step);
    expect(before).toBeGreaterThan(1.0003);
    expect(after).toBeCloseTo(before, 4);
  });

  test(`${name}: tiles shrink away before the canvas ends, so none is cut by it`, () => {
    for (let part = 0; part <= 1; part += 0.02)
      for (const {
        box: [x, y, w, h],
      } of frame(i, part)) {
        expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
        expect(x + w).toBeLessThanOrEqual(599);
        expect(y + h).toBeLessThanOrEqual(634);
      }
  });

  for (const [screen, width, height] of [
    ["desktop", 599, 634],
    ["phone", 350, 343],
  ] as const)
    test(`${name} on a ${screen}`, () => {
      const parts = [0.1, 0.25, 0.32, 0.4, 0.6, 0.8].map((part) => {
        const shapes = frame(i, part, width, height).map(
          ({ what, box, opacity }) =>
            `${what.startsWith("picture") ? "picture" : what} ${opacity.toFixed(2)} ${box.map((n) => n.toFixed(2))}`,
        );
        return `${part}: ${shapes.length} shapes, ${Bun.hash(shapes.join("|")).toString(16)}`;
      });
      expect(parts).toMatchSnapshot();
    });
});
