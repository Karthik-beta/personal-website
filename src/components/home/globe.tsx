"use client";

import { home } from "@/content/home";
import { takeHero } from "@/lib/motion/hero";
import { PauseButton } from "./pause-button";
import { usePlayer } from "./use-player";

/** The hero's moving Earth, filling the section behind the words, and the count under them. On a
 *  full page load the script in Hero has already started both, hence the hydration notes. */
export function Globe() {
  const { canvas, player, running } = usePlayer(takeHero);

  return (
    <>
      <canvas
        ref={canvas}
        id="hero-earth"
        role="img"
        aria-label={home.hero.picture}
        data-first-line={home.hero.firstLight}
        suppressHydrationWarning
        className="absolute inset-0 size-full"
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
    </>
  );
}
