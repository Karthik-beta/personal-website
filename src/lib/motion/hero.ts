import { createGlobe, LOOP, WHOLE } from "./globe";
import { createPlayer, type Player } from "./player";

type Running = { player: Player; running: boolean; onRunning?: (running: boolean) => void };
type HeroCanvas = HTMLCanvasElement & { hero?: Running };

const YOURS = "karthik.nz:light";

/** Starts the hero's loop on its canvas, beginning with the whole Earth. The count is written to
 *  the element after the canvas. */
export function startHero(canvas: HTMLCanvasElement): Running {
  const count = canvas.nextElementSibling as HTMLElement;
  try {
    canvas.dataset.yours = localStorage.getItem(YOURS) ?? "";
  } catch {
    // Storage blocked: the visitor's light lasts for this page view only.
  }
  const draw = createGlobe(
    (text, opacity) => {
      if (count.textContent !== text) count.textContent = text;
      count.style.opacity = String(opacity);
    },
    canvas.dataset.firstLine ?? "",
    () => canvas.dataset.yours,
  );
  const hero = { running: true } as Running;
  hero.player = createPlayer({
    canvas,
    count: 1,
    zoom: WHOLE,
    hold: LOOP - WHOLE,
    start: WHOLE,
    draw,
    onRunning(running) {
      hero.running = running;
      hero.onRunning?.(running);
    },
  });
  return hero;
}

/** For the script in the page's HTML (hero-inline.ts): starts before React and leaves the loop on
 *  the canvas. */
export function leaveHero(canvas: HTMLCanvasElement | null) {
  if (canvas) (canvas as HeroCanvas).hero = startHero(canvas);
}

/** For React: takes over the loop the page already started, or starts one after a page change,
 *  where that script doesn't run. */
export function takeHero(canvas: HeroCanvas, onRunning: (running: boolean) => void) {
  const hero = canvas.hero ?? startHero(canvas);
  delete canvas.hero;
  hero.onRunning = onRunning;
  onRunning(hero.running);
  return hero.player;
}

/** Remembers the visitor's own light, as "latitude,longitude", and shows it on this Earth. */
export function keepLight(canvas: HTMLCanvasElement | null, place: string) {
  if (canvas) canvas.dataset.yours = place;
  try {
    localStorage.setItem(YOURS, place);
  } catch {
    // Storage blocked: see startHero.
  }
}
