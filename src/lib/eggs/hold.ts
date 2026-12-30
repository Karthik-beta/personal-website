const HOLD = 600;

/** Runs `done` after a press held in one place. The click that ends it is dropped. */
export function onHold(event: PointerEvent, done: () => void) {
  if (event.button !== 0) return;
  const stop = new AbortController();
  const { signal } = stop;
  const timer = setTimeout(() => {
    stop.abort();
    const drop = (click: Event) => {
      click.preventDefault();
      click.stopPropagation();
    };
    window.addEventListener("click", drop, { capture: true, once: true });
    // A press the browser takes over (to scroll, say) ends in pointercancel, with no click to drop.
    const over = () =>
      setTimeout(() => window.removeEventListener("click", drop, { capture: true }));
    window.addEventListener("pointerup", over, { once: true });
    window.addEventListener("pointercancel", over, { once: true });
    done();
  }, HOLD);
  signal.addEventListener("abort", () => clearTimeout(timer));
  const end = () => stop.abort();
  window.addEventListener("pointerup", end, { signal });
  window.addEventListener("pointercancel", end, { signal });
  window.addEventListener(
    "pointermove",
    (move) => {
      if (Math.hypot(move.clientX - event.clientX, move.clientY - event.clientY) > 10) end();
    },
    { signal },
  );
}
