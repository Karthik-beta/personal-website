export type Frame = {
  /** Which picture. */
  index: number;
  /** Milliseconds into this picture. */
  time: number;
  /** Eased zoom progress, 0 to 1. */
  zoomed: number;
  width: number;
  height: number;
};

/** How long to stand still after a press on a link to another page, in case it never opens. */
const LEAVING = 4000;

export type Player = {
  /** Plays or pauses. Returns whether it now runs. */
  toggle: () => boolean;
  /** Shows one picture, then stays on it. */
  show: (index: number) => void;
  destroy: () => void;
};

/**
 * Drives an endless canvas loop of `count` pictures, each zooming in for `zoom` ms and staying
 * for `hold` ms. It draws only while on screen, and not at all under reduced motion, where it
 * paints one finished frame. It gives way to the page: a slow device draws less often, and nothing
 * is drawn while the next page opens (ADR 0043).
 */
export function createPlayer({
  canvas,
  count,
  zoom,
  hold,
  start,
  draw,
  onPicture,
  onRunning,
}: {
  canvas: HTMLCanvasElement;
  count: number;
  zoom: number;
  hold: number;
  /** Where in the first picture to begin, in ms. */
  start: number;
  draw: (g: CanvasRenderingContext2D, frame: Frame) => void;
  onPicture?: (index: number) => void;
  onRunning: (running: boolean) => void;
}): Player {
  const g = canvas.getContext("2d")!;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let index = 0;
  let time = still ? zoom : start;
  let running = !still;
  let stopWhenShown = false;
  let visible = false;
  let last = 0;
  let frame = 0;
  let named = -1;
  let cost = 0;
  let painted = 0;
  let leaving: ReturnType<typeof setTimeout> | undefined;

  function paint() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width) return;
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(width * ratio);
    const h = Math.round(height * ratio);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    g.clearRect(0, 0, width, height);
    const t = Math.min(1, time / zoom);
    const zoomed = t * t * t * (t * (6 * t - 15) + 10);
    draw(g, { index, time, zoomed, width, height });
    const name = zoomed > 0.35 ? index : (index + count - 1) % count;
    if (name !== named) {
      named = name;
      onPicture?.(name);
    }
  }

  function setRunning(next: boolean) {
    running = next;
    onRunning(next);
    wake();
  }

  function tick(now: number) {
    frame = 0;
    if (!running || !visible) return;
    // A long gap (a background tab) counts as one frame, so the picture never jumps.
    time += Math.min(50, now - last);
    last = now;
    if (stopWhenShown && time >= zoom) {
      time = zoom;
      stopWhenShown = false;
      setRunning(false);
    }
    if (time >= zoom + hold) {
      time = 0;
      index = (index + 1) % count;
    }
    // Drawing gets at most a third of a slow device's time.
    if (now - painted >= cost * 3 || !running) {
      const started = performance.now();
      paint();
      cost = performance.now() - started;
      painted = now;
    }
    if (running) frame = requestAnimationFrame(tick);
  }

  function wake() {
    if (frame || leaving || !running || !visible) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function onClick(event: MouseEvent) {
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[href]");
    if (!link || link.target || link.origin !== location.origin) return;
    if (link.pathname === location.pathname) return;
    cancelAnimationFrame(frame);
    clearTimeout(leaving);
    frame = 0;
    leaving = setTimeout(() => {
      leaving = undefined;
      wake();
    }, LEAVING);
  }
  document.addEventListener("click", onClick);

  const onScreen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    wake();
  });
  onScreen.observe(canvas);
  const resize = new ResizeObserver(paint);
  resize.observe(canvas);
  onRunning(running);

  return {
    toggle() {
      stopWhenShown = false;
      setRunning(!running);
      return running;
    },
    show(next) {
      index = next;
      time = still ? zoom : 0;
      if (still) paint();
      else {
        stopWhenShown = true;
        setRunning(true);
      }
    },
    destroy() {
      onScreen.disconnect();
      resize.disconnect();
      document.removeEventListener("click", onClick);
      cancelAnimationFrame(frame);
      clearTimeout(leaving);
    },
  };
}
