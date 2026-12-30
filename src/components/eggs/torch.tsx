"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { eggs } from "@/content/eggs";
import { onHold } from "@/lib/eggs/hold";
import type { EggProps } from "./eggs";

type Note = { text: string; top: number; left: number; width: number };

/** Where each note hangs: beside its place if there's room, otherwise just above it. */
function place(): Note[] {
  return eggs.torch.notes.flatMap(({ at, text }) => {
    const element = [...document.querySelectorAll(at)].find((found) => found.checkVisibility());
    if (!element) return [];
    const box = element.getBoundingClientRect();
    const page = document.documentElement.clientWidth;
    const width = Math.min(272, page - 40);
    const edge = page - width - Math.max(20, (page - 1344) / 2 + 64);
    const range = document.createRange();
    range.selectNodeContents(element);
    const beside = at === "header" || at === "footer" || range.getBoundingClientRect().right < edge;
    const top =
      at === "header"
        ? box.bottom + 12
        : at === "footer"
          ? box.top - 96
          : beside
            ? box.top
            : box.top - 96;
    return [{ text, width, left: at === "header" ? 20 : edge, top: top + scrollY }];
  });
}

/** The logo's switch: the lights go off, and a torch shows notes on how the site is built. */
export default function Torch({ onClose }: EggProps) {
  const dark = useRef<HTMLDivElement>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const pathname = usePathname();

  useEffect(() => {
    const stop = new AbortController();
    const { signal } = stop;
    const point = (x: number, y: number) => {
      dark.current?.style.setProperty("--x", `${x}px`);
      dark.current?.style.setProperty("--y", `${y}px`);
    };
    point(80, 60);
    window.addEventListener("pointermove", (event) => point(event.clientX, event.clientY), {
      signal,
    });
    window.addEventListener("pointerdown", (event) => point(event.clientX, event.clientY), {
      signal,
    });
    window.addEventListener(
      "touchmove",
      ({ touches: [touch] }) => point(touch.clientX, touch.clientY),
      {
        signal,
        passive: true,
      },
    );
    // By keyboard, the light follows the focus.
    window.addEventListener(
      "focusin",
      (event) => {
        const target = event.target as Element;
        if (!target.matches?.(":focus-visible")) return;
        const box = target.getBoundingClientRect();
        point(box.left + box.width / 2, box.top + box.height / 2);
      },
      { signal },
    );
    window.addEventListener("keydown", (event) => event.key === "Escape" && onClose(), { signal });
    window.addEventListener(
      "pointerdown",
      (event) => {
        if ((event.target as Element).closest?.("[data-egg=torch]")) onHold(event, onClose);
      },
      { signal },
    );
    return () => stop.abort();
  }, [onClose]);

  useEffect(() => {
    // Runs when watching starts, then whenever the page changes height.
    const watch = new ResizeObserver(() => setNotes(place()));
    watch.observe(document.body);
    return () => watch.disconnect();
  }, [pathname]);

  return (
    <div data-theme="dark" className="text-ink print:hidden">
      <ul className="absolute top-0 left-0">
        {notes.map(({ text, ...position }) => (
          <li
            key={text}
            style={position}
            className="pointer-events-none absolute z-30 rounded-control bg-lit px-4 py-3 text-sm font-medium text-on-lit"
          >
            {text}
          </li>
        ))}
      </ul>
      <div
        ref={dark}
        className="pointer-events-none fixed inset-0 z-50 bg-[radial-gradient(circle_at_var(--x)_var(--y),transparent_9rem,rgb(2_16_20/0.97)_17rem)] transition-opacity duration-300 starting:opacity-0"
      />
      <div className="fixed bottom-5 left-1/2 z-50 flex w-max -translate-x-1/2 items-center gap-4">
        <p role="status" className="text-sm">
          {eggs.torch.on}
        </p>
        <Button onClick={onClose}>{eggs.torch.off}</Button>
      </div>
    </div>
  );
}
