import type Hls from "hls.js/light";

/** A film's playlist. The folder's version is part of the address because browsers keep these files
 *  for a year (next.config.ts): new versions of the films need a new folder. */
export const filmUrl = (slug: string) => `/films/v1/${slug}/master.m3u8`;

/** Fetches a film's lists of pieces ahead of time, which saves its start two round trips. */
export function warmFilm(slug: string) {
  const master = filmUrl(slug);
  for (const url of [master, master.replace("master", "720")])
    fetch(url, { priority: "low" }).catch(() => {});
}

/** Seconds fetched before anyone presses play, and while playing. */
const AHEAD = 4;
const PLAYING = 20;

/**
 * Streams a film the way Netflix does: short pieces in three qualities, switching to suit the
 * connection (ADR 0046). hls.js is used wherever it runs, because Chrome's built-in HLS froze on
 * slow connections in our tests; older iPhones, where it can't run, play the stream themselves.
 * `onLost` runs when the film can't go on: it has to be opened again.
 */
export async function openFilm(
  video: HTMLVideoElement,
  slug: string,
  signal: AbortSignal,
  onLost: () => void,
) {
  const { default: Hls } = await import("hls.js/light");
  if (signal.aborted) return;
  if (!Hls.isSupported()) {
    if (!video.canPlayType("application/vnd.apple.mpegurl"))
      throw new Error("This browser can't play the film");
    video.src = filmUrl(slug);
    video.addEventListener("error", onLost, { once: true, signal });
    signal.addEventListener("abort", () => video.removeAttribute("src"));
    return;
  }
  const hls: Hls = new Hls({
    // The pieces need no conversion, so a worker would only be one more file.
    enableWorker: false,
    // Start at 720p, then follow the measured speed. Never sharper than the player can show.
    abrEwmaDefaultEstimate: 2.5e6,
    testBandwidth: false,
    capLevelToPlayerSize: true,
    startFragPrefetch: true,
    maxBufferLength: AHEAD,
    maxMaxBufferLength: PLAYING,
  });
  let repairs = 2;
  hls.on(Hls.Events.ERROR, (_, error) => {
    if (!error.fatal) return;
    if (error.type === Hls.ErrorTypes.MEDIA_ERROR && repairs-- > 0) hls.recoverMediaError();
    else {
      hls.destroy();
      onLost();
    }
  });
  video.addEventListener("playing", () => (hls.config.maxBufferLength = PLAYING), {
    once: true,
    signal,
  });
  signal.addEventListener("abort", () => hls.destroy());
  hls.loadSource(filmUrl(slug));
  hls.attachMedia(video);
}
