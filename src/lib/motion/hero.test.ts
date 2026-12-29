import { afterEach, expect, test } from "bun:test";
import { heroSources } from "../../../scripts/build-hero";
import { home } from "@/content/home";
import { takeHero } from "./hero";
import built from "./hero-inline.json";

const names = [
  "document",
  "devicePixelRatio",
  "matchMedia",
  "Path2D",
  "requestAnimationFrame",
  "cancelAnimationFrame",
  "IntersectionObserver",
  "ResizeObserver",
];
const globals = globalThis as Record<string, unknown>;
const saved = names.map((name) => globals[name]);
afterEach(() => names.forEach((name, i) => (globals[name] = saved[i])));

/** A page with the hero in it, enough for the loop to run. */
function page(reduced = false) {
  let resized = () => {};
  let loops = 0;
  const count = { textContent: home.hero.everyone, style: { opacity: "" } };
  const g = new Proxy({}, { get: () => () => ({ addColorStop() {} }), set: () => true });
  const canvas = {
    clientWidth: 390,
    clientHeight: 780,
    dataset: { firstLine: home.hero.firstLight },
    nextElementSibling: count,
    getContext: () => (loops++, g),
  } as unknown as HTMLCanvasElement;
  class Observer {
    constructor(callback: () => void) {
      resized = callback;
    }
    observe() {}
    disconnect() {}
  }
  Object.assign(globals, {
    document: { querySelector: () => canvas, addEventListener() {} },
    devicePixelRatio: 1,
    matchMedia: () => ({ matches: reduced }),
    Path2D: class {
      moveTo() {}
      arc() {}
    },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame: () => {},
    IntersectionObserver: Observer,
    ResizeObserver: Observer,
  });
  return { canvas, count, paint: () => resized(), loops: () => loops };
}

test("the script in the page is built from today's sources", async () => {
  // If this fails, run `bun run hero:build`.
  expect(built.hash).toBe((await heroSources()).hash);
});

test("the script starts on the whole Earth, matching the words already in the page", () => {
  const { canvas, count, paint } = page();
  new Function(built.code)();
  expect("hero" in canvas).toBe(true);
  count.textContent = "";
  paint();
  expect(count.textContent).toBe(home.hero.everyone);
});

test("React takes over the running loop instead of starting a second one", () => {
  const { canvas, loops } = page();
  new Function(built.code)();
  const seen: boolean[] = [];
  const player = takeHero(canvas, (running) => seen.push(running));
  expect(loops()).toBe(1);
  player.toggle();
  expect(seen).toEqual([true, false]);
  // Leaving and coming back: nothing is left on the canvas, so it starts afresh.
  takeHero(canvas, () => {});
  expect(loops()).toBe(2);
});

test("under reduced motion React learns that nothing is running", () => {
  const { canvas } = page(true);
  new Function(built.code)();
  const seen: boolean[] = [];
  takeHero(canvas, (running) => seen.push(running));
  expect(seen).toEqual([false]);
});
