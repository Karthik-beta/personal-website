"use client";

import Image from "next/image";
import { cn } from "@/lib/cn";
import { skeleton } from "@/lib/skeleton";

export type ClipSource = { webm: string; mp4: string; poster: string };

type ClipProps = {
  /** Names the recording for GA's `video_play` event. */
  id: string;
  light: ClipSource;
  dark?: ClipSource;
  /** Says what the recording shows, for screen readers. */
  label: string;
  caption?: React.ReactNode;
  width: number;
  height: number;
};

/** One clear pixel. With no poster at all, Chrome paints the player grey over the picture. */
const clear = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/** Starts fetching a recording when a pointer or the keyboard reaches it, just before play. */
const fetchSoon = (event: React.SyntheticEvent<HTMLVideoElement>) => {
  event.currentTarget.preload = "auto";
};

// No video downloads until someone reaches for it. The first picture is an image behind the
// player rather than its `poster`: browsers fetch every poster at once, even far down the page and
// for the theme not in use, ahead of the photos on screen.
function Video({
  source,
  className,
  ...rest
}: Omit<ClipProps, "light" | "dark" | "caption"> & { source: ClipSource; className?: string }) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-media border border-rule bg-surface",
        className,
      )}
    >
      <Image
        src={source.poster}
        alt=""
        fill
        sizes="(min-width: 1024px) 48rem, 100vw"
        placeholder={skeleton}
      />
      <video
        controls
        muted
        loop
        playsInline
        preload="none"
        poster={clear}
        width={rest.width}
        height={rest.height}
        aria-label={rest.label}
        data-track-video={rest.id}
        onPointerEnter={fetchSoon}
        onFocus={fetchSoon}
        // The clear poster is square; without this the player would be too.
        style={{ aspectRatio: `${rest.width} / ${rest.height}` }}
        className="relative h-auto w-full"
      >
        <source src={source.webm} type='video/webm; codecs="av01.0.09M.08"' />
        <source src={source.mp4} type="video/mp4" />
      </video>
    </div>
  );
}

export function Clip({ light, dark, caption, ...props }: ClipProps) {
  return (
    <figure className="grid gap-2">
      <Video {...props} source={light} className={dark && "dark:hidden"} />
      {dark && <Video {...props} source={dark} className="hidden dark:block" />}
      {caption && <figcaption className="text-xs text-muted">{caption}</figcaption>}
    </figure>
  );
}
