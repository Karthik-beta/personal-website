import { cacheLife } from "next/cache";
import { Schedule } from "workclock";
import { workingHours } from "@/content/working-hours";
import type { Periods } from "./work-state";

const day = 86_400_000;
/** How far ahead the page knows the hours: enough for any weekend or holiday run. */
export const horizonDays = 14;

/** Start of `now`'s day in Bengaluru (UTC+05:30, no daylight saving). */
export function startOfBengaluruDay(now: number) {
  const offset = 330 * 60_000;
  return Math.floor((now + offset) / day) * day - offset;
}

/** Working periods from the start of today (Bengaluru) to `horizonDays` ahead. Pure, for tests. */
export function workingPeriods(now: number, options = workingHours): Periods {
  const schedule = new Schedule(options);
  try {
    const from = startOfBengaluruDay(now);
    return schedule
      .periods(new Date(from), new Date(from + horizonDays * day))
      .map((period) => [period.start.getTime(), period.end.getTime()]);
  } finally {
    schedule.free();
  }
}

/**
 * The periods for the clock (ADR 0034), computed on the server with workclock so its
 * WebAssembly never reaches the browser. Cached for hours; the page picks the current state.
 */
export async function getWorkingPeriods(): Promise<Periods> {
  "use cache";
  cacheLife("hours");
  return workingPeriods(Date.now());
}
