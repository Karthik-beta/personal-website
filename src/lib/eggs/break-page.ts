import { eggs } from "@/content/eggs";

export type Report = { down: number; pieces: number; server: string };

const parts =
  "header a, header button, main :is(h1, h2, h3, p, li, dl, figure, img, table, button, a)";

/** What is on screen, top to bottom, without pieces that are inside another piece. */
function piecesOnScreen() {
  const pieces: Element[] = [];
  for (const element of document.querySelectorAll(parts)) {
    if (!element.checkVisibility() || pieces.some((piece) => piece.contains(element))) continue;
    if (getComputedStyle(element).display === "inline") continue;
    const box = element.getBoundingClientRect();
    if (box.width && box.bottom > 0 && box.top < innerHeight) pieces.push(element);
    if (pieces.length === 40) break;
  }
  return pieces;
}

/**
 * Breaks the page on screen and mends it, telling the story as it goes. It only plays animations
 * over the page, so stopping it (the returned function) puts everything back at once.
 */
export function breakPage(
  say: (text: string, at: number) => void,
  finish: (report: Report) => void,
) {
  const { log } = eggs.break;
  const started = performance.now();
  const now = () => Math.round(performance.now() - started);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const playing: Animation[] = [];
  let stopped = false;
  const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

  const play = (element: Element, frames: Keyframe[], timing: KeyframeAnimationOptions) => {
    const animation = element.animate(frames, { fill: "forwards", ...timing });
    playing.push(animation);
    return animation;
  };

  async function askServer() {
    const asked = performance.now();
    try {
      const answer = await fetch(location.pathname, {
        method: "HEAD",
        cache: "no-store",
        signal: AbortSignal.timeout(3000),
      });
      if (answer.ok) return Math.round(performance.now() - asked);
    } catch {
      // Offline or slow: the story says so.
    }
  }

  async function run() {
    scrollTo({ top: 0, behavior: "instant" });
    say(log.pressed, now());
    await wait(900);
    if (stopped) return;

    say(log.lights, now());
    const lights = [...document.querySelectorAll("main canvas")]
      .filter((canvas) => canvas.checkVisibility())
      .map((canvas) =>
        play(canvas, [{ opacity: 1 }, { opacity: 0.35, offset: 0.5 }, { opacity: 0 }], {
          duration: 1100,
          easing: still ? "linear" : "steps(5)",
        }),
      );
    await wait(1300);
    if (stopped) return;

    say(log.falling, now());
    const pieces = piecesOnScreen();
    const falls: Animation[] = [];
    for (const [i, piece] of pieces.entries()) {
      const drop = innerHeight - piece.getBoundingClientRect().top + 40;
      const lean = (i % 2 ? 1 : -1) * (4 + (i % 4) * 3);
      falls.push(
        still
          ? play(piece, [{ opacity: 1 }, { opacity: 0 }], { duration: 300 })
          : play(
              piece,
              [
                { translate: "0 0", rotate: "0deg" },
                { translate: "0 6px", rotate: `${lean / 4}deg`, offset: 0.35, easing: "ease-in" },
                { translate: `0 ${drop}px`, rotate: `${lean}deg` },
              ],
              { duration: 1100 },
            ),
      );
      await wait(70);
      if (stopped) return;
    }
    await wait(700);
    if (stopped) return;

    say(log.pager, now());
    const [server] = await Promise.all([askServer(), wait(1200)]);
    if (stopped) return;
    say(server === undefined ? log.silent : log.fine(server), now());
    await wait(1500);
    if (stopped) return;
    say(log.found, now());
    await wait(1300);
    if (stopped) return;

    say(log.fixing, now());
    for (const fall of falls) {
      fall.updatePlaybackRate(-1.8);
      fall.play();
      await wait(70);
      if (stopped) return;
    }
    lights.forEach((light) => light.reverse());
    // allSettled: stopping cancels them.
    await Promise.allSettled([...falls, ...lights].map((animation) => animation.finished));
    if (stopped) return;
    const down = now();
    playing.forEach((animation) => animation.cancel());
    finish({
      down,
      pieces: pieces.length,
      server: server === undefined ? "No answer" : `Fine, ${server} ms`,
    });
  }
  void run();

  return () => {
    stopped = true;
    playing.forEach((animation) => animation.cancel());
  };
}
