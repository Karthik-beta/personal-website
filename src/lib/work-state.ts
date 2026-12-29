// The working-hours line under the clock (ADR 0034): "At my desk now, until 18:30" or "Back at my
// desk Monday at 09:30". Pure and self-contained (no imports, no outer variables) so that the same
// source runs in React and, through Function#toString, in the first-paint inline script.

/** Working periods as [start, end] epoch milliseconds, in order. */
export type Periods = [number, number][];

/**
 * The line for `now`, with times in `timeZone` (Bengaluru), or in the visitor's own zone when
 * `timeZone` is undefined. Null when the periods don't reach far enough to say.
 */
export function workLine(
  periods: Periods,
  now: number,
  timeZone: "Asia/Kolkata" | undefined,
): string | null {
  // Shifted so that the UTC getters read the clock in that zone. Arithmetic rather than Intl,
  // which takes a slow phone 0.2 s to load.
  const there = (t: number) =>
    new Date(t + (timeZone ? 330 : -new Date(t).getTimezoneOffset()) * 60_000);
  const time = (t: number) => there(t).toISOString().slice(11, 16);
  const dayNumber = (t: number) => Math.floor(there(t).getTime() / 86_400_000);
  const days = "Sunday Monday Tuesday Wednesday Thursday Friday Saturday".split(" ");
  const months =
    "January February March April May June July August September October November December".split(
      " ",
    );
  const suffix = timeZone ? "" : " your time";

  /** "" for today, "tomorrow ", "Monday " within a week, else "on 4 January ". */
  const when = (t: number) => {
    const ahead = dayNumber(t) - dayNumber(now);
    const date = there(t);
    if (ahead <= 0) return "";
    if (ahead === 1) return "tomorrow ";
    if (ahead < 7) return `${days[date.getUTCDay()]} `;
    return `on ${date.getUTCDate()} ${months[date.getUTCMonth()]} `;
  };

  for (const [start, end] of periods) {
    if (end <= now) continue;
    if (start <= now) {
      // Working: until the end of this stretch (the next break or the end of the day).
      const later = when(end).trim();
      return `At my desk now, until ${time(end)}${later && ` ${later}`}${suffix}`;
    }
    return `Back at my desk ${when(start)}at ${time(start)}${suffix}`;
  }
  return null;
}
