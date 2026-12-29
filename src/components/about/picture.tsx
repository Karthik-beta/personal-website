"use client";

import Image, { type StaticImageData } from "next/image";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

type PictureProps = {
  photo: StaticImageData;
  poster: StaticImageData;
  alt: string;
  /** Where the light in the poster is, as "x y": the poster spreads from there. */
  from: string;
  sizes: string;
  labels: { showPhoto: string; showPoster: string };
  preload?: boolean;
  className?: string;
};

const imageClasses = "absolute inset-0 size-full object-cover object-[50%_35%]";

/** A real photo that turns into its poster once, a moment after it is seen. A press switches
 *  between the two. Without JavaScript the photo stays. */
export function Picture({
  photo,
  poster,
  alt,
  from,
  sizes,
  labels,
  preload,
  className,
}: PictureProps) {
  const ref = useRef<HTMLButtonElement>(null);
  const posterRef = useRef<HTMLImageElement>(null);
  const pressed = useRef(false);
  const [on, setOn] = useState(false);

  useEffect(() => {
    let timer = 0;
    let gone = false;
    const observer = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const image = posterRef.current;
        if (!image) return;
        // Fully clipped, so a lazy poster counts as off-screen and would never load by itself.
        image.loading = "eager";
        try {
          await image.decode();
        } catch {
          return; // The poster didn't load: keep the photo.
        }
        if (gone) return;
        timer = window.setTimeout(() => {
          if (!pressed.current) setOn(true);
        }, 1100);
      },
      { threshold: 0.55 },
    );
    if (ref.current) observer.observe(ref.current);
    return () => {
      gone = true;
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <button
      ref={ref}
      type="button"
      data-track="demo_use"
      data-poster={on ? "on" : "off"}
      onClick={() => {
        pressed.current = true;
        setOn(!on);
      }}
      style={{ "--from": from } as React.CSSProperties}
      className={cn("relative block w-full cursor-pointer overflow-hidden bg-band", className)}
    >
      <Image
        src={photo}
        alt={alt}
        sizes={sizes}
        preload={preload}
        placeholder="blur"
        className={imageClasses}
      />
      <Image
        ref={posterRef}
        src={poster}
        alt=""
        sizes={sizes}
        className={cn("poster", imageClasses)}
      />
      <span className="sr-only">. {on ? labels.showPhoto : labels.showPoster}</span>
    </button>
  );
}
