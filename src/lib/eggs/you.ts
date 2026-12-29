import { dots } from "@/lib/motion/globe";
import { dusk, lit, sea, smooth } from "@/lib/motion/palette";
import type { Frame } from "@/lib/motion/player";
import { isLand } from "@/lib/motion/world";
import zones from "./zones.json";

const RAD = Math.PI / 180;

/** The dot of land nearest the visitor's time zone, as degrees. `offset` is minutes ahead of UTC,
 *  for zones with no place, such as UTC itself. */
export function yourPlace(zone: string, offset: number): [number, number] {
  const [la, lo] = (zones as Record<string, number[]>)[zone] ?? [20, offset / 4];
  const to = [
    Math.cos(la * RAD) * Math.cos(lo * RAD),
    Math.cos(la * RAD) * Math.sin(lo * RAD),
    Math.sin(la * RAD),
  ];
  const near = (p: number[]) => p[0] * to[0] + p[1] * to[1] + p[2] * to[2];
  const dot = dots((latitude, i) => isLand((78 - latitude) / 2, i), 78, -56).reduce((best, p) =>
    near(p) > near(best) ? p : best,
  );
  return [Math.asin(dot[2]) / RAD, Math.atan2(dot[1], dot[0]) / RAD];
}

/** Draws the Earth turned to one place, its lights dimming until only that one is lit. */
export function createYou([la, lo]: [number, number]) {
  const land = dots((latitude, i) => isLand((78 - latitude) / 2, i), 78, -56);
  // Bengaluru, where the hero's Earth starts.
  const from = [13, 77.5];
  const turn = ((((lo - from[1]) % 360) + 540) % 360) - 180;

  return (g: CanvasRenderingContext2D, { time, zoomed, width, height }: Frame) => {
    const wide = width >= 768;
    const r = wide ? Math.min(height * 0.42, width * 0.25) : width * 0.4;
    const X = wide ? width * 0.735 : width / 2;
    const Y = wide ? height * 0.5 : r + 8;
    const latitude = (from[0] + (la - from[0]) * zoomed) * RAD * 0.7;
    const longitude = (from[1] + turn * zoomed) * RAD;
    const [ca, sa, co, so] = [
      Math.cos(latitude),
      Math.sin(latitude),
      Math.cos(longitude),
      Math.sin(longitude),
    ];
    const project = (p: number[]) => {
      const u = p[0] * co + p[1] * so;
      return {
        facing: u * ca + p[2] * sa,
        x: X + (p[1] * co - p[0] * so) * r,
        y: Y - (p[2] * ca - u * sa) * r,
      };
    };
    const disc = (x: number, y: number, size: number) => {
      g.beginPath();
      g.arc(x, y, size, 0, 7);
      g.fill();
    };

    g.fillStyle = sea;
    disc(X, Y, r);
    for (const [colour, alpha] of [
      [dusk[0], 1],
      [lit, 1 - smooth(zoomed * 1.4)],
    ] as const) {
      if (alpha <= 0) continue;
      g.fillStyle = colour;
      g.globalAlpha = alpha;
      for (const p of land) {
        const { facing, x, y } = project(p);
        if (facing > 0.02) disc(x, y, r * 0.0107 * (0.5 + 0.5 * facing) * smooth(facing * 5));
      }
    }
    g.globalAlpha = 1;

    const { x, y } = project([
      Math.cos(la * RAD) * Math.cos(lo * RAD),
      Math.cos(la * RAD) * Math.sin(lo * RAD),
      Math.sin(la * RAD),
    ]);
    const on = smooth((zoomed - 0.6) / 0.4);
    if (!on) return;
    const breath = 1 + 0.12 * Math.sin(time / 700);
    const glow = g.createRadialGradient(x, y, 0, x, y, r * 0.2 * breath);
    glow.addColorStop(0, `rgba(255,200,87,${0.55 * on})`);
    glow.addColorStop(1, "rgba(255,200,87,0)");
    g.fillStyle = glow;
    disc(x, y, r * 0.2 * breath);
    g.fillStyle = "#ffffff";
    disc(x, y, r * 0.021 * on);
  };
}
