import { home } from "@/content/home";
import { openSource, type OwnProject } from "@/content/open-source";
import type { OpenSourceData } from "./index";
import type { Advisory, PullRequest, Release, Report } from "./fetch";

// The open-source data in words, shared by the pages and their Markdown versions.

const registries = [
  { key: "npm", label: "npm", href: (name: string) => `https://www.npmjs.com/package/${name}` },
  { key: "pypi", label: "PyPI", href: (name: string) => `https://pypi.org/project/${name}/` },
  { key: "crates", label: "crates.io", href: (name: string) => `https://crates.io/crates/${name}` },
] as const;

/** "0.6.0, in development", or what stands in for a version before the first release. */
export const versionText = (project: OwnProject, release?: Release) =>
  [release?.version ?? project.unreleased, project.status].filter(Boolean).join(", ");

/** Where to install a library from; nothing for an app. */
export const installLinks = ({ packages }: OwnProject) =>
  packages ? registries.map((r) => ({ label: r.label, href: r.href(packages[r.key]) })) : [];

const list = (items: string[]) =>
  new Intl.ListFormat("en-GB", { style: "long", type: "conjunction" }).format(items);

/** How a repository is named in running text: "Haystack", "zed". */
export const projectName = (repo: string) =>
  openSource.projectNames[repo] ?? repo.split("/")[1] ?? repo;

export type Light = {
  /** Its anchor on /open-source. */
  id: string;
  project: string;
  title: string;
  url: string;
  merged: boolean;
  /** YYYY-MM-DD: when it was merged, or opened. */
  date: string;
};

/** One light per pull request, oldest first: the order they came on. */
export function lights(data: OpenSourceData): Light[] {
  return data.contributions
    .flatMap((repo) =>
      repo.pullRequests.map((pr) => ({
        id: `pr-${repo.repo.replace("/", "-")}-${pr.url.split("/").at(-1)}`,
        project: projectName(repo.repo),
        title: pr.title,
        url: pr.url,
        merged: pr.state === "merged",
        date: pr.date,
      })),
    )
    .toSorted((a, b) => a.date.localeCompare(b.date));
}

/** The home page's words about the lights, all counted from the data. */
export function homeTeaser(data: OpenSourceData) {
  const all = lights(data);
  const merged = all.filter((light) => light.merged);
  const recent = all.filter((light) => daysBetween(light.date, data.today) < 7).length;
  const known = data.contributions
    .filter((repo) => repo.pullRequests.some((pr) => pr.state === "merged"))
    .toSorted((a, b) => b.stars - a.stars)
    .slice(0, 3)
    .map((repo) => projectName(repo.repo));
  return {
    title: home.openSource.title(merged.length),
    sentence: home.openSource.sentence(list(known), all.length - merged.length),
    pace: recent > 0 ? home.openSource.pace(recent) : null,
    latest: merged.at(-1) ?? null,
  };
}

/** Days between two YYYY-MM-DD dates. */
const daysBetween = (from: string, to: string) =>
  Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

/** Status and review time in words: "Merged in 2 days", "In review for 3 days". */
export function reviewTime(pr: PullRequest, today: string) {
  if (pr.state === "merged") {
    const n = daysBetween(pr.opened, pr.date);
    return n === 0 ? "Merged the same day" : `Merged in ${days(n)}`;
  }
  const label = pr.state === "draft" ? "Draft" : "In review";
  const n = daysBetween(pr.opened, today);
  return n === 0 ? `${label} since today` : `${label} for ${days(n)}`;
}

/** "1 merged, 3 in review". */
export function counts(pullRequests: PullRequest[]) {
  const n = (state: PullRequest["state"]) => pullRequests.filter((pr) => pr.state === state).length;
  return [
    [n("merged"), "merged"],
    [n("open"), "in review"],
    [n("draft"), n("draft") === 1 ? "draft" : "drafts"],
  ]
    .filter(([count]) => count)
    .map(([count, word]) => `${count} ${word}`)
    .join(", ");
}

export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/**
 * A report's status in words, split so the first part can link to the fix: "Fixed by someone" +
 * "3 days after my report"; "Fix in review" + "by someone"; "Open for 2 days".
 */
export function reportStatus(report: Report, today: string): { lead: string; rest: string } {
  if (report.fix?.state === "merged") {
    const n = daysBetween(report.filed, report.fix.date);
    return {
      lead: `Fixed by ${report.fix.author}`,
      rest: n === 0 ? "the same day" : `${days(n)} after my report`,
    };
  }
  if (report.fix) return { lead: "Fix in review", rest: `by ${report.fix.author}` };
  if (report.state === "fixed") {
    const n = daysBetween(report.filed, report.closed ?? today);
    return {
      lead: "",
      rest: n === 0 ? "Closed as fixed the same day" : `Closed as fixed after ${days(n)}`,
    };
  }
  const n = daysBetween(report.filed, today);
  return { lead: "", rest: n === 0 ? "Open since today" : `Open for ${days(n)}` };
}

export const reportStatusText = (report: Report, today: string) => {
  const { lead, rest } = reportStatus(report, today);
  return [lead, rest].filter(Boolean).join(" ");
};

/** Reports that aren't open any more: fixed by Karthik's own pull request or by someone else. */
const allReports = (data: OpenSourceData) => {
  const own = data.contributions.flatMap((repo) =>
    repo.pullRequests.flatMap((pr) => (pr.report ? [pr.state === "merged"] : [])),
  );
  const others = data.contributions.flatMap((repo) =>
    (repo.reports ?? []).map((report) => report.state === "fixed"),
  );
  const all = [...own, ...others];
  return { total: all.length, fixed: all.filter(Boolean).length };
};

/** Per project: "2 merged, 1 in review; 2 reports, 1 fixed". */
export function projectCounts(pullRequests: PullRequest[], reports: Report[]) {
  const own = pullRequests.filter((pr) => pr.report);
  const total = own.length + reports.length;
  const fixed =
    own.filter((pr) => pr.state === "merged").length +
    reports.filter((report) => report.state === "fixed").length;
  const prs = counts(pullRequests);
  if (total === 0) return prs;
  const words = `${plural(total, "report")}, ${fixed} fixed`;
  return prs ? `${prs}; ${words}` : words;
}

/**
 * The whole ledger in one line: "22 pull requests and 6 reports to 9 projects: 15 merged, 5 in
 * review; 4 of the reports fixed."
 */
export function contributionTotals(data: OpenSourceData) {
  const pullRequests = data.contributions.flatMap((repo) => repo.pullRequests);
  const reports = allReports(data);
  const projects = plural(data.contributions.length, "project");
  if (reports.total === 0) {
    return `${plural(pullRequests.length, "pull request")} to ${projects}: ${counts(pullRequests)}.`;
  }
  const fixed =
    reports.total === 1
      ? reports.fixed === 1
        ? "the report fixed"
        : "the report still open"
      : `${reports.fixed} of the reports fixed`;
  return (
    `${plural(pullRequests.length, "pull request")} and ${plural(reports.total, "report")} to ` +
    `${projects}: ${counts(pullRequests)}; ${fixed}.`
  );
}

/** Credits in one line: "Credited on 1 security advisory and 2 merged pull requests." */
export function creditTotals(data: OpenSourceData) {
  const credits = data.credits;
  if (!credits) return null;
  const parts = [
    credits.advisories.length > 0 &&
      `${credits.advisories.length} security ${credits.advisories.length === 1 ? "advisory" : "advisories"}`,
    credits.coAuthored.length > 0 &&
      `${credits.coAuthored.length} pull ${credits.coAuthored.length === 1 ? "request" : "requests"} by other people, as a co-author`,
  ].filter((part): part is string => Boolean(part));
  return parts.length > 0 ? `Credited on ${list(parts)}.` : null;
}

const creditWords: Record<string, string> = {
  reporter: "Reported",
  finder: "Found",
  analyst: "Analysed",
  coordinator: "Coordinated",
  remediation_developer: "Fixed",
  remediation_reviewer: "Reviewed the fix",
  remediation_verifier: "Verified the fix",
};

/** "Reported; high severity; CVE-2026-1234". */
export function advisoryLine(advisory: Advisory) {
  return [
    creditWords[advisory.credit] ?? "Credited",
    advisory.severity && advisory.severity !== "unknown" && `${advisory.severity} severity`,
    advisory.cve,
  ]
    .filter(Boolean)
    .join(", ");
}

/** "32k stars", "1.9k stars", "12 stars"; nothing for a repository with none. */
export function stars(count: number) {
  if (count === 0) return null;
  const short =
    count < 1000
      ? String(count)
      : `${count < 10_000 ? (count / 1000).toFixed(1) : Math.round(count / 1000)}k`;
  return `${short.replace(".0k", "k")} ${count === 1 ? "star" : "stars"}`;
}

/** When the data was fetched, in Bengaluru: { hour, minute, day, month }. */
export const fetchedAt = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    day: "numeric",
    month: "short",
    timeZone: "Asia/Kolkata",
  })
    .formatToParts(new Date(iso))
    .reduce<Record<string, string>>((parts, part) => ({ ...parts, [part.type]: part.value }), {});
