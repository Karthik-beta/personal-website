export type Frame = {
  /** Which picture. */
  index: number;
  /** The picture it grows out of. */
  from: number;
  /** Milliseconds into this picture. */
  time: number;
  /** Eased zoom progress, 0 to 1. */
  zoomed: number;
  width: number;
  height: number;
};

/** How long to stand still after a press on a link to another page, in case it never opens. */
const LEAVING = 4000;

/** After a pick: how much faster the picture under way finishes, and the picked one arrives. */
const FINISH = 4;
const ARRIVE = 1.8;

export type Player = {
  /** Plays or pauses. Returns whether it now runs. */
  toggle: () => boolean;
  /** Goes on from what is on screen to one picture, then stays on it. */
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
  let from = count - 1;
  let time = still ? zoom : start;
  let running = !still;
  let picked = -1;
  let speed = 1;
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
    draw(g, { index, from, time, zoomed, width, height });
    // A pick is named at once, while the picture is still on its way.
    const name = picked >= 0 ? picked : zoomed > 0.35 ? index : from;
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
    const passed = Math.min(50, now - last);
    last = now;
    if (picked >= 0) {
      // Speeds up gently, and lands on the picked picture as gently.
      const aim = index === picked ? Math.min(ARRIVE, (zoom - time) / 400 + 0.1) : FINISH;
      speed += (aim - speed) * Math.min(1, passed / 120);
    } else speed = 1;
    time += passed * speed;
    if (index === picked && time >= zoom) {
      time = zoom;
      picked = -1;
      setRunning(false);
    }
    if (time >= zoom + (picked < 0 ? hold : 0) && running) {
      time = 0;
      from = index;
      index = picked < 0 ? (index + 1) % count : picked;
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
    const link = (event.target as Element).closest?.<HTMLAnchorElement>("a[href]");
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
      picked = -1;
      setRunning(!running);
      return running;
    },
    show(next) {
      if (still) {
        index = next;
        paint();
      } else {
        picked = next;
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
