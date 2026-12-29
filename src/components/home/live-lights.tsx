"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/cn";
import { checkedAgo } from "@/lib/open-source/checked-ago";
import type { Light } from "@/lib/open-source/words";
import { PauseButton } from "./pause-button";

/** `day` is "27 Dec"; `when` is its status in words: "Merged in 2 days". */
export type LiveLight = Omit<Light, "url" | "date"> & { day: string; when: string };

const RECENT = 10;
const STEP_MS = 2800;

/** One light per contribution. The most recent ones take turns by themselves, oldest to newest,
 *  each saying what it was. Pointing at a light shows that one instead. */
export function LiveLights({ lights, latest }: { lights: LiveLight[]; latest: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [turn, setTurn] = useState(latest);
  const [pointed, setPointed] = useState<number | null>(null);
  const [onScreen, setOnScreen] = useState(false);
  // null until the visitor presses the button: then their choice beats the reduced-motion setting.
  const [choice, setChoice] = useState<boolean | null>(null);
  const reduced = useSyncExternalStore(
    () => () => {},
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
  const running = choice ?? !reduced;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting), {
      threshold: 0.4,
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!running || !onScreen || pointed !== null) return;
    const timer = window.setInterval(
      () => setTurn((i) => (i + 1 < lights.length ? i + 1 : Math.max(0, lights.length - RECENT))),
      STEP_MS,
    );
    return () => window.clearInterval(timer);
  }, [running, onScreen, pointed, lights.length]);

  const index = pointed ?? turn;
  const current = lights[index];
  if (!current) return null;

  return (
    <div ref={ref} className="grid gap-6">
      {/* A shortcut for the mouse. Keyboards and screen readers get the link beside this, and
          every contribution by name on the page itself. */}
      <div
        aria-hidden
        className="lights-on flex flex-wrap gap-2 md:gap-3"
        onPointerLeave={() => setPointed(null)}
      >
        {lights.map((light, i) => (
          <Link
            key={light.id}
            href={`/open-source#${light.id}`}
            tabIndex={-1}
            prefetch={false}
            onPointerEnter={(event) => event.pointerType === "mouse" && setPointed(i)}
            style={{ "--i": i / lights.length } as React.CSSProperties}
            className={cn(
              "relative size-7 rounded-full outline-offset-3 outline-ink md:size-9",
              light.merged ? "bg-lit" : "border-2 border-lit",
              i === index && "animate-none outline-2",
            )}
          >
            {i === index && running && <span className="calling absolute inset-0 rounded-full" />}
          </Link>
        ))}
      </div>
      <div className="flex min-h-28 items-start justify-between gap-4">
        <div className="grid max-w-[30rem] gap-1">
          <p className="text-sm text-muted">
            {current.project}, {current.day}
          </p>
          <p className="text-lg font-medium">{current.title}</p>
          <p className="text-sm text-muted">{current.when}</p>
        </div>
        <PauseButton running={running} onClick={() => setChoice(!running)} />
      </div>
    </div>
  );
}

function subscribeMinute(onChange: () => void) {
  const timer = window.setInterval(onChange, 30_000);
  return () => window.clearInterval(timer);
}

/** How fresh the numbers are. `fallback` shows until the browser knows the time. */
export function CheckedAgo({ at, fallback }: { at: string; fallback: string }) {
  return useSyncExternalStore(
    subscribeMinute,
    () => checkedAgo(Date.parse(at), Date.now()),
    () => fallback,
  );
}
