import { ChevronRight } from "lucide-react";
import Image from "next/image";
import { MarginGrid } from "@/components/home/margin-grid";
import { MetaList } from "@/components/site/meta-list";
import { TextLink } from "@/components/ui/text-link";
import { type Library, openSource } from "@/content/open-source";
import { cn } from "@/lib/cn";
import { formatDay, type OpenSourceData } from "@/lib/open-source";
import type {
  Advisory,
  CoAuthored,
  PullRequest,
  RepoContributions,
  Report,
} from "@/lib/open-source/fetch";
import {
  advisoryLine,
  plural,
  projectCounts,
  registries,
  reportStatus,
  reviewTime,
  stars,
} from "@/lib/open-source/words";

function LinkList({ links }: { links: { href: string; label: string; track: string }[] }) {
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1">
      {links.map((link) => (
        <li key={link.href}>
          <TextLink href={link.href} data-track={link.track}>
            {link.label}
          </TextLink>
        </li>
      ))}
    </ul>
  );
}

/** One library: latest release date in the margin, its facts as label/value rows. */
export function LibraryEntry({ library, data }: { library: Library; data: OpenSourceData }) {
  const release = data.releases.find((item) => item.name === library.name);
  return (
    <MarginGrid
      className="border-t border-rule pt-6"
      margin={
        release && (
          <>
            Released{" "}
            <time dateTime={release.released}>{formatDay(release.released, data.today)}</time>
          </>
        )
      }
    >
      <article className="grid max-w-[65ch] gap-4">
        <div className="grid gap-2">
          <div className="flex items-center gap-3">
            {release?.icon && (
              // The library website's own icon; decorative, since the name sits beside it.
              <Image
                src={release.icon}
                alt=""
                width={32}
                height={32}
                unoptimized
                className="size-8 rounded-band border border-rule"
              />
            )}
            <h3 className="text-xl font-semibold stretch-title">{library.name}</h3>
          </div>
          <p>{library.summary}</p>
        </div>
        <MetaList
          items={[
            {
              label: "Version",
              value: release ? `${release.version}, ${library.status}` : library.status,
            },
            {
              label: "Install from",
              value: (
                <LinkList
                  links={registries.map((registry) => ({
                    href: registry.href(library.packages[registry.key]),
                    label: registry.label,
                    track: "package_link",
                  }))}
                />
              ),
            },
            {
              label: "Links",
              value: (
                <LinkList
                  links={[
                    { href: library.docs, label: "Docs", track: "package_docs" },
                    { href: library.repo, label: "Source", track: "package_source" },
                  ]}
                />
              ),
            },
          ]}
        />
      </article>
    </MarginGrid>
  );
}

/** The status square: filled = merged, ultramarine outline = in review, dashed = draft. */
function StatusMark({ state }: { state: PullRequest["state"] }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-3 shrink-0 rounded-mark",
        state === "merged" && "bg-accent",
        state === "open" && "border border-accent",
        state === "draft" && "border border-dashed border-rule-strong",
      )}
    />
  );
}

/** The report mark, round to tell it from a pull request: filled = fixed, outline = open. */
function ReportMark({ fixed }: { fixed: boolean }) {
  return (
    <span
      aria-hidden
      className={cn(
        "inline-block size-3 shrink-0 rounded-full",
        fixed ? "bg-accent" : "border border-accent",
      )}
    />
  );
}

// Past these, the rest wait behind a "Show" toggle so the page doesn't grow with every pull
// request and project (ADR 0020). Newest first, so what's hidden is always the oldest.
const shownPullRequests = 5;
const shownProjects = 6;

/**
 * A native disclosure, so the page still needs no JavaScript; its rows stay in the HTML for
 * search and find-in-page.
 */
function More({
  show,
  hide,
  className,
  children,
}: {
  show: string;
  hide: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <details className="group/more">
      {/* The summary must be the details' own child, so it carries the margin grid itself. Only
          its words take clicks, not the empty margin beside them. */}
      <summary
        className={cn(
          "pointer-events-none grid list-none gap-x-8 md:grid-cols-[10rem_minmax(0,1fr)] [&::-webkit-details-marker]:hidden",
          className,
        )}
      >
        <span aria-hidden className="hidden md:block" />
        <span className="pointer-events-auto inline-flex w-fit cursor-pointer items-center gap-0.5 text-sm font-semibold text-accent transition-colors duration-120 ease-out hover:text-accent-hover">
          <ChevronRight
            aria-hidden
            size={16}
            strokeWidth={2}
            className="transition-transform duration-120 ease-out group-open/more:rotate-90"
          />
          <span className="group-open/more:hidden">{show}</span>
          <span className="hidden group-open/more:inline">{hide}</span>
        </span>
      </summary>
      {children}
    </details>
  );
}

function PullRequestRow({ pr, today }: { pr: PullRequest; today: string }) {
  return (
    <li>
      <MarginGrid
        className="border-t border-rule py-3"
        margin={<time dateTime={pr.date}>{formatDay(pr.date, today)}</time>}
      >
        <div className="grid max-w-[65ch] grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 gap-y-0.5">
          <StatusMark state={pr.state} />
          <TextLink href={pr.url} data-track="pr_link">
            {pr.title}
          </TextLink>
          <p className="col-start-2 text-sm text-muted">{reviewTime(pr, today)}</p>
          {pr.report && (
            <p className="col-start-2 text-sm text-muted">
              Fixes{" "}
              <TextLink href={pr.report.url} data-track="report_link">
                my report
              </TextLink>{" "}
              from {formatDay(pr.report.filed, today)}
            </p>
          )}
        </div>
      </MarginGrid>
    </li>
  );
}

/** An issue Karthik filed: round mark, its title, and what became of it, linking to the fix. */
function ReportRow({ report, today }: { report: Report; today: string }) {
  const { lead, rest } = reportStatus(report, today);
  return (
    <li>
      <MarginGrid
        className="border-t border-rule py-3"
        margin={<time dateTime={report.filed}>{formatDay(report.filed, today)}</time>}
      >
        <div className="grid max-w-[65ch] grid-cols-[auto_minmax(0,1fr)] items-baseline gap-x-3 gap-y-0.5">
          <ReportMark fixed={report.state === "fixed"} />
          <span>
            <span className="sr-only">Report: </span>
            <TextLink href={report.url} data-track="report_link">
              {report.title}
            </TextLink>
          </span>
          <p className="col-start-2 text-sm text-muted">
            {report.fix && lead ? (
              <>
                <TextLink href={report.fix.url} data-track="pr_link">
                  {lead}
                </TextLink>{" "}
                {rest}
              </>
            ) : (
              [lead, rest].filter(Boolean).join(" ")
            )}
          </p>
        </div>
      </MarginGrid>
    </li>
  );
}

type Row = { kind: "pr"; pr: PullRequest } | { kind: "report"; report: Report };
const rowDate = (row: Row) => (row.kind === "pr" ? row.pr.date : row.report.filed);
const rowKey = (row: Row) => (row.kind === "pr" ? row.pr.url : row.report.url);
function RowItem({ row, today }: { row: Row; today: string }) {
  return row.kind === "pr" ? (
    <PullRequestRow pr={row.pr} today={today} />
  ) : (
    <ReportRow report={row.report} today={today} />
  );
}

/**
 * One repository: a tally of marks and a count, then one row per pull request or report with its
 * date in the margin, its mark, and its status in words. Older rows wait behind a toggle.
 */
function Project({ repo, today }: { repo: RepoContributions; today: string }) {
  const reports = repo.reports ?? [];
  // Newest first; the sort is stable, so same-day rows keep the order they were fetched in.
  const rows: Row[] = [
    ...repo.pullRequests.map((pr): Row => ({ kind: "pr", pr })),
    ...reports.map((report): Row => ({ kind: "report", report })),
  ].toSorted((a, b) => rowDate(b).localeCompare(rowDate(a)));
  const shown = rows.slice(0, shownPullRequests);
  const older = rows.slice(shownPullRequests);
  const olderWords = plural(older.length, "older entry").replace(/entrys$/, "entries");
  return (
    <section aria-label={repo.repo} className="grid">
      <MarginGrid className="pb-3">
        <div className="flex max-w-[65ch] flex-wrap items-start justify-between gap-x-6 gap-y-2">
          <div className="grid gap-0.5">
            <div className="flex flex-wrap items-center gap-x-3">
              {repo.avatar && (
                // The repository owner's logo; decorative, since the name sits beside it.
                <Image
                  src={repo.avatar}
                  alt=""
                  width={24}
                  height={24}
                  unoptimized
                  className="size-6 rounded-band border border-rule"
                />
              )}
              <h3 className="text-lg font-semibold">
                <TextLink href={repo.url} data-track="repo_link">
                  {repo.repo}
                </TextLink>
              </h3>
              {stars(repo.stars) && (
                <span className="text-xs text-muted tabular-nums">{stars(repo.stars)}</span>
              )}
            </div>
            <p className="text-sm text-muted">{projectCounts(repo.pullRequests, reports)}</p>
          </div>
          {/* Wraps onto more lines as the rows add up: squares for pull requests, then circles
              for reports (a report fixed by Karthik's own pull request counts as fixed once
              that pull request is merged). */}
          <p aria-hidden className="flex flex-wrap items-center gap-1 pt-2">
            {repo.pullRequests.map((pr) => (
              <StatusMark key={pr.url} state={pr.state} />
            ))}
            {repo.pullRequests
              .filter((pr) => pr.report)
              .map((pr) => (
                <ReportMark key={pr.report!.url} fixed={pr.state === "merged"} />
              ))}
            {reports.map((report) => (
              <ReportMark key={report.url} fixed={report.state === "fixed"} />
            ))}
          </p>
        </div>
      </MarginGrid>
      <ul className="grid">
        {shown.map((row) => (
          <RowItem key={rowKey(row)} row={row} today={today} />
        ))}
      </ul>
      {older.length > 0 && (
        <More
          show={`Show ${olderWords}`}
          hide={`Hide ${olderWords}`}
          className="border-t border-rule py-3"
        >
          <ul className="grid">
            {older.map((row) => (
              <RowItem key={rowKey(row)} row={row} today={today} />
            ))}
          </ul>
        </More>
      )}
    </section>
  );
}

/**
 * Pull requests to other projects as a status ledger, grouped by repository, the repository
 * with the newest pull request first. Projects past the first few wait behind a toggle.
 */
export function Contributions({ data }: { data: OpenSourceData }) {
  const shown = data.contributions.slice(0, shownProjects);
  const more = data.contributions.slice(shownProjects);
  return (
    <div className="grid gap-10">
      {shown.map((repo) => (
        <Project key={repo.repo} repo={repo} today={data.today} />
      ))}
      {more.length > 0 && (
        <More
          show={`Show ${plural(more.length, "more project")}`}
          hide={`Hide ${plural(more.length, "project")}`}
        >
          <div className="grid gap-10 pt-10">
            {more.map((repo) => (
              <Project key={repo.repo} repo={repo} today={data.today} />
            ))}
          </div>
        </More>
      )}
    </div>
  );
}

/** One credit: date in the margin, a linked title, and a line saying what the credit is. */
function CreditRow({
  date,
  today,
  href,
  track,
  title,
  line,
}: {
  date: string;
  today: string;
  href: string;
  track: string;
  title: string;
  line: string;
}) {
  return (
    <li>
      <MarginGrid
        className="border-t border-rule py-3"
        margin={<time dateTime={date}>{formatDay(date, today)}</time>}
      >
        <div className="grid max-w-[65ch] gap-y-0.5">
          <TextLink href={href} data-track={track}>
            {title}
          </TextLink>
          <p className="text-sm text-muted">{line}</p>
        </div>
      </MarginGrid>
    </li>
  );
}

const projectName = (repo: string) => openSource.projectNames[repo] ?? repo;

/**
 * Where other projects credit Karthik, found from GitHub on its own: published security
 * advisories that name Karthik, and other people's merged pull requests with Karthik as a
 * co-author. Each group shows only when it has something in it.
 */
export function Credits({
  advisories,
  coAuthored,
  today,
}: {
  advisories: Advisory[];
  coAuthored: CoAuthored[];
  today: string;
}) {
  return (
    <div className="grid gap-10">
      {advisories.length > 0 && (
        <section aria-labelledby="advisories" className="grid">
          <MarginGrid className="pb-3">
            <h3 id="advisories" className="text-lg font-semibold">
              Security advisories
            </h3>
          </MarginGrid>
          <ul className="grid">
            {advisories.map((advisory) => (
              <CreditRow
                key={advisory.id}
                date={advisory.published}
                today={today}
                href={advisory.url}
                track="advisory_link"
                title={advisory.summary}
                line={`${projectName(advisory.repo)}, ${advisory.id}. ${advisoryLine(advisory)}`}
              />
            ))}
          </ul>
        </section>
      )}
      {coAuthored.length > 0 && (
        <section aria-labelledby="co-authored" className="grid">
          <MarginGrid className="pb-3">
            <h3 id="co-authored" className="text-lg font-semibold">
              Co-authored
            </h3>
          </MarginGrid>
          <ul className="grid">
            {coAuthored.map((pr) => (
              <CreditRow
                key={pr.url}
                date={pr.merged}
                today={today}
                href={pr.url}
                track="pr_link"
                title={pr.title}
                line={`Co-author on ${pr.author}’s pull request to ${projectName(pr.repo)}`}
              />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
