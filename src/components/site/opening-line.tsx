"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { opensAnotherPage } from "@/lib/opens-page";

/** If no page came by then, none will: a failed request, or a download. */
const GIVE_UP = 15_000;

/** A light that runs along the top of the window while the next page is on its way. Listens for
 *  presses itself, so it also covers a full reload, which is what a tab from before a deploy gets.
 *  A page that opens within 100 ms never shows it. */
export function OpeningLine() {
  const pathname = usePathname();
  const [leaving, setLeaving] = useState<string>();

  useEffect(() => {
    let timer = 0;
    const stop = () => {
      window.clearTimeout(timer);
      setLeaving(undefined);
    };
    const press = (event: MouseEvent) => {
      const link = (event.target as Element).closest?.<HTMLAnchorElement>("a[href]");
      if (!link || !opensAnotherPage(link, event, location)) return;
      window.clearTimeout(timer);
      setLeaving(location.pathname);
      timer = window.setTimeout(stop, GIVE_UP);
    };
    document.addEventListener("click", press);
    // Coming back to a page, whether the browser kept it as it was left or the router did.
    window.addEventListener("pageshow", stop);
    window.addEventListener("popstate", stop);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("click", press);
      window.removeEventListener("pageshow", stop);
      window.removeEventListener("popstate", stop);
    };
  }, []);

  if (leaving !== pathname) return null;
  return (
    <div
      aria-hidden
      data-opening-line
      className="fixed inset-x-0 top-0 z-50 h-[3px] origin-left animate-[opening_120ms_100ms_both,run-along_12s_100ms_cubic-bezier(0.1,0.7,0.1,1)_both] bg-lit motion-reduce:animate-[opening_120ms_100ms_both] print:hidden"
    />
  );
}
