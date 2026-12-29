"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

type Connection = { saveData?: boolean; effectiveType?: string };

/** Fetches the main pages, and pictures one press away, once this page is loaded and quiet, so
 *  opening them needs no waiting (ADR 0043). Links do this by themselves when they are on screen,
 *  but on phones the menu's links aren't. Skipped with data saver on and on 2G; pictures on 3G too. */
export function WarmUp({
  pages = [],
  image,
}: {
  pages?: readonly string[];
  image?: { srcSet?: string; sizes?: string; src: string };
}) {
  const router = useRouter();

  useEffect(() => {
    const { connection } = navigator as Navigator & { connection?: Connection };
    const speed = connection?.effectiveType ?? "4g";
    if (connection?.saveData || speed.endsWith("2g")) return;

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
        if (!image || speed !== "4g") return;
        const picture = new Image();
        picture.fetchPriority = "low";
        // `sizes` before `srcset`, or the browser starts on a full-width copy.
        if (image.sizes) picture.sizes = image.sizes;
        if (image.srcSet) picture.srcset = image.srcSet;
        picture.src = image.src;
      }, 300);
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
