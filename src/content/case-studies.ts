import type { StaticImageData } from "next/image";
import ariaInventoryDark from "../../assets/screenshots/aria/inventory-management-dark.png";
import ariaInventoryLight from "../../assets/screenshots/aria/inventory-management.png";
import blinkqlDark from "../../assets/screenshots/blinkql/workbench-dark.png";
import blinkqlLight from "../../assets/screenshots/blinkql/workbench.png";
import jmAnalyze from "../../assets/screenshots/job-matcher/analyze.png";
import jmMatches from "../../assets/screenshots/job-matcher/matches.png";
import overnightDark from "../../assets/screenshots/workclock/overnight-shift-dark.svg";
import overnightLight from "../../assets/screenshots/workclock/overnight-shift-light.svg";
import weekDark from "../../assets/screenshots/workclock/week-strip-dark.svg";
import weekLight from "../../assets/screenshots/workclock/week-strip-light.svg";
import type { ClipSource } from "@/components/site/clip";

// Every statement here comes from Karthik's answers (Phase 1–5), the resume, or the
// projects' own READMEs. Don't add claims without a source.

export type CaseFigure =
  | {
      kind: "image";
      src: StaticImageData;
      darkSrc?: StaticImageData;
      alt: string;
      caption: string;
      unoptimized?: boolean;
    }
  | {
      kind: "video";
      /** Names the recording for GA's `video_play` event. */
      id: string;
      light: ClipSource;
      dark?: ClipSource;
      /** Says what the recording shows, for screen readers. */
      label: string;
      caption: string;
      width: number;
      height: number;
    }
  | { kind: "placeholder"; label: string };

export type CaseSection = { paragraphs?: string[]; points?: string[]; figures?: CaseFigure[] };

export type CaseStudy = {
  slug: string;
  title: string;
  /** The page's <title> in search results: the name plus what it is, from the summary. */
  searchTitle: string;
  /** The sentence on its link-preview image. */
  linkPreview: string;
  /** One sentence, for the page lede, metadata and the link preview. */
  summary: string;
  role: string;
  when: { label: string; from: string; to?: string };
  /** ISO dates for search engines: when this page went live, and its last real content change. */
  published: string;
  updated: string;
  stack: string[];
  links: { href: string; label: string }[];
  problem: CaseSection;
  work: CaseSection;
  outcome: CaseSection;
};

const gh = (repo: string) => `https://github.com/Karthik-beta/${repo}`;
const clip = (theme: "light" | "dark"): ClipSource => ({
  webm: `/work/aria-flow-${theme}.webm`,
  mp4: `/work/aria-flow-${theme}.mp4`,
  poster: `/work/aria-flow-${theme}.webp`,
});

/** The Aria recording: the case study's first figure, and the picture on the home Work list. */
export const ariaFlow = {
  kind: "video",
  id: "aria-flow",
  light: clip("light"),
  dark: clip("dark"),
  label:
    "Aria’s Asset Dashboard, then the Asset Depreciations and Balances report. Its start date moves from 1 January to 1 April, and the period depreciation recalculates from ₹8,84,770 to ₹6,36,468.",
  caption:
    "From the Asset Management dashboard to the depreciation report, which recalculates when its start date moves to 1 April, the start of India’s financial year. Recorded from Aria’s production build. Demo data.",
  width: 1920,
  height: 1080,
} satisfies CaseFigure;

export const caseStudies: CaseStudy[] = [
  {
    slug: "aria",
    title: "Aria",
    searchTitle: "Aria: a B2B ERP built from scratch",
    linkPreview: "One engineer. An empty repo. 12 customer deployments.",
    summary:
      "The core of Pivotr’s modular B2B ERP: asset management, inventory and the platform beneath them. One engineer took it from an empty repo to 12 customer deployments.",
    role: "Co-founder and the only engineer, Pivotr",
    when: { label: "June 2025 – September 2026", from: "2025-06", to: "2026-09" },
    published: "2026-10-27",
    updated: "2026-12-29",
    stack: [
      "TypeScript",
      "NestJS",
      "tRPC",
      "Prisma",
      "PostgreSQL",
      "Next.js",
      "Tailwind CSS",
      "Docker",
      "Caddy",
    ],
    links: [{ href: gh("Aria"), label: "Code on GitHub" }],
    problem: {
      paragraphs: [
        "Pivotr’s customers were keeping track of their assets and stock in a mix of ways. Pivotr’s answer was Aria: a modular ERP in which assets, inventory, HR and customer relations are modules on one shared platform.",
        "I was the only engineer, so the product had to be designed, built, deployed and supported by one person.",
      ],
    },
    work: {
      points: [
        "Architected and built the Asset Management and Inventory Management modules: the data models, the business logic for the asset lifecycle and inventory operations, the REST and tRPC APIs, and the screens.",
        "Built the shared platform underneath: a Turborepo monorepo in which a type-only API contract keeps the NestJS backend and the Next.js frontend in step, plus authentication, CI/CD, and deployment with Docker Compose and Caddy.",
        "Made Aria easy to try: a Windows demo installer that starts the full stack with demo data, and updates itself, rolling back if an update fails.",
        "Set up an AI-assisted development workflow in which linting, type checking and static analysis gate every change before it is integrated.",
        "Built inventory proofs of concept around prospective customers’ real workflows.",
      ],
      figures: [
        ariaFlow,
        {
          kind: "image",
          src: ariaInventoryLight,
          darkSrc: ariaInventoryDark,
          alt: "Aria’s Inventory Dashboard: summary cards for total stock value (₹39.6 lakh), active items (38), low-stock alerts (22) and pending material requests (1), a chart of inbound and outbound stock over the last 30 days, and a bar chart of stock by warehouse.",
          caption:
            "The Inventory Management dashboard: stock value, reorder alerts and stock movements across warehouses. Demo data.",
        },
      ],
    },
    outcome: {
      paragraphs: [
        "The Asset Management module went through 12 customer deployments, which I handled from configuration and rollout to troubleshooting and support afterwards.",
        "Pivotr continues, and Aria is still in use by its customers.",
      ],
    },
  },
  {
    slug: "job-matcher",
    title: "Job Matcher",
    searchTitle: "Job Matcher: self-hosted AI job search",
    linkPreview: "It reads the job boards so I don’t have to.",
    summary:
      "A self-hosted tool that watches the job boards I follow and scores every new listing against my resume with an LLM. I use it in my own job hunt.",
    role: "Sole developer",
    when: { label: "October 2026", from: "2026-10" },
    published: "2026-10-27",
    updated: "2026-12-29",
    stack: [
      "TypeScript",
      "Bun",
      "NestJS",
      "Next.js",
      "Effect",
      "PostgreSQL",
      "Prisma",
      "BullMQ",
      "Docker",
      "Playwright",
    ],
    links: [
      { href: gh("AI-Job-Resume-Matcher"), label: "Code on GitHub" },
      { href: "https://karthik-beta.github.io/AI-Job-Resume-Matcher/", label: "Project website" },
    ],
    problem: {
      paragraphs: [
        "Job hunting meant checking many careers pages and job boards by hand, then reading every listing to judge whether it fitted. That didn’t scale.",
      ],
    },
    work: {
      paragraphs: [
        "Job Matcher re-checks the boards and careers pages I follow on a schedule, drops listings outside my locations, experience level and title keywords before spending anything on AI, then has an LLM score each remaining job against my resume and explain the fit.",
      ],
      points: [
        "Typed failures. The matching pipeline is written with Effect, so every failure is a typed error and each one is handled on purpose: a rejected API key stops the run, a blocked job page fails only that job, and a Discord outage is only logged.",
        "Safe, idempotent runs. The API only queues a run and a BullMQ worker does the slow work. The run id doubles as the queue job id, so a double click can’t start a run twice, and a per-user Postgres advisory lock stops runs overlapping.",
        "Budget-aware by design. Each run reads the scraping plan’s remaining credits and keeps a reserve, scrapes on a self-hosted instance first and falls back to the cloud only for pages that block it, and only uses an LLM endpoint under a per-token price cap.",
        "Resumable. Scraped pages are cached in Postgres and evaluations are keyed by a hash of the resume, sources, model and requirements, so a rerun picks up where the last one stopped.",
        "Tested like a product: 50+ test files with a 90% per-file line-coverage gate, Playwright end-to-end tests against fake providers, and CI that boots the full stack and runs the installer before anything merges. It installs with one command on Windows, macOS and Linux.",
      ],
      figures: [
        {
          kind: "image",
          src: jmAnalyze,
          alt: "Job Matcher's Analyze page: a completed run that found three listings, checked two, and marked both as matches, each with a one-line reason.",
          caption:
            "A completed run: listings found, checked and matched, with the reason for each. Demo data.",
        },
        {
          kind: "image",
          src: jmMatches,
          alt: "Job Matcher's Matches page listing two pending matches, each with a Mark applied button.",
          caption: "Matches wait here until I mark them as applied. Demo data.",
        },
      ],
    },
    outcome: {
      paragraphs: [
        "I use it regularly in my own job hunt. It saves me screening every listing by hand, and it has surfaced roles I went on to apply for.",
      ],
    },
  },
  {
    slug: "workclock",
    title: "workclock",
    searchTitle: "workclock: fast business-time library",
    linkPreview: "9.9 minutes of work, done in 2.14 seconds.",
    summary:
      "Working hours, SLAs, shifts, holidays and time zones, computed correctly. One Rust core, 280× faster than the Python library it replaces across a million pairs.",
    role: "Author and maintainer",
    when: { label: "October 2026", from: "2026-10" },
    published: "2026-10-27",
    updated: "2026-12-29",
    stack: ["Rust", "jiff", "Python (PyO3)", "WebAssembly", "TypeScript"],
    links: [
      { href: "https://workclock.karthik.nz/docs/", label: "Read the docs" },
      { href: "https://workclock.karthik.nz/playground/", label: "Try the playground" },
      { href: gh("workclock"), label: "Code on GitHub" },
    ],
    problem: {
      paragraphs: [
        "Business-time arithmetic sounds simple: when is a ticket with an 8-hour SLA due, or how many contracted hours fell inside a shift? It gets hard with overnight shifts, holidays and time zones. At Getin Solutions I worked on exactly this kind of problem, with shifts that run past midnight.",
        "The usual Python library for it, businesstimedelta, has had no release since 2019, and its bugs are still open: overnight shifts count as zero hours, queries past the last holiday crash, and holidays in a different time zone can loop forever.",
      ],
      figures: [
        {
          kind: "image",
          src: overnightLight,
          darkSrc: overnightDark,
          unoptimized: true,
          alt: "A 22:00 to 06:00 shift measured from Monday 22:00 to Tuesday 06:00: businesstimedelta 1.0.1 counts 0 hours, workclock counts 8.",
          caption: "The same overnight shift, measured by both libraries.",
        },
      ],
    },
    work: {
      points: [
        "Wrote the core in Rust on top of jiff, and exposed it to Python through PyO3 and to JavaScript through WebAssembly, so all three languages share one implementation.",
        "Ported businesstimedelta’s API and test suite as a compatibility layer: most existing code runs unchanged with one import change, and a migration guide lists where workclock intentionally differs.",
        "Specified every rule with examples in a design document, and checked each binding against a brute-force reference implementation with property-based tests.",
        "Handled the details that bite in production: daylight-saving time resolved the way RFC 5545 and JavaScript Temporal do, bounded searches, signed differences, and time zone data bundled with the Python and npm packages.",
        "Published it on crates.io, PyPI and npm, with a docs site and an in-browser playground.",
      ],
      figures: [
        {
          kind: "image",
          src: weekLight,
          darkSrc: weekDark,
          unoptimized: true,
          alt: "Week strip in London time: a ticket opened at 16:30 on Thursday 24 December 2026 with an 8-hour SLA. With the holidays on 25 and 28 December and the weekend closed, it is due at 09:30 on Wednesday 30 December.",
          caption: "An 8-hour SLA counted across a weekend and two holidays.",
        },
      ],
    },
    outcome: {
      paragraphs: [
        "workclock fixes the overnight-shift, holiday and time zone bugs, and it is much faster: in benchmarks run in CI, 620× faster than businesstimedelta for a year-long span with bank holidays, and 280× faster across a million pairs.",
        "It’s pre-1.0, so the API may still change in a minor release.",
      ],
    },
  },
  // Source: the Blinkql wiki (Home, Vision, Architecture, Performance and the P-01 to P-13
  // write-ups). Framed for business data in general, not the wiki's factory examples.
  {
    slug: "blinkql",
    title: "Blinkql",
    searchTitle: "Blinkql: SQL on files in your browser",
    linkPreview: "A million rows. The first ones in 135 ms.",
    summary:
      "A SQL workbench in a browser tab, for CSV, Parquet and JSON files too big or too private to upload. A million-row file shows its first rows in 135 ms.",
    role: "Creator and maintainer",
    when: { label: "October 2026 – now", from: "2026-10" },
    published: "2026-10-27",
    updated: "2026-12-29",
    stack: [
      "TypeScript",
      "React",
      "DuckDB-WASM",
      "Apache Arrow",
      "Web Workers",
      "TanStack Virtual",
      "ECharts",
      "OPFS",
    ],
    links: [
      { href: "https://blinkql.karthik.nz", label: "Try Blinkql" },
      { href: "https://github.com/Karthik-beta/Blinkql/wiki", label: "Read the wiki" },
      { href: gh("Blinkql"), label: "Code on GitHub" },
    ],
    problem: {
      paragraphs: [
        "A lot of business data lives in exports: CSV files from ERP and HR systems, application logs. When the built-in reports don’t answer a question, people reach for a spreadsheet, which stops at 1,048,576 rows; a cloud BI tool, which means uploading data that often isn’t allowed to leave the company; or a Python notebook, which many of the people closest to the data can’t use.",
        "Blinkql is a web page instead. Files are read by the browser and never uploaded, because there is no backend. The engine, DuckDB compiled to WebAssembly, is fast. The hard part is keeping the interface responsive while it loads, moves and draws millions of rows.",
      ],
    },
    work: {
      points: [
        "Kept the main thread for the interface: the engine runs in a Web Worker, results arrive as Apache Arrow batches, and they live in a store outside React, so large results never pass through React state.",
        "Built the benchmark harness before optimising: deterministic datasets from 100,000 to 10 million rows, fixed scenarios, three warm-up and ten measured runs, medians and p95, and raw results committed with the commit they came from. CI runs a benchmark smoke test on every pull request and fails if a budget regresses.",
        "Ran 13 experiments, each with a hypothesis and a published before-and-after write-up: reading cells straight from Arrow instead of building row objects, virtualising the grid, streaming the first rows, cancelling superseded queries, caching the engine, and loading the editor and charts on demand.",
        "Rejected two ideas the numbers didn’t support: a multithreaded engine, faster on some aggregations but blocked by extension, file-access and crash issues; and a canvas-rendered grid, which didn’t fix the drag scrolling it was meant to fix and cost memory and accessibility.",
        "Shipped the workbench around the engine: schema-aware SQL autocomplete, one-click data profiling, charts with downsampling done in SQL, remote Parquet over HTTP range requests, files kept in the browser’s private storage between visits, exports, and offline support.",
      ],
      figures: [
        {
          kind: "image",
          src: blinkqlLight,
          darkSrc: blinkqlDark,
          alt: "The Blinkql workbench: an imported file, orders_2026 (CSV, 6 columns, 37.2 MB), a SQL query that totals orders and revenue by region and category, and its result of 30 rows in under a second, led by North and Electronics.",
          caption:
            "A GROUP BY over a million-row CSV of online-shop orders, run entirely in the browser. Sample data.",
        },
      ],
    },
    outcome: {
      paragraphs: [
        "On the reference laptop (an Intel Core i5-8250U), showing a 10,000-row result went from about 2.5 s for 8 columns, and 13 s for 50, to under 100 ms. A million-row file shows its first rows about 90% sooner. A query run while another is still going shows its rows about 98% sooner. The initial JavaScript is 40% smaller, at 185 KB gzipped, and a return visit downloads about 3 KB instead of 34 MB.",
        "It’s early: the core workbench is in place, and shareable query links are next on the roadmap.",
      ],
    },
  },
  // Source: the fiscalclock README ("Why it exists", "Why you can check the results", "Supply
  // chain") and the approved fiscalclock facts in the Job Hunt facts bank.
  {
    slug: "fiscalclock",
    title: "fiscalclock",
    searchTitle: "fiscalclock: fiscal calendar engine",
    linkPreview: "Not every year ends in December.",
    summary:
      "An open-source fiscal calendar engine: describe a fiscal calendar as JSON, and get the fiscal year, quarter, period and week of any date, with the same answers in Rust, Python and JavaScript.",
    role: "Author and maintainer",
    when: { label: "October 2026", from: "2026-10" },
    published: "2026-12-07",
    updated: "2026-12-29",
    stack: ["Rust", "Python (PyO3)", "WebAssembly", "TypeScript"],
    links: [
      { href: "https://fiscalclock.karthik.nz/", label: "Read the docs" },
      { href: "https://fiscalclock.karthik.nz/calendars/retail-4-5-4/", label: "4-5-4 calendar dates" },
      { href: gh("fiscalclock"), label: "Code on GitHub" },
    ],
    problem: {
      paragraphs: [
        "Fiscal calendars vary more than they look. A year can end on a fixed date or on a 52/53-week rule such as “the Saturday nearest 31 January”. It can be split into calendar months, 4-4-5 week patterns or thirteen 4-week periods, and named “FY2026”, “fiscal 2025” or “FY 2025-26”.",
        "Java, Perl, Power BI, SAP and Elixir tools each handle parts of this, but a survey of them on 31 October 2026 found no open engine, driven by a data definition, that Rust, Python and JavaScript could share.",
      ],
    },
    work: {
      points: [
        "Wrote the core in Rust and exposed it to Python through PyO3 and to JavaScript through WebAssembly, published on crates.io, PyPI and npm. It computes the fiscal year, quarter, period and week of any date from a JSON definition, covering 4-4-5 week patterns, 52/53-week years and fixed-date years.",
        "Verified it with 483 shared conformance vector files taken from cited sources (company annual reports and NRF’s published 53-week years) or from independent generators, never from the library’s own output.",
        "Compared a deliberately slow, day-by-day reference implementation with the core for every date from 1900 to 2200, across 960 generated definitions, and added property tests.",
        "Made CI require identical output from the Rust, Python and npm packages on Linux, macOS and Windows, every night and before each release.",
        "Built and published releases only from a release workflow, with build provenance attestations and trusted publishing: short-lived OIDC credentials and no stored registry tokens. The core forbids unsafe code and depends only on serde, serde_json and sha2.",
        "Wrote a documentation site, a versioned specification of the definition format, product design requirements and architecture decision records.",
      ],
    },
    outcome: {
      paragraphs: [
        "It can check the period dates in a dataset against the calendar and return the right dates for every row that’s wrong. There are packages for dbt and .NET, and fiscal columns for pandas.",
        "It also has a command-line tool, a library for C and C++, and an MCP server, so AI agents can look up fiscal dates instead of guessing them.",
        "It’s pre-1.0: the definition format and API are version 1 drafts and may change.",
      ],
    },
  },
];

export type Slug = "aria" | "job-matcher" | "workclock" | "blinkql" | "fiscalclock";

/** The case study a home Work row links to, if any. */
export const caseStudyAt = (href: string | undefined) =>
  caseStudies.find((study) => `/work/${study.slug}` === href);

export function getCaseStudy(slug: Slug): CaseStudy {
  const study = caseStudies.find((item) => item.slug === slug);
  if (!study) throw new Error(`Unknown case study: ${slug}`);
  return study;
}
