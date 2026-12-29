"use client";

import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { eggs } from "@/content/eggs";
import { onHold } from "@/lib/eggs/hold";
import { orNothing } from "@/lib/or-nothing";
import { track } from "@/lib/track";

// The easter eggs (ADR 0045). Only this listener is on every page; each egg's own code loads when
// someone finds it.
const found = {
  break: lazy(() => orNothing(import("./incident"))),
  torch: lazy(() => orNothing(import("./torch"))),
  query: lazy(() => orNothing(import("./query"))),
};
type Egg = keyof typeof found;

/** Typed anywhere outside a text box. `me` is answered by the hero's Earth (globe.tsx). */
const words = { break: "break", torch: "torch", select: "query", me: "you" } as const;
/** Hides the selected words without touching the page itself, or returns false. */
function erase() {
  const selection = getSelection();
  if (!selection || selection.isCollapsed || !("highlights" in CSS)) return false;
  if (!selection.toString().trim()) return false;
  CSS.highlights.set("erased", new Highlight(selection.getRangeAt(0).cloneRange()));
  selection.removeAllRanges();
  return true;
}

export function Eggs() {
  const [egg, setEgg] = useState<Egg | null>(null);
  const [message, setMessage] = useState("");
  const typed = useRef("");
  const close = useCallback(() => {
    typed.current = "";
    setEgg(null);
  }, []);
  const open = useCallback((name: Egg) => {
    track("demo_use", { placement: `egg_${name}` });
    setEgg(name);
  }, []);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];

    function onKey(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return;
      const target = event.target as Element;
      if (target.closest("input, textarea, select, [contenteditable], dialog")) return;
      if (event.key === "Delete" || event.key === "Backspace") {
        if (!erase()) return;
        track("demo_use", { placement: "egg_erase" });
        timers.splice(0).forEach(clearTimeout);
        setMessage(eggs.erase.gone);
        timers.push(
          setTimeout(() => {
            CSS.highlights.delete("erased");
            setMessage(eggs.erase.back);
          }, 2000),
          setTimeout(() => setMessage(""), 7500),
        );
        return;
      }
      if (event.key.length !== 1) return;
      typed.current += event.key;
      if (egg) {
        // What's typed while the query box loads belongs in it, so space mustn't scroll.
        if (egg === "query") event.preventDefault();
        return;
      }
      typed.current = typed.current.slice(-12);
      const last = typed.current.toLowerCase();
      const word = (Object.keys(words) as (keyof typeof words)[]).find((w) => last.endsWith(w));
      if (!word) return;
      typed.current = typed.current.slice(-word.length);
      const name = words[word];
      if (name === "you") window.dispatchEvent(new Event("egg:you"));
      else open(name);
    }

    function onPress(event: PointerEvent) {
      if (egg || !(event.target as Element).closest("[data-egg=torch]")) return;
      onHold(event, () => open("torch"));
    }
    // A long press on a phone would open the link's own menu instead.
    function onMenu(event: MouseEvent) {
      const touch = (event as PointerEvent).pointerType === "touch";
      if (touch && (event.target as Element).closest("[data-egg]")) event.preventDefault();
    }
    function onClick(event: MouseEvent) {
      if ((event.target as Element).closest("[data-egg=break]")) open("break");
    }

    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onPress);
    window.addEventListener("click", onClick);
    window.addEventListener("contextmenu", onMenu);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onPress);
      window.removeEventListener("click", onClick);
      window.removeEventListener("contextmenu", onMenu);
      timers.forEach(clearTimeout);
      if ("highlights" in CSS) CSS.highlights.delete("erased");
    };
  }, [egg, open]);

  const Found = egg && found[egg];
  return (
    <>
      <p
        role="status"
        data-theme="dark"
        className="fixed bottom-5 left-1/2 z-50 w-max max-w-[calc(100vw-2.5rem)] -translate-x-1/2 rounded-control bg-paper px-4.5 py-3 text-sm font-medium text-ink empty:sr-only print:hidden"
      >
        {message}
      </p>
      {Found && (
        <Suspense fallback={null}>
          <Found onClose={close} typed={typed} />
        </Suspense>
      )}
    </>
  );
}

export type EggProps = {
  onClose: () => void;
  /** What has been typed since the egg was found. */
  typed: React.RefObject<string>;
};
