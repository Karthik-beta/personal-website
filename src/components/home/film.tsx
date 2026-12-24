"use client";

import { Play } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import type { ClipSource } from "@/components/site/clip";

type FilmProps = {
  /** Names the recording for GA's `video_play` event. */
  id: string;
  light: ClipSource;
  dark: ClipSource;
  label: string;
  play: string;
};

/** A recording set into a product's field: a poster with a play button, then the usual controls. */
export function Film({ id, light, dark, label, play }: FilmProps) {
  const [playing, setPlaying] = useState(false);
  const frame = useRef<HTMLDivElement>(null);

  function start() {
    // Both themes' videos are in the page and CSS shows one: play that one.
    const videos = frame.current?.querySelectorAll("video") ?? [];
    const shown = [...videos].find((video) => video.offsetParent !== null);
    setPlaying(true);
    shown?.focus();
    void shown?.play().catch(() => {}); // The controls are there now, so it can be started by hand.
  }

  return (
    <div ref={frame} className="relative">
      {[
        { source: light, className: "dark:hidden" },
        { source: dark, className: "hidden dark:block" },
      ].map(({ source, className }) => (
        // Nothing but the poster downloads until play (see Clip).
        <video
          key={source.mp4}
          controls={playing}
          tabIndex={playing ? 0 : -1}
          muted
          loop
          playsInline
          preload="none"
          poster={source.poster}
          width={1920}
          height={1080}
          aria-label={label}
          data-track-video={id}
          className={`h-auto w-full rounded-tl-control ${className}`}
        >
          <source src={source.webm} type='video/webm; codecs="av01.0.09M.08"' />
          <source src={source.mp4} type="video/mp4" />
        </video>
      ))}
      {!playing && (
        <Button onClick={start} className="absolute bottom-4 left-4 sm:bottom-6 sm:left-6">
          <Play aria-hidden size={18} strokeWidth={1.75} />
          {play}
        </Button>
      )}
    </div>
  );
}
