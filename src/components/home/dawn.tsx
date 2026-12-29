"use client";

import { useEffect, useRef } from "react";
import { cn } from "@/lib/cn";
import { day, night, smooth } from "@/lib/motion/palette";

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const gold = [255, 200, 87];
const light = rgb(day);

/** Night turns to day in the Earth's own dots: small lights that grow until they are the page. */
function paint(canvas: HTMLCanvasElement) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  if (!width) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  const g = canvas.getContext("2d")!;
  g.scale(ratio, ratio);
  g.fillStyle = night;
  g.fillRect(0, 0, width, height);
  const gap = width >= 768 ? 26 : 19;
  const rowHeight = gap * 0.866;
  const rows = Math.ceil(height / rowHeight) + 1;
  for (let row = 0; row < rows; row++) {
    const t = row / (rows - 2.5);
    const y = row * rowHeight;
    // The last dots touch, so from here the day is solid.
    if (t > 0.74) {
      g.fillStyle = day;
      g.fillRect(0, y - gap * 0.3, width, height);
    }
    const radius = gap * 0.6 * Math.pow(t / 0.9, 1.9);
    const mix = smooth((t - 0.2) / 0.65);
    g.fillStyle = `rgb(${gold.map((c, i) => Math.round(c + (light[i] - c) * mix)).join()})`;
    g.beginPath();
    for (let x = row % 2 ? -gap / 2 : 0; x < width + gap; x += gap) {
      g.moveTo(x + radius, y);
      g.arc(x, y, radius, 0, 7);
    }
    g.fill();
    if (t > 0.74) break;
  }
}

/** The band between a night section and a day one; `dusk` is the same band upside down. */
export function Dawn({ dusk = false }: { dusk?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const observer = new ResizeObserver(() => paint(canvas));
    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);
  return (
    <canvas
      ref={ref}
      aria-hidden
      className={cn("block h-56 w-full md:h-84", dusk && "-scale-y-100")}
    />
  );
}
