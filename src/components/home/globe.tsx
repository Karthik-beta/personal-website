"use client";

import { useRef } from "react";
import { home } from "@/content/home";
import { createGlobe, LOOP, WHOLE } from "@/lib/motion/globe";
import { PauseButton } from "./pause-button";
import { usePlayer } from "./use-player";

/** The hero's moving Earth, filling the section behind the words, and the count under them. */
export function Globe() {
  const count = useRef<HTMLParagraphElement>(null);
  const { canvas, player, running } = usePlayer(() => ({
    count: 1,
    zoom: WHOLE,
    hold: LOOP - WHOLE,
    start: 0,
    // Written straight to the element: it changes every frame, too often for React state.
    draw: createGlobe((text, opacity) => {
      if (!count.current) return;
      if (count.current.textContent !== text) count.current.textContent = text;
      count.current.style.opacity = String(opacity);
    }, home.hero.firstLight),
  }));

  return (
    <>
      <canvas
        ref={canvas}
        role="img"
        aria-label={home.hero.picture}
        className="absolute inset-0 size-full"
      />
      <p
        ref={count}
        aria-hidden
        className="absolute bottom-5 left-5 text-xl font-medium text-lit tabular-nums sm:left-8 lg:left-16 lg:text-2xl"
      />
      <PauseButton
        running={running}
        onClick={() => player.current?.toggle()}
        className="absolute right-3 bottom-5 sm:right-6 lg:right-14"
      />
    </>
  );
}
