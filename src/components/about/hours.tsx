"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

export type Hour = "dawn" | "day" | "night" | "sunrise";

/** The About page's <main>. The section across the middle of the screen (its `data-at`) sets the
 *  hour, and globals.css colours the whole page to match. */
export function Hours({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  const [hour, setHour] = useState<Hour>("dawn");

  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    dataset.hour = hour;
    return () => {
      delete dataset.hour;
    };
  }, [hour]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((item) => item.isIntersecting);
        if (entry) setHour((entry.target as HTMLElement).dataset.at as Hour);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    ref.current?.querySelectorAll("[data-at]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return (
    <main id="content" ref={ref}>
      {children}
    </main>
  );
}
