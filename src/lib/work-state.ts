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
  timeZone: string | undefined,
): string | null {
  const opts = (extra: Intl.DateTimeFormatOptions): Intl.DateTimeFormatOptions => {
    const o: Intl.DateTimeFormatOptions = { ...extra };
    if (timeZone) o.timeZone = timeZone;
    return o;
  };
  const time = new Intl.DateTimeFormat(
    "en-GB",
    opts({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" }),
  );
  const ymd = new Intl.DateTimeFormat(
    "en-CA",
    opts({ year: "numeric", month: "2-digit", day: "2-digit" }),
  );
  const weekday = new Intl.DateTimeFormat("en-GB", opts({ weekday: "long" }));
  const date = new Intl.DateTimeFormat("en-GB", opts({ day: "numeric", month: "long" }));
  const dayNumber = (t: number) => Date.parse(`${ymd.format(t)}T00:00:00Z`) / 86_400_000;
  const suffix = timeZone ? "" : " your time";

  /** "" for today, "tomorrow ", "Monday " within a week, else "on 4 January ". */
  const when = (t: number) => {
    const days = dayNumber(t) - dayNumber(now);
    if (days <= 0) return "";
    if (days === 1) return "tomorrow ";
    if (days < 7) return `${weekday.format(t)} `;
    return `on ${date.format(t)} `;
  };

  for (const [start, end] of periods) {
    if (end <= now) continue;
    if (start <= now) {
      // Working: until the end of this stretch (the next break or the end of the day).
      const days = dayNumber(end) - dayNumber(now);
      return `At my desk now, until ${time.format(end)}${days > 0 ? ` ${when(end).trim()}` : ""}${suffix}`;
    }
    return `Back at my desk ${when(start)}at ${time.format(start)}${suffix}`;
  }
  return null;
}
