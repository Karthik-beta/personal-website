import type { home } from "@/content/home";

export type DaylightWords = typeof home.about.next.daylight;

const minute = 60_000;
const bengaluruOffset = 5 * 60 + 30;

function clock(now: number, offset: number) {
  const date = new Date(now + offset * minute);
  const hour = date.getUTCHours();
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  return {
    text: `${hour % 12 || 12}:${minutes} ${hour < 12 ? "am" : "pm"}`,
    // shortcut: day is 6 am to 6 pm by the clock; use real sunrise if we ever know the place.
    isDay: hour >= 6 && hour < 18,
  };
}

/** The About page's last words, for the visitor's time of day and Karthik's. Offsets are minutes
 *  ahead of UTC. */
export function daylightMessage(words: DaylightWords, now: number, visitorOffset: number) {
  const visitor = clock(now, visitorOffset);
  const karthik = clock(now, bengaluruOffset);
  const { bothDay, visitorDay, karthikDay, bothNight } = words;
  return {
    time:
      visitorOffset === bengaluruOffset
        ? `It’s ${visitor.text} for both of us.`
        : `It’s ${visitor.text} where you are and ${karthik.text} here.`,
    ask: visitor.isDay
      ? karthik.isDay
        ? bothDay
        : visitorDay
      : karthik.isDay
        ? karthikDay
        : bothNight,
  };
}
