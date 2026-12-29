"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { spare, warmPicture } from "@/lib/warm";

/** Fetches the main pages, and pictures one press away, once this page is loaded and quiet, so
 *  opening them needs no waiting (ADRs 0043 and 0047). Links do this by themselves when they are on
 *  screen, but on phones the menu's links aren't. */
export function WarmUp({
  pages,
  picture,
}: {
  pages: readonly string[];
  picture: Parameters<typeof warmPicture>[0];
}) {
  const router = useRouter();

  useEffect(() => {
    if (spare() === "nothing") return;

    let timer = 0;
    // One page at a time, so a tap never waits behind all of them.
    const queue = [...pages];
    const warm = () => {
      timer = window.setTimeout(() => {
        const page = queue.shift();
        if (page) {
          router.prefetch(page, { kind: "full" });
          return warm();
        }
        if (spare() === "all") warmPicture(picture);
      }, 200);
    };
    if (document.readyState === "complete") warm();
    else window.addEventListener("load", warm, { once: true });
    return () => {
      window.removeEventListener("load", warm);
      window.clearTimeout(timer);
    };
    // Once per page load: the lists never change while the component is mounted.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
