import { useEffect, useRef } from "react";

// Demos take turns: two playing side by side would fight for attention.
let line: Promise<unknown> = Promise.resolve();

/**
 * Presses a demo's own buttons once, the first time it is on screen, so a reader who never
 * clicks still sees it work. Steps are [ms after the start, which button]. The reader's own
 * click or key press takes over for good. Nothing plays under reduced motion.
 */
export function useAutoplay(steps: readonly (readonly [number, number])[]) {
  const ref = useRef<HTMLDivElement>(null);
  const script = useRef(steps);

  useEffect(() => {
    const root = ref.current;
    if (!root || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timers: number[] = [];
    let stopped = false;
    let finish = () => {};
    const button = (i: number) => root.querySelectorAll("button")[i];
    // A demo talking to itself shouldn't interrupt a screen reader.
    const live = root.querySelector("[aria-live]");
    live?.setAttribute("aria-live", "off");

    function stop() {
      stopped = true;
      timers.forEach(clearTimeout);
      observer.disconnect();
      live?.setAttribute("aria-live", "polite");
      finish();
    }
    const takeOver = (event: Event) => event.isTrusted && stop();

    function play() {
      if (stopped) return;
      timers = script.current.flatMap(([at, i]) => [
        window.setTimeout(() => button(i)?.classList.add("tap"), at),
        window.setTimeout(() => {
          button(i)?.classList.remove("tap");
          button(i)?.click();
        }, at + 450),
      ]);
      const last = script.current.at(-1)![0];
      return new Promise<void>((resolve) => {
        finish = resolve;
        timers.push(window.setTimeout(resolve, last + 1600));
      });
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        line = line.then(play);
      },
      { threshold: 0.6 },
    );
    observer.observe(root);
    root.addEventListener("pointerdown", takeOver, true);
    root.addEventListener("keydown", takeOver, true);
    return () => {
      stop();
      root.removeEventListener("pointerdown", takeOver, true);
      root.removeEventListener("keydown", takeOver, true);
    };
  }, []);

  return ref;
}
