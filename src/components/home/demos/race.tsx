"use client";

import { useEffect, useState } from "react";
import { DemoButton, Dot, Outcome } from "./parts";
import { useAutoplay } from "./use-autoplay";

const RUNS = 13;
const engines = [
  { name: "The one I kept", ms: 1714 },
  { name: "The faster one", ms: 796, failedRun: 8 },
];
const FINISH = 2150;

export function RaceDemo() {
  /** Milliseconds since the start; null before the first race. */
  const [time, setTime] = useState<number | null>(null);
  const [race, setRace] = useState(0);
  const ref = useAutoplay([[800, 0]]);
  const finished = time !== null && time >= FINISH;

  useEffect(() => {
    if (!race) return;
    const start = performance.now();
    let frame = 0;
    const tick = () => {
      const now = performance.now() - start;
      setTime(now);
      if (now < FINISH) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [race]);

  return (
    <div ref={ref}>
      {engines.map(({ name, ms, failedRun }) => (
        <div key={name} className="mb-5">
          <p className="mb-2 flex justify-between">
            {name} <span className="text-muted tabular-nums">{ms.toLocaleString("en-US")} ms</span>
          </p>
          <div aria-hidden className="grid grid-cols-13 gap-2">
            {Array.from({ length: RUNS }, (_, i) => (
              <Dot
                key={i}
                tone={
                  finished && i === failedRun
                    ? "failed"
                    : time !== null && time >= (ms * (i + 1)) / RUNS
                      ? "on"
                      : "off"
                }
              />
            ))}
          </div>
        </div>
      ))}
      <Outcome>
        {time === null
          ? "Two engines for Blinkql, my tool for querying data files."
          : finished
            ? "The faster one failed 1 run in 13 and slowed down other queries. I turned it down."
            : ""}
      </Outcome>
      <DemoButton
        onClick={() => {
          setTime(0);
          setRace(race + 1);
        }}
      >
        Race them at real speed
      </DemoButton>
    </div>
  );
}
