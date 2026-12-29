"use client";

import Image, { type ImageProps } from "next/image";
import { useRef } from "react";
import { skeleton } from "@/lib/skeleton";

/**
 * Every picture on the site (ADR 0047). A tiny blurred copy (about 90 bytes, in the page itself)
 * holds its place, and the picture comes into focus out of that blur. Pictures the build made no
 * copy of show a quiet tint instead.
 */
export function Photo({ alt, placeholder, ...props }: ImageProps) {
  // Already loaded when React arrives, for example from the browser's cache: it stays as it is.
  const waited = useRef(false);
  const hasBlur = typeof props.src === "object" && "blurDataURL" in props.src;

  return (
    <Image
      alt={alt}
      ref={(image) => {
        if (image) waited.current = !image.complete;
      }}
      onLoad={({ currentTarget }) => {
        if (!waited.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        waited.current = false;
        currentTarget.animate(
          { filter: ["blur(12px)", "blur(0)"] },
          { duration: 350, easing: "ease-out" },
        );
      }}
      placeholder={placeholder ?? (hasBlur ? "blur" : skeleton)}
      {...props}
    />
  );
}
