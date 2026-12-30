"use client";

import { Pause, Play, Volume2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Film } from "@/content/films";
import { Photo } from "@/components/ui/photo";
import { cn } from "@/lib/cn";
import { openFilm } from "@/lib/film-stream";
import { track } from "@/lib/track";
import { spare } from "@/lib/warm";

/** Films start by themselves, silently, unless the visitor asked for less motion or less data. */
function mayStart() {
  return !matchMedia("(prefers-reduced-motion: reduce)").matches && spare() !== "nothing";
}

type FilmPlayerProps = {
  film: Film;
  name: string;
  sizes: string;
  /** Start with sound: the visitor already turned it on for another film. */
  sound?: boolean;
  /** The visitor picked this film, so it starts whatever the motion and data settings say. */
  picked?: boolean;
  /** Called when this film starts, to fetch the next one's opening. */
  onStart?: () => void;
  onSound?: () => void;
  onEnded?: () => void;
  className?: string;
};

/**
 * One product film (ADR 0046). It shows its thumbnail, fetches its first seconds just before it
 * scrolls into view, then plays silently. Pressing the light starts it again with sound.
 */
export function FilmPlayer({
  film,
  name,
  sizes,
  sound = false,
  picked = false,
  onStart,
  onSound,
  onEnded,
  className,
}: FilmPlayerProps) {
  const frame = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const opened = useRef<Promise<void>>(null);
  const abort = useRef<AbortController>(null);
  // Set by the pause button, so scrolling back doesn't undo it.
  const held = useRef(false);
  const start = useRef({ sound, picked });
  const [state, setState] = useState<"still" | "silent" | "sound">("still");
  /** The visitor pressed play and the film couldn't load. */
  const [failed, setFailed] = useState(false);
  const pressed = useRef(false);

  const lost = () => {
    opened.current = null; // A press opens it again.
    setState("still");
    setFailed(pressed.current);
  };

  const open = async () => {
    if (!video.current || !abort.current) return;
    opened.current ??= openFilm(video.current, film.slug, abort.current.signal, lost);
    try {
      await opened.current;
    } catch {
      lost();
    }
  };

  const play = async (loud: boolean) => {
    const element = video.current;
    if (!element) return;
    // Connecting the stream cancels a play that has already been asked for.
    await open();
    // Paused, or gone from the page, while it was opening.
    if (!opened.current || abort.current?.signal.aborted || (!loud && held.current)) return;
    element.muted = !loud;
    try {
      await element.play();
      setState(loud ? "sound" : "silent");
      onStart?.();
    } catch (error) {
      // Browsers can refuse sound on a film the visitor didn't press.
      if (loud && (error as Error).name === "NotAllowedError") await play(false);
    }
  };

  useEffect(() => {
    const element = video.current;
    if (!frame.current || !element) return;
    abort.current = new AbortController();
    opened.current = null;
    const willing = start.current.picked || mayStart();
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || !willing) return;
        near.disconnect();
        open();
      },
      { rootMargin: "40% 0px" },
    );
    const seen = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.5) {
          if (willing && !held.current && element.paused && !element.controls)
            play(start.current.sound);
        } else if (!entry.isIntersecting) element.pause();
      },
      { threshold: [0, 0.5] },
    );
    near.observe(frame.current);
    seen.observe(frame.current);
    return () => {
      near.disconnect();
      seen.disconnect();
      abort.current?.abort();
    };
    // Once per film: the parent gives each film its own `key`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pressLight = () => {
    held.current = false;
    pressed.current = true;
    setFailed(false);
    if (video.current) video.current.currentTime = 0;
    track("video_play", { video: `film-${film.slug}` });
    onSound?.();
    play(true);
  };

  return (
    <div
      ref={frame}
      className={cn("relative aspect-video overflow-hidden rounded-media bg-band", className)}
    >
      {/* Hidden once the film has faded in over it, or a sliver shows below the film on phones. */}
      <Photo
        src={film.thumbnail}
        alt=""
        fill
        sizes={sizes}
        className={cn(
          "object-cover",
          state !== "still" && "opacity-0 transition-opacity delay-300 duration-0",
        )}
      />
      <video
        ref={video}
        playsInline
        muted
        preload="none"
        controls={state === "sound"}
        aria-label={`${name}, a ${film.seconds}-second film. ${film.label}`}
        onEnded={() => {
          setState("still");
          onEnded?.();
        }}
        className={cn(
          "absolute inset-0 size-full transition-opacity duration-300",
          state === "still" && "pointer-events-none opacity-0",
        )}
      />
      {state === "still" && (
        <button
          type="button"
          aria-label={`Play with sound: ${name}`}
          onClick={pressLight}
          className="absolute bottom-4 left-4 grid size-14 cursor-pointer place-items-center rounded-full bg-lit text-on-lit shadow-[0_0_3rem_var(--lit)] transition-[background-color,scale] duration-200 hover:scale-110 hover:bg-lit-hover motion-reduce:hover:scale-100 md:bottom-6 md:left-6 md:size-18"
        >
          <Play aria-hidden size={28} strokeWidth={2} fill="currentColor" className="ml-1" />
        </button>
      )}
      <p
        role="status"
        data-theme="dark"
        className="absolute top-3 left-3 max-w-[calc(100%-1.5rem)] rounded-control bg-paper px-4 py-2 text-sm text-ink empty:sr-only md:top-5 md:left-5"
      >
        {failed && "The film didn’t load. Check your connection, then press play again."}
      </p>
      {/* In the top corner while it plays: the films put their own words lower down. */}
      {state === "silent" && (
        <div className="absolute top-3 right-3 flex gap-2 md:top-5 md:right-5">
          <button
            type="button"
            aria-label={`Play with sound: ${name}`}
            onClick={pressLight}
            className="flex h-10 cursor-pointer items-center gap-2 rounded-full bg-lit px-4 text-xs font-semibold text-on-lit hover:bg-lit-hover"
          >
            <Volume2 aria-hidden size={18} strokeWidth={2} fill="currentColor" />
            Sound
          </button>
          <button
            type="button"
            aria-label={`Pause the ${name} film`}
            onClick={() => {
              held.current = true;
              video.current?.pause();
              setState("still");
            }}
            data-theme="dark"
            className="grid size-10 cursor-pointer place-items-center rounded-full bg-paper/75 text-ink hover:bg-paper"
          >
            <Pause aria-hidden size={16} strokeWidth={2} fill="currentColor" />
          </button>
        </div>
      )}
    </div>
  );
}
