"use client";

import { useEffect, useRef } from "react";
import { usePlayer } from "@/components/home/use-player";
import { Button } from "@/components/ui/button";
import { eggs } from "@/content/eggs";
import { createYou, yourPlace } from "@/lib/eggs/you";
import { createPlayer } from "@/lib/motion/player";

/** Over the hero's Earth: every light dims but the visitor's own. `onFound` gets its place. */
export default function YourLight({
  onFound,
  onClose,
}: {
  onFound: (place: string) => void;
  onClose: () => void;
}) {
  const close = useRef<HTMLButtonElement>(null);
  const { canvas } = usePlayer((element, onRunning) => {
    const place = yourPlace(
      Intl.DateTimeFormat().resolvedOptions().timeZone,
      -new Date().getTimezoneOffset(),
    );
    onFound(place.map(Math.round).join());
    return createPlayer({
      canvas: element,
      count: 1,
      zoom: 2600,
      hold: Infinity,
      start: 0,
      draw: createYou(place),
      onRunning,
    });
  });

  useEffect(() => close.current?.focus({ preventScroll: true }), []);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="absolute inset-0 bg-paper transition-opacity duration-300 starting:opacity-0">
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      <div className="absolute right-5 bottom-5 left-5 flex items-center justify-between gap-6 sm:right-8 sm:left-8 lg:right-16 lg:left-16">
        <div role="status">
          <p className="text-xl font-medium text-lit lg:text-2xl">{eggs.you.line}</p>
          <p className="sr-only text-sm text-muted sm:not-sr-only">{eggs.you.how}</p>
        </div>
        <Button ref={close} variant="quiet" onClick={onClose}>
          {eggs.you.close}
        </Button>
      </div>
    </div>
  );
}
