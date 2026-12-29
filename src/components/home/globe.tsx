"use client";

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { home } from "@/content/home";
import { onHold } from "@/lib/eggs/hold";
import { keepLight, takeHero } from "@/lib/motion/hero";
import { orNothing } from "@/lib/or-nothing";
import { track } from "@/lib/track";
import { PauseButton } from "./pause-button";
import { usePlayer } from "./use-player";

const YourLight = lazy(() => orNothing(import("@/components/eggs/your-light")));

/** The hero's moving Earth, filling the section behind the words, and the count under them. On a
 *  full page load the script in Hero has already started both, hence the hydration notes. Holding
 *  the Earth, or typing "me", finds the visitor's own light (ADR 0045). */
export function Globe() {
  const { canvas, player, running } = usePlayer(takeHero);
  const [finding, setFinding] = useState(false);
  const wasRunning = useRef(false);

  const find = useCallback(() => {
    if (finding) return;
    track("demo_use", { placement: "egg_you" });
    canvas.current?.scrollIntoView({ block: "nearest" });
    setFinding(true);
  }, [canvas, finding]);

  useEffect(() => {
    window.addEventListener("egg:you", find);
    return () => window.removeEventListener("egg:you", find);
  }, [find]);

  function onFound(place: string) {
    wasRunning.current = running;
    if (running) player.current?.toggle();
    keepLight(canvas.current, place);
  }
  function onClose() {
    setFinding(false);
    if (wasRunning.current) player.current?.toggle();
  }

  return (
    <>
      <canvas
        ref={canvas}
        id="hero-earth"
        role="img"
        aria-label={home.hero.picture}
        data-first-line={home.hero.firstLight}
        data-egg="you"
        onPointerDown={(event) => onHold(event.nativeEvent, find)}
        suppressHydrationWarning
        className="absolute inset-0 size-full select-none [-webkit-touch-callout:none]"
      />
      <p
        aria-hidden
        suppressHydrationWarning
        className="absolute bottom-5 left-5 text-xl font-medium text-lit tabular-nums sm:left-8 lg:left-16 lg:text-2xl"
      >
        {home.hero.everyone}
      </p>
      <PauseButton
        running={running}
        onClick={() => player.current?.toggle()}
        className="absolute right-3 bottom-5 sm:right-6 lg:right-14"
      />
      {finding && (
        <Suspense fallback={null}>
          <YourLight onFound={onFound} onClose={onClose} />
        </Suspense>
      )}
    </>
  );
}
