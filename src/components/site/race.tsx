"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { race } from "@/content/race";
import { cn } from "@/lib/cn";

// The Blinkql replay (ADR 0038): two panes fill after the times that were really measured, so a
// visitor waits the 13 seconds. It runs only when asked to.

export type RaceState = {
  /** `blank` before a first run on /decisions, so the picture doesn't give the answer away. */
  phase: "blank" | "running" | "done";
  /** Seconds since the start, while running. */
  elapsed: number;
};

/** The clock behind the panes. `start` "done" shows the result straight away, as on the home page. */
export function useRace(start: "blank" | "done") {
  const [state, setState] = useState<RaceState>({ phase: start, elapsed: 0 });
  const timer = useRef<number | undefined>(undefined);

  const stop = useCallback(() => window.clearInterval(timer.current), []);
  useEffect(() => stop, [stop]);

  const settle = useCallback(() => {
    stop();
    setState({ phase: "done", elapsed: race.all.seconds });
  }, [stop]);

  const run = useCallback(() => {
    stop();
    const startedAt = performance.now();
    setState({ phase: "running", elapsed: 0 });
    timer.current = window.setInterval(() => {
      const elapsed = (performance.now() - startedAt) / 1000;
      if (elapsed >= race.all.seconds) settle();
      else setState({ phase: "running", elapsed });
    }, 50);
  }, [settle, stop]);

  return { state, run, settle };
}

// Made-up cell widths, always the same ones, so the server and the browser agree.
const cells = Array.from({ length: 60 }, (_, i) => 25 + ((i * 7919 + 37) % 65));

function Pane({
  side,
  state: { phase, elapsed },
}: {
  side: { label: string; seconds: number; result: string };
  state: RaceState;
}) {
  const drawn = phase === "done" || (phase === "running" && elapsed >= side.seconds);
  return (
    <div className="grid grid-rows-[1fr_auto] overflow-hidden rounded-control bg-paper text-ink dark:bg-surface">
      <div className="grid grid-rows-[1fr_auto] gap-0.5 border-b border-rule px-3 py-2.5 sm:px-4 sm:py-3.5">
        <p className="text-xs sm:text-sm">{side.label}</p>
        {/* While it runs the digits change ten times a second: the end result is announced below. */}
        <p
          aria-hidden={phase === "running" || undefined}
          className="min-h-lh text-xl font-semibold tabular-nums sm:text-2xl"
        >
          {drawn ? side.result : phase === "running" && `${elapsed.toFixed(1)} s`}
        </p>
      </div>
      <div
        aria-hidden
        className={cn(
          "grid h-46 grid-cols-3 content-start overflow-hidden sm:grid-cols-5 lg:h-66",
          !drawn && "invisible",
        )}
      >
        {cells.map((width, index) => (
          <span
            key={index}
            className="flex h-7 items-center border-r border-b border-rule px-2 last:border-r-0"
          >
            <span className="h-1.5 rounded-mark bg-rule-strong/45" style={{ width: `${width}%` }} />
          </span>
        ))}
      </div>
    </div>
  );
}

export function RacePanes({ state }: { state: RaceState }) {
  const [ran, setRan] = useState(false);
  if (state.phase === "running" && !ran) setRan(true);
  return (
    <div className="grid gap-3">
      <div className="grid grid-cols-2 gap-2.5 lg:gap-5">
        <Pane side={race.all} state={state} />
        <Pane side={race.view} state={state} />
      </div>
      <p className="text-xs">{race.note}</p>
      <p role="status" className="sr-only">
        {ran &&
          state.phase === "done" &&
          `${race.all.label}: ${race.all.result}. ${race.view.label}: ${race.view.result}.`}
      </p>
    </div>
  );
}

/** The home page's version: the result is on show, and the button replays it. */
export function Race() {
  const { state, run } = useRace("done");
  const [ran, setRan] = useState(false);
  const running = state.phase === "running";
  return (
    <div className="grid items-center gap-x-12 gap-y-7 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
      <div className="grid justify-items-start gap-3.5">
        <h3 className="text-2xl headline">{race.title}</h3>
        <p>{race.lead}</p>
        <RaceButton
          running={running}
          label={ran ? race.actions.again : race.actions.run}
          onClick={() => {
            setRan(true);
            run();
          }}
        />
      </div>
      <RacePanes state={state} />
    </div>
  );
}

export function RaceButton({
  running,
  label,
  onClick,
}: {
  running: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    // Not `disabled` while running: that would drop keyboard focus.
    <Button
      variant="field"
      aria-disabled={running || undefined}
      onClick={() => !running && onClick()}
      data-track="race_run"
    >
      {running ? race.actions.running : label}
    </Button>
  );
}
