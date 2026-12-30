import { cacheLife } from "next/cache";
import { openSource } from "@/content/open-source";
import snapshot from "@/content/open-source.snapshot.json";
import { addDays, fetchOpenSource, type OpenSourceData } from "./fetch";

export type { OpenSourceData } from "./fetch";

/**
 * The open-source page's data, fetched on the server and cached for an hour (ADR 0017). The
 * page is prerendered with it and refreshed in the background, so visitors never wait for
 * GitHub. Without GITHUB_TOKEN (local dev, previews) the GitHub part comes from the snapshot.
 */
export async function getOpenSource(): Promise<OpenSourceData> {
  "use cache";
  // Next's "hours" would drop the copy after a day without visitors, and the next one would wait
  // for GitHub. `stale` matches the rest of the site (next.config.ts).
  cacheLife({ stale: 3600, revalidate: 3600, expire: 30 * 86_400 });
  return fetchOpenSource({
    token: process.env.GITHUB_TOKEN,
    fallback: snapshot as OpenSourceData,
  });
}

/** "0.6.0, released 28 December" for one of Karthik's libraries; nothing for other projects. */
export async function libraryVersion(name: string) {
  if (!openSource.libraries.some((library) => library.name === name)) return undefined;
  const { releases, today } = await getOpenSource();
  const release = releases.find((item) => item.name === name);
  return release && `${release.version}, released ${formatDay(release.released, today, "long")}`;
}

export type Cell = { date: string; kind: "active" | "missed" | "today" | "none" };
export type Week = { start: string; cells: Cell[] };

// Weeks start on Sunday (Karthik's choice, 2026-11-01).
const sundayOf = (date: string) => addDays(date, -new Date(`${date}T00:00:00Z`).getUTCDay());

/** The timesheet: Sunday-to-Saturday weeks ending with this week; the last `limit` of them if set. */
export function timesheetWeeks(data: OpenSourceData, limit?: number): Week[] {
  const active = new Map(data.days.map((day) => [day.date, day.active]));
  const since = data.days[0]?.date ?? data.today;
  const weeks: Week[] = [];
  for (let start = sundayOf(since); start <= data.today; start = addDays(start, 7)) {
    const cells = Array.from({ length: 7 }, (_, i): Cell => {
      const date = addDays(start, i);
      if (date < since || date > data.today) return { date, kind: "none" };
      if (active.get(date)) return { date, kind: "active" };
      // Today isn't over, so no activity yet isn't a missed day.
      return { date, kind: date === data.today ? "today" : "missed" };
    });
    weeks.push({ start, cells });
  }
  return limit ? weeks.slice(-limit) : weeks;
}

/** The sentence under the timesheet: honest whether or not a day was missed. The timesheet's
 *  first row shows when the record starts, so the sentence doesn't repeat the date. */
export function activitySummary(data: OpenSourceData) {
  const counted = data.days.filter((day) => day.date < data.today || day.active);
  const active = counted.filter((day) => day.active).length;
  if (counted.length > 0 && active === counted.length) {
    return "Shipped something every day.";
  }
  return `Active on ${active} of ${counted.length} days.`;
}

/** "10 October" or "10 Oct", with the year only when it isn't the current one. */
export function formatDay(date: string, today: string, month: "long" | "short" = "short") {
  const sameYear = date.slice(0, 4) === today.slice(0, 4);
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month,
    year: sameYear ? undefined : "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** The latest date anything on the page changed: for the sitemap and structured data. */
export function lastActivity(data: OpenSourceData) {
  const dates = [
    ...data.days.filter((day) => day.active).map((day) => day.date),
    ...data.contributions.flatMap((repo) => repo.pullRequests.map((pr) => pr.date)),
    ...data.contributions.flatMap((repo) =>
      (repo.reports ?? []).map((report) => report.closed ?? report.filed),
    ),
    ...(data.credits?.advisories ?? []).map((advisory) => advisory.published),
    ...(data.credits?.coAuthored ?? []).map((pr) => pr.merged),
    ...data.releases.map((release) => release.released),
  ];
  return dates.sort().at(-1) ?? data.today;
}
