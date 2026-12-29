import { afterEach, beforeEach, expect, test } from "bun:test";
import { createPlayer } from "./player";

// Pins how the hero and the project tiles play (docs/design/15-hero.md).

let now = 0;
let next: ((time: number) => void) | null = null;
let see: (visible: boolean) => void = () => {};
let resized: () => void = () => {};
let reduced = false;
let later: (() => void) | null = null;
let click: (link: object | null) => void = () => {};
const saved = { ...globalThis };
const realNow = performance.now;

beforeEach(() => {
  now = 0;
  next = null;
  later = null;
  reduced = false;
  performance.now = () => now;
  Object.assign(globalThis, {
    devicePixelRatio: 3,
    location: { origin: "https://karthik.nz", pathname: "/" },
    document: {
      addEventListener: (_: string, listener: (event: object) => void) => {
        click = (link) => listener({ target: { closest: () => link } });
      },
      removeEventListener() {},
    },
    matchMedia: () => ({ matches: reduced }),
    requestAnimationFrame: (f: (time: number) => void) => ((next = f), 1),
    cancelAnimationFrame: () => (next = null),
    setTimeout: (f: () => void) => ((later = f), 1),
    clearTimeout: () => (later = null),
    IntersectionObserver: class {
      constructor(callback: (entries: { isIntersecting: boolean }[]) => void) {
        see = (isIntersecting) => callback([{ isIntersecting }]);
      }
      observe() {}
      disconnect() {}
    },
    ResizeObserver: class {
      constructor(callback: () => void) {
        resized = callback;
      }
      observe() {}
      disconnect() {}
    },
  });
});
afterEach(() => {
  performance.now = realNow;
  for (const key of [
    "devicePixelRatio",
    "location",
    "document",
    "matchMedia",
    "requestAnimationFrame",
    "cancelAnimationFrame",
    "setTimeout",
    "clearTimeout",
    "IntersectionObserver",
    "ResizeObserver",
  ] as const) {
    (globalThis as Record<string, unknown>)[key] = (saved as Record<string, unknown>)[key];
  }
});

function play(start = 0, cost = 0, count = 1) {
  const times: number[] = [];
  const running: boolean[] = [];
  const pictures: string[] = [];
  const names: number[] = [];
  const canvas = {
    clientWidth: 100,
    clientHeight: 50,
    width: 0,
    height: 0,
    getContext: () => ({ setTransform() {}, clearRect() {} }),
  };
  const player = createPlayer({
    canvas: canvas as unknown as HTMLCanvasElement,
    count,
    zoom: 200,
    hold: 100,
    start,
    draw: (_, { index, from, time }) => {
      now += cost;
      if (pictures.at(-1) !== `${from}-${index}`) pictures.push(`${from}-${index}`);
      times.push(time);
    },
    onPicture: (index) => names.push(index),
    onRunning: (value) => running.push(value),
  });
  const step = (ms: number) => {
    now += ms;
    const run = next;
    next = null;
    run?.(now);
  };
  return { player, canvas, times, running, pictures, names, step };
}

test("draws only while on screen, and a long gap counts as one frame", () => {
  const { times, step } = play();
  step(16);
  expect(times).toEqual([]);
  see(true);
  step(16);
  step(5000);
  expect(times).toEqual([16, 66]);
  see(false);
  step(16);
  expect(times).toEqual([16, 66]);
});

test("starts again from 0 when the loop ends", () => {
  const { times, step } = play(290);
  see(true);
  step(16);
  expect(times).toEqual([0]);
});

test("pausing keeps the picture, and playing goes on from there", () => {
  const { player, times, step } = play();
  see(true);
  step(16);
  expect(player.toggle()).toBe(false);
  step(16);
  expect(times).toEqual([16]);
  expect(player.toggle()).toBe(true);
  step(16);
  expect(times).toEqual([16, 32]);
});

test("under reduced motion it paints one finished picture and never runs", () => {
  reduced = true;
  const { times, running, step } = play();
  see(true);
  step(16);
  resized();
  expect(times).toEqual([200]);
  expect(running).toEqual([false]);
});

test("draws at no more than twice the screen's size", () => {
  const { canvas } = play();
  resized();
  expect([canvas.width, canvas.height]).toEqual([200, 100]);
});

test("stands still while another page opens, so that page gets the processor", () => {
  const { times, step } = play();
  const link = { origin: "https://karthik.nz", pathname: "/about", target: "" };
  see(true);
  step(16);
  // A link within the page, to another site or in a new tab changes nothing here.
  click(null);
  click({ ...link, pathname: "/" });
  click({ ...link, origin: "https://github.com" });
  click({ ...link, target: "_blank" });
  step(16);
  expect(times).toEqual([16, 32]);
  click(link);
  // Not even an empty frame: each one costs the browser work.
  expect(next).toBeNull();
  see(true);
  expect(next).toBeNull();
  // Still here after a while: the page didn't change after all, so go on from the same picture.
  later!();
  step(16);
  expect(times).toEqual([16, 32, 48]);
});

test("a slow device draws less often, at the same speed", () => {
  const { times, step } = play(0, 10);
  see(true);
  for (let i = 0; i < 9; i++) step(10);
  // Each picture takes 10 ms, so it may take one frame in three.
  expect(times.length).toBeLessThanOrEqual(5);
  expect(times.length).toBeGreaterThanOrEqual(3);
  expect(times.at(-1)! - times[0]).toBeGreaterThanOrEqual(60);
});

test("a pick is named at once, and reached from what is on screen without a jump", () => {
  const { player, times, running, pictures, names, step } = play(100, 0, 5);
  see(true);
  step(16);
  player.show(3);
  step(16);
  expect(names.at(-1)).toBe(3);
  // Still the picture that was on its way, a little further on.
  expect(pictures).toEqual(["4-0"]);
  expect(times[1]).toBeGreaterThan(times[0]);
  expect(times[1] - times[0]).toBeLessThan(40);
  for (let i = 0; i < 60; i++) step(16);
  expect(pictures).toEqual(["4-0", "0-3"]);
  expect(times.at(-1)).toBe(200);
  expect(running.at(-1)).toBe(false);
  // Playing again goes on to the picture after it.
  player.toggle();
  for (let i = 0; i < 8; i++) step(16);
  expect(pictures).toEqual(["4-0", "0-3", "3-4"]);
});
