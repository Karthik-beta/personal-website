import { dusk, lit, sea, smooth } from "./palette";
import type { Frame } from "./player";
import { isLand } from "./world";

// The hero: one light becomes the lights of the whole Earth, and that Earth becomes one light
// again. One camera move that never stops. `z` is the zoom: the Earth fills its space at 0 and is
// a single light near -2.4. That light is also a dot on the next Earth, whose zoom is z + STEP,
// so the end of a loop is the start of the next.

/** x, y, z on a unit sphere, then a fixed random number so the lights don't come on in a ring. */
type Dot = [number, number, number, number];

const DOT = 0.0107;
const STEP = -Math.log(DOT);
const START = 2.4;
/** Zoom at which the Earth starts turning; the first light then turns with it. */
const TURN = 0.22;
const RAD = Math.PI / 180;

const ramp = (z: number, from: number, to: number) => smooth((from - z) / (from - to));

/** Dots on a 2-degree grid, thinned towards the poles so they stay evenly spaced. */
export function dots(
  keep: (latitude: number, column: number) => boolean,
  north: number,
  south: number,
) {
  const found: Dot[] = [];
  for (let latitude = north, row = 0; latitude >= south; latitude -= 2, row++) {
    const la = latitude * RAD;
    let last = -Infinity;
    for (let i = 0; i < 180; i++) {
      const step = Math.floor(i * Math.cos(la));
      if (step === last || !keep(latitude, i)) continue;
      last = step;
      const lo = (-179 + i * 2) * RAD;
      const random = ((i * 7919 + row * 104729) % 97) / 97;
      found.push([Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la), random]);
    }
  }
  return found;
}

/** Where the sun is overhead now, so the lit side of the Earth is where it is daytime. */
function sunDirection(now: Date): [number, number, number] {
  const year = now.getUTCFullYear();
  const day =
    (Date.UTC(year, now.getUTCMonth(), now.getUTCDate()) - Date.UTC(year, 0, 0)) / 86_400_000;
  const declination = -0.409 * Math.cos((2 * Math.PI * (day + 10)) / 365);
  const longitude = ((12 - now.getUTCHours() - now.getUTCMinutes() / 60) * Math.PI) / 12;
  return [
    Math.cos(declination) * Math.cos(longitude),
    Math.cos(declination) * Math.sin(longitude),
    Math.sin(declination),
  ];
}

function people(n: number) {
  if (n < 1e6) {
    // toLocaleString would load the browser's number formats in the middle of the first frames.
    const digits = String(Math.round(Number(n.toPrecision(2))));
    return `${digits.replace(/\B(?=(\d{3})+$)/g, ",")} people`;
  }
  if (n < 1e9) return `${Math.round(n / 1e6)} million people`;
  return `${(n / 1e9).toFixed(n < 7.95e9 ? 1 : 0).replace(".0", "")} billion people`;
}

// Time spent at each zoom: a long, slow look at the Earth and a short breath at the single light.
const SAMPLES = 1400;
const elapsed = [0];
for (let i = 0; i < SAMPLES; i++) {
  const z = START - ((i + 0.5) / SAMPLES) * STEP;
  const near = (c: number) =>
    Math.min(Math.abs(z - c), Math.abs(z - c + STEP), Math.abs(z - c - STEP));
  const slow =
    1 + 17 * Math.exp(-((near(-0.06) / 0.13) ** 2)) + 1.6 * Math.exp(-((near(2.2) / 0.3) ** 2));
  elapsed.push(elapsed[i] + (STEP / SAMPLES) * 1500 * slow);
}
export const LOOP = elapsed[SAMPLES];
const timeOf = (z: number) => elapsed[Math.round(((START - z) / STEP) * SAMPLES)];
/** The moment the whole Earth is in view: the still frame for reduced motion. */
export const WHOLE = timeOf(0.02);
const turnFrom = timeOf(TURN);
const turnTo = timeOf(-0.36);

function zoomAt(time: number) {
  let low = 0;
  let high = SAMPLES;
  while (high - low > 1) {
    const middle = (low + high) >> 1;
    if (elapsed[middle] <= time) low = middle;
    else high = middle;
  }
  const part = (time - elapsed[low]) / (elapsed[high] - elapsed[low]);
  return START - ((low + part) / SAMPLES) * STEP;
}

/** Draws the loop; `caption` gets the line under the headline and how visible it is. `yours` is the
 *  visitor's own light as "latitude,longitude", once they have found it (ADR 0045). */
export function createGlobe(
  caption: (text: string, opacity: number) => void,
  firstLine: string,
  yours?: () => string | undefined,
) {
  const landDots = dots((la, i) => isLand((78 - la) / 2, i), 78, -56);
  // Only needed once the Earth shrinks, so the first picture doesn't wait for them.
  let seaDots: Dot[] | undefined;
  const sun = sunDirection(new Date());

  // The first light: the land dot nearest Bengaluru, which the camera starts on.
  const home = [12.97 * RAD, 77.59 * RAD];
  const h = [
    Math.cos(home[0]) * Math.cos(home[1]),
    Math.cos(home[0]) * Math.sin(home[1]),
    Math.sin(home[0]),
  ];
  const near = (p: Dot) => p[0] * h[0] + p[1] * h[1] + p[2] * h[2];
  const first = landDots.reduce((best, p) => (near(p) > near(best) ? p : best));
  const latitude = Math.asin(first[2]);
  const longitude = Math.atan2(first[1], first[0]);

  function earth(
    g: CanvasRenderingContext2D,
    X: number,
    Y: number,
    R: number,
    z: number,
    turn: number,
  ) {
    const r = R * Math.exp(z);
    const disc = (colour: string, alpha: number) => {
      if (alpha <= 0) return;
      g.globalAlpha = alpha;
      g.fillStyle = colour;
      g.beginPath();
      g.arc(X, Y, r, 0, 7);
      g.fill();
      g.globalAlpha = 1;
    };

    if (z > -2.2 && z < 2.1) {
      const ca = Math.cos(latitude);
      const sa = Math.sin(latitude);
      const co = Math.cos(longitude + turn);
      const so = Math.sin(longitude + turn);
      const paths = dusk.map(() => new Path2D());
      // How far the lights have spread from the first one, as an angle.
      const front = z > 0 ? 0.028 * Math.pow(2.5 / 0.028, (2 - z) / 2) : 9;
      const edge = z > 0 ? R * (0.72 + 0.56 * ramp(z, 0.35, 0)) : 9e9;
      const night = ramp(z, 0.1, -0.02) * (1 - ramp(z, -0.3, -0.8));
      const merge = ramp(z, -0.55, -1.95);
      const size = r * (DOT + 0.0185 * merge);
      disc(sea, ramp(z, 0.5, 0));

      const put = (p: Dot, water: boolean) => {
        if (p === first && z > TURN) return;
        const u = p[0] * co + p[1] * so;
        const facing = u * ca + p[2] * sa;
        if (facing < 0.02) return;
        const x = (p[1] * co - p[0] * so) * r;
        const y = (p[2] * ca - u * sa) * r;
        const distance = Math.hypot(x, y);
        if (distance > edge * 1.4) return;
        const angle = () => Math.acos(Math.min(1, facing)) * (0.8 + p[3] * 0.4);
        const on = water
          ? smooth((merge * 2.6 - angle()) / 0.7)
          : front >= 9
            ? 1
            : smooth((front - angle()) / (front * 0.4));
        const visible = on * (1 - smooth((distance / edge - 1) / 0.4)) * smooth(facing * 5);
        if (visible < 0.02) return;
        const q = size * (0.5 + 0.5 * facing) * visible;
        const day = smooth((p[0] * sun[0] + p[1] * sun[1] + p[2] * sun[2] + 0.12) / 0.3);
        const light = water ? 1 : 1 - night * (1 - day);
        const path = paths[Math.min(5, Math.floor(light * 6))];
        path.moveTo(X + x + q, Y - y);
        path.arc(X + x, Y - y, q, 0, 7);
      };
      for (const p of landDots) put(p, false);
      if (merge > 0) {
        seaDots ??= dots((la, i) => !isLand(Math.round((78 - la) / 2), i), 89, -89);
        for (const p of seaDots) put(p, true);
      }
      dusk.forEach((colour, i) => {
        g.fillStyle = colour;
        g.fill(paths[i]);
      });

      const place = z < TURN && yours?.();
      if (place) {
        const [la, lo] = place.split(",").map((degrees) => Number(degrees) * RAD);
        const u = Math.cos(la) * Math.cos(lo - longitude - turn);
        const facing = u * ca + Math.sin(la) * sa;
        const alpha = ramp(z, TURN, 0) * (1 - merge) * smooth(facing * 5);
        if (alpha > 0) {
          g.globalAlpha = alpha;
          g.fillStyle = "#ffffff";
          g.beginPath();
          const x = Math.cos(la) * Math.sin(lo - longitude - turn) * r;
          g.arc(X + x, Y - (Math.sin(la) * ca - u * sa) * r, r * 0.018, 0, 7);
          g.fill();
          g.globalAlpha = 1;
        }
      }
    }

    if (z < -1.75) {
      const glow = ramp(z, -1.7, -2.2) * smooth(z + STEP - 0.9);
      if (glow > 0) {
        const halo = g.createRadialGradient(X, Y, r * 0.6, X, Y, r * 4.2);
        halo.addColorStop(0, `rgba(255,200,87,${0.36 * glow})`);
        halo.addColorStop(0.45, `rgba(255,200,87,${0.1 * glow})`);
        halo.addColorStop(1, "rgba(255,200,87,0)");
        g.fillStyle = halo;
        g.fillRect(X - r * 4.2, Y - r * 4.2, r * 8.4, r * 8.4);
      }
      disc(lit, ramp(z, -1.8, -2.1));
    }
  }

  return (g: CanvasRenderingContext2D, { time, width, height }: Frame) => {
    const wide = width >= 768;
    const R = wide ? Math.min(height * 0.42, width * 0.25) : width * 0.4;
    const X = wide ? width * 0.735 : width / 2;
    const Y = wide ? height * 0.5 : R + 8;
    const z = zoomAt(Math.min(time, LOOP - 0.01));
    const turn =
      time > turnFrom && time < turnTo
        ? smooth((time - turnFrom) / (turnTo - turnFrom)) * Math.PI * 2
        : 0;
    if (z < -2) earth(g, X, Y, R, z + STEP, 0);
    earth(g, X, Y, R, z, turn);
    if (z > TURN) earth(g, X, Y, R, z - STEP, 0);

    if (z > 1.72) caption(firstLine, 1 - ramp(z, 1.9, 1.72));
    else if (z > -1.45) {
      caption(
        people(Math.exp(Math.min(1, (1.95 - z) / 1.9) * Math.log(8e9))),
        ramp(z, 1.72, 1.55) * (1 - ramp(z, -1.2, -1.45)),
      );
    } else caption(firstLine, ramp(z, -1.5, -1.75));
  };
}
