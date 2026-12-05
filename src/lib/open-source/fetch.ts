import { openSource } from "@/content/open-source";

// Fetches the open-source page's live data (docs/design/13-open-source.md). Plain fetches with no
// Next.js APIs, so `bun run oss:snapshot` can run it outside Next.js too.

export type Day = { date: string; active: boolean };
export type PullRequest = {
  title: string;
  url: string;
  state: "merged" | "open" | "draft";
  /** Merged date for merged pull requests, otherwise the date it was opened. */
  date: string;
  /** The date it was opened, for its review time. */
  opened: string;
  /** Karthik's own issue that this pull request fixes, when there is one. */
  report?: { title: string; url: string; filed: string };
};
/**
 * An issue Karthik filed on someone else's project. One fixed by Karthik's own pull request is
 * shown on that pull request's row instead (`PullRequest.report`), so it isn't listed twice.
 */
export type Report = {
  title: string;
  url: string;
  /** fixed: closed by a merged pull request or as completed; open: not fixed yet. */
  state: "fixed" | "open";
  /** The date it was filed. */
  filed: string;
  /** The date it was closed, for a fixed report. */
  closed?: string;
  /** The pull request that fixes it, by someone else (merged, or still in review). */
  fix?: { url: string; author: string; state: "merged" | "open"; date: string };
};
export type RepoContributions = {
  repo: string;
  url: string;
  stars: number;
  /** The owner's GitHub avatar as a data: URL, so visitors' browsers never contact GitHub. */
  avatar?: string;
  pullRequests: PullRequest[];
  /** Missing in snapshots taken before reports were fetched. */
  reports?: Report[];
};
/** A published security advisory on another project that credits Karthik. */
export type Advisory = {
  id: string;
  cve: string | null;
  summary: string;
  severity: string | null;
  /** GitHub's credit type: reporter, finder, analyst… */
  credit: string;
  repo: string;
  url: string;
  published: string;
};
/** A pull request by someone else, merged with a commit that names Karthik as a co-author. */
export type CoAuthored = {
  title: string;
  url: string;
  repo: string;
  author: string;
  merged: string;
};
export type Credits = { advisories: Advisory[]; coAuthored: CoAuthored[] };
export type Release = {
  name: string;
  version: string;
  released: string;
  /** The library website's icon as a data: URL, when the site is up. */
  icon?: string;
};

export type OpenSourceData = {
  /** When the oldest part of this data was fetched (ISO date-time). */
  fetchedAt: string;
  /** Today's date in Bengaluru when the data was fetched. */
  today: string;
  /** Every day from `openSource.since` to `today`. */
  days: Day[];
  contributions: RepoContributions[];
  /** Missing in snapshots taken before credits were fetched. */
  credits?: Credits;
  releases: Release[];
};

const userAgent = "karthik.nz (https://karthik.nz)";
const timeout = () => AbortSignal.timeout(10_000);

/** YYYY-MM-DD in Bengaluru. */
export const bengaluruDate = (at: Date) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(at);

export const addDays = (date: string, days: number) => {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

/**
 * A website's icon, read from its own <link> tags. The touch icon comes first: it has its own
 * background, so it reads on both themes. An SVG icon is skipped, because it follows the
 * visitor's system theme rather than this site's toggle and can vanish on a dark page.
 */
async function siteIcon(site: string) {
  const res = await fetch(site, { headers: { "User-Agent": userAgent }, signal: timeout() });
  if (!res.ok) throw new Error(`${site}: HTTP ${res.status}`);
  const links = (await res.text()).match(/<link\b[^>]*>/gi) ?? [];
  const attr = (tag: string, name: string) =>
    tag.match(new RegExp(`\\b${name}=["']([^"']*)["']`, "i"))?.[1] ?? "";
  const find = (test: (rel: string, type: string) => boolean) =>
    links.find((tag) => test(attr(tag, "rel").toLowerCase(), attr(tag, "type")));
  const tag =
    find((rel) => rel === "apple-touch-icon") ??
    find((rel, type) => rel.split(" ").includes("icon") && type === "image/png") ??
    find((rel, type) => rel.split(" ").includes("icon") && type !== "image/svg+xml");
  return dataUrl(new URL(tag ? attr(tag, "href") : "/favicon.ico", site).href);
}

async function dataUrl(url: string) {
  const res = await fetch(url, { headers: { "User-Agent": userAgent }, signal: timeout() });
  const type = res.headers.get("content-type") ?? "";
  if (!res.ok || !type.startsWith("image/")) throw new Error(`${url}: HTTP ${res.status} ${type}`);
  return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString("base64")}`;
}

async function getJson(url: string, init?: RequestInit) {
  const res = await fetch(url, {
    ...init,
    headers: { "User-Agent": userAgent, Accept: "application/json", ...init?.headers },
    signal: timeout(),
  });
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  return res.json();
}

// Titles read as plain sentences: no commit-type prefix ("fix(charts): use…" → "Use…"), and no
// trailing issue number ("Fix crop (#179)"), which the link already carries.
const commitType =
  /^(feat|fix|docs|chore|refactor|perf|test|build|ci|style|revert)(\([^)]*\))?!?:\s*/i;
const plainTitle = (title: string) => {
  const plain = title.replace(commitType, "").replace(/\s*\(#\d+\)$/, "");
  return plain.charAt(0).toUpperCase() + plain.slice(1);
};

type Calendar = {
  /** One contributions collection per year, aliased y0, y1, … (see `calendarQuery`). */
  user: Record<
    string,
    {
      contributionCalendar: {
        weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
      };
    }
  >;
};

type Repository = {
  nameWithOwner: string;
  url: string;
  stargazerCount: number;
  owner: { login: string; avatarUrl: string };
};
type SearchPage<T> = {
  search: {
    pageInfo: { hasNextPage: boolean; endCursor: string | null };
    nodes: (T | null)[];
  };
};
type PullRequestNode = {
  title: string;
  url: string;
  state: "OPEN" | "CLOSED" | "MERGED";
  isDraft: boolean;
  createdAt: string;
  mergedAt: string | null;
  repository: Repository;
};
type IssueNode = {
  title: string;
  url: string;
  state: "OPEN" | "CLOSED";
  stateReason: "COMPLETED" | "NOT_PLANNED" | "DUPLICATE" | "REOPENED" | null;
  createdAt: string;
  closedAt: string | null;
  repository: Repository;
  closedByPullRequestsReferences: {
    nodes: ({
      url: string;
      state: "OPEN" | "CLOSED" | "MERGED";
      isDraft: boolean;
      createdAt: string;
      mergedAt: string | null;
      author: { login: string } | null;
    } | null)[];
  };
};
type Authors = { nodes: ({ user: { login: string } | null } | null)[] };
type CoAuthoredNode = {
  title: string;
  url: string;
  mergedAt: string | null;
  author: { login: string } | null;
  repository: { nameWithOwner: string; owner: { login: string } };
  mergeCommit: { authors: Authors } | null;
  commits: { nodes: ({ commit: { authors: Authors } } | null)[] };
};

// GitHub returns at most a year of contributions per collection, so the record since
// `openSource.since` is asked for one year at a time, as aliased collections in one request.
const calendarQuery = (years: { from: string; to: string }[]) => `query ($login: String!) {
  user(login: $login) {
    ${years
      .map(
        (year, i) => `y${i}: contributionsCollection(from: "${year.from}", to: "${year.to}") {
      contributionCalendar { weeks { contributionDays { date contributionCount } } }
    }`,
      )
      .join("\n    ")}
  }
}`;

const repositoryFields =
  "repository { nameWithOwner url stargazerCount owner { login avatarUrl(size: 64) } }";
const searchQuery = (first: number, fields: string) => `query ($search: String!, $after: String) {
  search(query: $search, type: ISSUE, first: ${first}, after: $after) {
    pageInfo { hasNextPage endCursor }
    nodes { ${fields} }
  }
}`;
const pullRequestQuery = searchQuery(
  100,
  `... on PullRequest { title url state isDraft createdAt mergedAt ${repositoryFields} }`,
);
// The pull requests that close each issue, so a report can be shown with its fix. Closed,
// unmerged pull requests are left out.
const issueQuery = searchQuery(
  100,
  `... on Issue {
      title url state stateReason createdAt closedAt ${repositoryFields}
      closedByPullRequestsReferences(first: 5, includeClosedPrs: false) {
        nodes { url state isDraft createdAt mergedAt author { login } }
      }
    }`,
);
// Every commit's authors, co-authors included (GitHub reads them from Co-authored-by lines), on
// the merge commit and on each commit of the pull request.
const coAuthoredQuery = searchQuery(
  25,
  `... on PullRequest {
      title url mergedAt author { login }
      repository { nameWithOwner owner { login } }
      mergeCommit { authors(first: 20) { nodes { user { login } } } }
      commits(first: 100) { nodes { commit { authors(first: 20) { nodes { user { login } } } } } }
    }`,
);

async function graphql<T>(token: string, query: string, variables: Record<string, unknown>) {
  const result = await getJson("https://api.github.com/graphql", {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  if (result.errors?.length) throw new Error(`GitHub: ${result.errors[0].message}`);
  return result.data as T;
}

/** Every result of a search, a page at a time (GitHub stops a search at 1,000). */
async function searchAll<T>(token: string, query: string, search: string) {
  const nodes: T[] = [];
  let after: string | null = null;
  do {
    const page: SearchPage<T> = await graphql<SearchPage<T>>(token, query, { search, after });
    nodes.push(...page.search.nodes.filter((node): node is T => node !== null));
    const next = page.search.pageInfo.hasNextPage ? page.search.pageInfo.endCursor : null;
    if (next && next === after) throw new Error("GitHub: the search returned the same page twice");
    after = next;
  } while (after);
  return nodes;
}

const hiddenRepo = (repo: { nameWithOwner: string; owner: { login: string } }) =>
  openSource.hiddenOwners.includes(repo.owner.login) ||
  openSource.hiddenRepos.includes(repo.nameWithOwner);

/** Published advisories on one repository that credit Karthik; none if the list can't be read. */
async function repoAdvisories(token: string, repo: string): Promise<Advisory[]> {
  const list = (await getJson(
    `https://api.github.com/repos/${repo}/security-advisories?state=published&per_page=100`,
    { headers: { Authorization: `Bearer ${token}`, "X-GitHub-Api-Version": "2022-11-28" } },
  ).catch(() => [])) as {
    ghsa_id: string;
    cve_id: string | null;
    summary: string;
    severity: string | null;
    html_url: string;
    published_at: string | null;
    credits_detailed?: { user: { login: string }; type: string; state?: string }[];
  }[];
  if (!Array.isArray(list)) return [];
  return list.flatMap((advisory) => {
    const credit = advisory.credits_detailed?.find(
      (item) =>
        item.user.login.toLowerCase() === openSource.github.toLowerCase() &&
        (item.state ?? "accepted") === "accepted",
    );
    if (!credit || !advisory.published_at) return [];
    return [
      {
        id: advisory.ghsa_id,
        cve: advisory.cve_id,
        summary: advisory.summary,
        severity: advisory.severity,
        credit: credit.type,
        repo,
        url: advisory.html_url,
        published: bengaluruDate(new Date(advisory.published_at)),
      },
    ];
  });
}

async function fetchGitHub(token: string, now: Date, today: string) {
  const years: { from: string; to: string }[] = [];
  for (let from = openSource.since; from <= today; from = addDays(from, 365)) {
    const end = addDays(from, 364);
    years.push({
      from: `${from}T00:00:00Z`,
      to: end < today ? `${end}T23:59:59Z` : now.toISOString(),
    });
  }
  const me = openSource.github;
  const hidden = openSource.hiddenOwners.map((owner) => `-user:${owner}`).join(" ");
  const prs = `is:pr is:public author:${me} ${hidden}`;
  // Merged and open (drafts included) as two searches, so pull requests closed without merging
  // are never fetched; search can't ask for "merged or open" in one go. Reports and co-authored
  // pull requests count from the day the record starts (Karthik, 2026-12-05).
  const [calendar, merged, open, issues, involved] = await Promise.all([
    graphql<Calendar>(token, calendarQuery(years), { login: me }),
    searchAll<PullRequestNode>(token, pullRequestQuery, `${prs} is:merged`),
    searchAll<PullRequestNode>(token, pullRequestQuery, `${prs} is:open`),
    searchAll<IssueNode>(
      token,
      issueQuery,
      `is:issue is:public author:${me} created:>=${openSource.since} ${hidden}`,
    ),
    searchAll<CoAuthoredNode>(
      token,
      coAuthoredQuery,
      `is:pr is:public is:merged involves:${me} -author:${me} merged:>=${openSource.since} ${hidden}`,
    ),
  ]);

  const active = new Set(
    Object.values(calendar.user)
      .flatMap((year) => year.contributionCalendar.weeks)
      .flatMap((week) => week.contributionDays)
      .filter((day) => day.contributionCount > 0)
      .map((day) => day.date),
  );
  const days: Day[] = [];
  for (let date = openSource.since; date <= today; date = addDays(date, 1)) {
    days.push({ date, active: active.has(date) });
  }

  const project = (byRepo: Map<string, RepoContributions>, repository: Repository) => {
    const repo = repository.nameWithOwner;
    const entry = byRepo.get(repo) ?? {
      repo,
      url: repository.url,
      stars: repository.stargazerCount,
      avatar: repository.owner.avatarUrl,
      pullRequests: [],
      reports: [],
    };
    byRepo.set(repo, entry);
    return entry;
  };

  // Newest first by the full time, so the projects (in the order their first item is seen) and
  // the rows within each come out newest first, even on the same day.
  const byRepo = new Map<string, RepoContributions>();
  const pullRequests = new Map<string, PullRequest>();
  const when = (pr: PullRequestNode) => pr.mergedAt ?? pr.createdAt;
  for (const pr of [...merged, ...open].toSorted((a, b) => when(b).localeCompare(when(a)))) {
    if (pr.state === "CLOSED" || hiddenRepo(pr.repository)) continue;
    const row: PullRequest = {
      title: plainTitle(pr.title),
      url: pr.url,
      state: pr.state === "MERGED" ? "merged" : pr.isDraft ? "draft" : "open",
      date: bengaluruDate(new Date(pr.mergedAt ?? pr.createdAt)),
      opened: bengaluruDate(new Date(pr.createdAt)),
    };
    pullRequests.set(pr.url, row);
    project(byRepo, pr.repository).pullRequests.push(row);
  }

  // Reports closed as not planned or as duplicates are left out, like unmerged pull requests.
  // One fixed by Karthik's own listed pull request goes on that row instead of its own.
  for (const issue of issues.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    if (hiddenRepo(issue.repository)) continue;
    if (issue.state === "CLOSED" && issue.stateReason !== "COMPLETED") continue;
    const filed = bengaluruDate(new Date(issue.createdAt));
    const fixes = issue.closedByPullRequestsReferences.nodes.filter((pr) => pr !== null);
    const mine = fixes.map((pr) => pullRequests.get(pr.url)).find((pr) => pr !== undefined);
    if (mine) {
      mine.report ??= { title: plainTitle(issue.title), url: issue.url, filed };
      continue;
    }
    const fix =
      fixes.find((pr) => pr.state === "MERGED") ??
      fixes.find((pr) => pr.state === "OPEN" && !pr.isDraft);
    project(byRepo, issue.repository).reports!.push({
      title: plainTitle(issue.title),
      url: issue.url,
      state: issue.state === "CLOSED" ? "fixed" : "open",
      filed,
      closed: issue.closedAt ? bengaluruDate(new Date(issue.closedAt)) : undefined,
      fix: fix && {
        url: fix.url,
        author: fix.author?.login ?? "ghost",
        state: fix.state === "MERGED" ? "merged" : "open",
        date: bengaluruDate(new Date(fix.mergedAt ?? fix.createdAt)),
      },
    });
  }

  // Projects with the newest row first.
  const newest = (entry: RepoContributions) =>
    [
      ...entry.pullRequests.map((pr) => pr.date),
      ...(entry.reports ?? []).map((report) => report.closed ?? report.filed),
    ]
      .sort()
      .at(-1) ?? "";
  const contributions = [...byRepo.values()].toSorted((a, b) => newest(b).localeCompare(newest(a)));

  const coAuthor = (authors: Authors | undefined) =>
    authors?.nodes.some((node) => node?.user?.login.toLowerCase() === me.toLowerCase()) ?? false;
  const coAuthored: CoAuthored[] = involved
    .filter(
      (pr) =>
        pr.mergedAt &&
        !hiddenRepo(pr.repository) &&
        (coAuthor(pr.mergeCommit?.authors) ||
          pr.commits.nodes.some((node) => coAuthor(node?.commit.authors))),
    )
    .toSorted((a, b) => b.mergedAt!.localeCompare(a.mergedAt!))
    .map((pr) => ({
      title: plainTitle(pr.title),
      url: pr.url,
      repo: pr.repository.nameWithOwner,
      author: pr.author?.login ?? "ghost",
      merged: bengaluruDate(new Date(pr.mergedAt!)),
    }));

  // Advisories can't be searched by who they credit, so read the published ones on every
  // project Karthik has touched. A private advisory shows up here once it's published.
  const touched = new Set([
    ...byRepo.keys(),
    ...coAuthored.map((pr) => pr.repo),
    ...involved.filter((pr) => !hiddenRepo(pr.repository)).map((pr) => pr.repository.nameWithOwner),
  ]);
  const advisories = (await Promise.all([...touched].map((repo) => repoAdvisories(token, repo))))
    .flat()
    .toSorted((a, b) => b.published.localeCompare(a.published));

  // Swap each avatar URL for the image itself; a repository whose image fails just has none.
  await Promise.all(
    contributions.map(async (entry) => {
      entry.avatar = entry.avatar ? await dataUrl(entry.avatar).catch(() => undefined) : undefined;
    }),
  );

  return { days, contributions, credits: { advisories, coAuthored } };
}

const release = /^\d+\.\d+\.\d+$/;
const compareVersions = (a: string, b: string) => {
  const [x, y] = [a, b].map((v) => v.split(".").map(Number));
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
};

/** The newest version published on all three registries, and the day it reached the last one. */
async function fetchRelease({ name, packages, site }: (typeof openSource.libraries)[number]) {
  // A site that isn't live yet just has no icon.
  const icon = siteIcon(site).catch(() => undefined);
  const [npm, pypi, crates] = await Promise.all([
    getJson(`https://registry.npmjs.org/${packages.npm}`),
    getJson(`https://pypi.org/pypi/${packages.pypi}/json`),
    getJson(`https://crates.io/api/v1/crates/${packages.crates}`),
  ]);
  const published: Map<string, string>[] = [
    new Map(
      Object.keys(npm.versions ?? {}).map((v) => [v, npm.time[v] as string] as [string, string]),
    ),
    new Map(
      Object.entries(pypi.releases as Record<string, { upload_time_iso_8601: string }[]>)
        .filter(([, files]) => files.length > 0)
        .map(([v, files]) => [v, files[0].upload_time_iso_8601]),
    ),
    new Map(
      (crates.versions as { num: string; created_at: string; yanked: boolean }[])
        .filter((v) => !v.yanked)
        .map((v) => [v.num, v.created_at]),
    ),
  ];
  const everywhere = [...published[0].keys()]
    .filter((v) => release.test(v) && published.every((registry) => registry.has(v)))
    .toSorted(compareVersions);
  const version = everywhere.at(-1);
  if (!version) throw new Error(`${name}: no version is on all three registries`);
  const last = published
    .map((registry) => registry.get(version)!)
    .sort()
    .at(-1)!;
  return { name, version, released: bengaluruDate(new Date(last)), icon: await icon };
}

/**
 * Fetches everything the page shows. GitHub, and each library's release, fall back to `fallback`
 * (the committed snapshot) on their own, so one failing API never empties the page. Without a fallback, errors
 * are thrown (the snapshot script wants to know).
 */
export async function fetchOpenSource({
  token,
  fallback,
}: {
  token?: string;
  fallback?: OpenSourceData;
}): Promise<OpenSourceData> {
  const now = new Date();
  const today = bengaluruDate(now);
  const stamp = now.toISOString();

  const github = token
    ? fetchGitHub(token, now, today).then((part) => ({ ...part, at: stamp }))
    : Promise.reject(new Error("GITHUB_TOKEN is not set"));
  // Per library, so one that isn't on every registry yet doesn't take the other's fresh data
  // with it. The freshness time is the oldest of what's shown.
  const registries = Promise.all(
    openSource.libraries.map((library) =>
      fetchRelease(library).then(
        (release) => ({ release, at: stamp }),
        (error) => {
          if (!fallback) throw error;
          console.warn(`open-source: ${library.name} from the snapshot (${String(error)})`);
          const release = fallback.releases.find((item) => item.name === library.name);
          return { release, at: fallback.fetchedAt };
        },
      ),
    ),
  ).then((results) => ({
    releases: results.flatMap((result) => (result.release ? [result.release] : [])),
    at: results.map((result) => result.at).sort()[0],
  }));

  const [gh, reg] = await Promise.allSettled([github, registries]);
  const pick = <T>(result: PromiseSettledResult<T>, fromSnapshot: (s: OpenSourceData) => T) => {
    if (result.status === "fulfilled") return result.value;
    if (!fallback) throw result.reason;
    console.warn(`open-source: using the snapshot (${String(result.reason)})`);
    return fromSnapshot(fallback);
  };
  const ghPart = pick(gh, (s) => ({
    days: s.days,
    contributions: s.contributions,
    credits: s.credits,
    at: s.fetchedAt,
  }));
  const regPart = pick(reg, (s) => ({ releases: s.releases, at: s.fetchedAt }));

  return {
    fetchedAt: [ghPart.at, regPart.at].sort()[0],
    // The snapshot's days end on the day it was taken, so its `today` goes with them.
    today: gh.status === "fulfilled" ? today : (fallback?.today ?? today),
    days: ghPart.days,
    contributions: ghPart.contributions.map((repo) => ({ ...repo, reports: repo.reports ?? [] })),
    credits: ghPart.credits ?? { advisories: [], coAuthored: [] },
    // An icon that failed this time keeps the snapshot's copy.
    releases: regPart.releases.map((release) => ({
      ...release,
      icon: release.icon ?? fallback?.releases.find((item) => item.name === release.name)?.icon,
    })),
  };
}
