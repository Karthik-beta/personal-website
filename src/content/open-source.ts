// The open-source page's fixed facts (docs/design/13-open-source.md). Versions, release dates,
// pull requests and active days come live from GitHub (src/lib/open-source).

/** One of Karthik's own projects: a library or an app. */
export type OwnProject = {
  name: string;
  summary: string;
  /** Karthik's words for how ready it is. Change only when Karthik says so. */
  status?: string;
  /** What stands in for the version until the first release. */
  unreleased?: string;
  languages: string[];
  /** A library's package names on each registry. */
  packages?: { npm: string; pypi: string; crates: string };
  /** The project's own website; its icon is shown beside the name once the site is live. */
  site?: string;
  /** Shown before the link to the source. */
  links: { label: string; href: string; track?: string }[];
  repo: string;
};

export const openSource = {
  title: (merged: number) =>
    `${merged} ${merged === 1 ? "light" : "lights"} I switched on in other people’s software`,
  lead: "Each full light is a change that a project’s own team read and accepted. The hollow ones are waiting for an answer. Pick one. This page updates from GitHub every hour.",
  /** The page's meta description, and its summary in llms.txt. */
  description:
    "Open source by Karthik Parameshwara: the Rust libraries workclock and fiscalclock, and merged pull requests to Zed, T3 Code, Haystack and more. Live from GitHub.",
  github: "Karthik-beta",
  /** Where the activity timesheet starts; it grows from here, week by week (Karthik, 2026-11-01). */
  since: "2026-10-01",
  /** Pull requests to these owners aren't contributions to other projects. */
  hiddenOwners: ["Karthik-beta", "Pivotr"],
  /**
   * Repositories Karthik chose not to list (owner/name). Listings and directories where a pull
   * request only adds Karthik's own projects are promotion, not contributions (Karthik,
   * 2026-12-16).
   */
  hiddenRepos: [
    "g8r-b8/frontierLab",
    "YashMahajan2264/slaclock",
    "up-for-grabs/up-for-grabs.net",
    "thedaviddias/llms-txt-hub",
    "conda-forge/staged-recipes",
  ],
  /** Repositories whose name matches one of these are hidden too: "awesome" lists. */
  hiddenRepoPatterns: [/awesome/i],
  /** Single pull requests or reports that promote Karthik's own projects in a repo that stays listed. */
  hiddenItems: [
    "https://github.com/PyO3/pyo3/pull/6665",
    "https://github.com/seppemans/businesstimedelta/issues/13",
  ],
  /** How a repository is named in running text, where its slug would read oddly. */
  projectNames: {
    "Arize-ai/phoenix": "Phoenix",
    "BurntSushi/jiff": "Jiff",
    "SigNoz/signoz": "SigNoz",
    "deepset-ai/haystack": "Haystack",
    "juspay/superposition": "Superposition",
    "libracoder/kiri": "Kiri",
    "maximhq/bifrost": "Bifrost",
    "pingdotgg/t3code": "T3 Code",
    "zed-industries/zed": "Zed",
  } as Record<string, string>,
  libraries: [
    {
      name: "workclock",
      summary:
        "Business-time arithmetic: working hours, SLAs, shifts, holidays and time zones. A Rust core with Python and JavaScript bindings.",
      status: "not yet stable",
      languages: ["Rust", "Python", "JavaScript"],
      packages: { npm: "workclock", pypi: "workclock", crates: "workclock" },
      site: "https://workclock.karthik.nz",
      links: [{ label: "Docs", href: "https://workclock.karthik.nz/docs/", track: "package_docs" }],
      repo: "https://github.com/Karthik-beta/workclock",
    },
    {
      name: "fiscalclock",
      summary:
        "Fiscal calendars (4-4-5, 52/53-week and fixed-date) computed from one JSON definition. A Rust core with Python and JavaScript bindings.",
      status: "in development",
      languages: ["Rust", "Python", "JavaScript"],
      packages: { npm: "fiscalclock", pypi: "fiscalclock", crates: "fiscalclock" },
      site: "https://fiscalclock.karthik.nz",
      links: [
        {
          label: "Docs",
          href: "https://github.com/Karthik-beta/fiscalclock/wiki",
          track: "package_docs",
        },
      ],
      repo: "https://github.com/Karthik-beta/fiscalclock",
    },
  ] as OwnProject[],
  apps: [
    {
      name: "Blinkql",
      summary:
        "Open a CSV, Excel, Parquet or JSON file in your browser and ask it questions in SQL, even with a million rows. Your files never leave your computer.",
      languages: ["TypeScript"],
      site: "https://blinkql.karthik.nz",
      links: [
        { label: "Open Blinkql", href: "https://blinkql.karthik.nz/app/" },
        { label: "Case study", href: "/work/blinkql" },
      ],
      repo: "https://github.com/Karthik-beta/Blinkql",
    },
    {
      name: "Bellrope",
      summary:
        "A pager for when software breaks: it messages people one after another until someone answers. Its core is mathematically proven never to lose a saved alert.",
      unreleased: "not released yet, running in a test deployment",
      languages: ["Rust"],
      links: [
        {
          label: "What is proven",
          href: "https://github.com/Karthik-beta/bellrope/blob/main/PROOFS.md",
        },
      ],
      repo: "https://github.com/Karthik-beta/bellrope",
    },
  ] as OwnProject[],
};
