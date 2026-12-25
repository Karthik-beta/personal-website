// The /decisions page (ADR 0039): four real product decisions as questions. Facts only from the
// case studies, the published notes and the projects' own READMEs.
export type DecisionFigure = "blinkql" | "race" | "import" | "job-matcher";

export type Decision = {
  id: string;
  /** Which colours it uses (globals.css, data-product). */
  product: "blinkql" | "blinkql-deep" | "workclock" | "job-matcher";
  about: string;
  question: string;
  options: [string, string];
  /** Which option Karthik chose. */
  answer: 0 | 1;
  /** Completes "I …" and "Same here. I …". */
  did: string;
  why: string;
  links: { href: string; label: string }[];
  figure: DecisionFigure;
};

export const decisionsPage = {
  title: "Four product decisions I had to make. What would you do?",
  lead: "I’m Karthik, a full-stack software engineer. Pick an answer and I’ll show you mine, with the reason.",
  showAll: "Show all four answers",
  description:
    "Four real product decisions from Blinkql, workclock and Job Matcher. Pick an answer, then see what Karthik Parameshwara did and why.",
  /** Bump when the questions or answers change: the sitemap and structured data use it. */
  published: "2026-12-25",
  updated: "2026-12-25",
  yourPick: ", you said",
  items: [
    {
      id: "faster-engine",
      product: "blinkql",
      about: "Blinkql, a SQL tool that runs in the browser",
      question: "A faster engine cuts some queries to half the time. Do you ship it?",
      options: ["Ship it", "Leave it out"],
      answer: 1,
      did: "left it out",
      why: "It had three blockers. In that build, Parquet and JSON files stopped working, the extra threads couldn’t see files opened from your computer, and some queries crashed the browser’s engine. I’ll check again when the engine is next upgraded.",
      links: [{ href: "/notes/sql-workbench-in-the-browser", label: "Read what I measured" }],
      figure: "blinkql",
    },
    {
      id: "rows-in-view",
      product: "blinkql-deep",
      about: "Blinkql again",
      question:
        "A big result takes 13 seconds to appear. Draw every row, or only the ones in view?",
      options: ["Draw every row", "Only the rows in view"],
      answer: 1,
      did: "drew only the rows in view",
      why: "10,000 rows don’t fit on a screen. Blinkql draws the ones you can see, and the rest as you scroll to them.",
      links: [{ href: "https://blinkql.karthik.nz", label: "Try Blinkql" }],
      figure: "race",
    },
    {
      id: "keep-the-api",
      product: "workclock",
      about: "workclock, a working-hours library",
      question: "You’re replacing an old library that has bugs. Start clean, or keep its API?",
      options: ["Start clean", "Keep the old API"],
      answer: 1,
      did: "kept the old API",
      why: "Nobody migrates to fix a bug they haven’t hit yet. So most code can switch by changing one line. Behaviour people could rely on stays, and anything that crashes, hangs or contradicts the old docs gets fixed. A new API sits beside it.",
      links: [{ href: "/notes/rebuilding-businesstimedelta", label: "Read why I rebuilt it" }],
      figure: "import",
    },
    {
      id: "filter-first",
      product: "job-matcher",
      about: "Job Matcher, which scores job listings against a resume",
      question: "AI can score every job listing. Do you let it?",
      options: ["Score them all", "Filter first"],
      answer: 1,
      did: "filtered first",
      why: "A listing in the wrong city doesn’t need AI to rule it out. Location, experience and job title are checked first, so money is spent only on jobs that could fit. Each score comes with its reason.",
      links: [{ href: "/work/job-matcher", label: "Read the case study" }],
      figure: "job-matcher",
    },
  ] satisfies Decision[],
  importLines: {
    old: "import businesstimedelta",
    new: "import workclock.compat as businesstimedelta",
  },
  end: {
    title: "Those are my four. See the products they shaped.",
    lead: "I’m available now for a product company in Bengaluru, or remote in India.",
    products: "See the products",
    email: "Email me",
    resume: "View resume",
  },
};

/** The closing line once all four are answered: how often the visitor made the same call. */
export function score(same: number) {
  if (same === 4) return "You made the same call all four times. We should talk.";
  if (same === 0) return "You disagreed every time. That would make a good conversation.";
  const times = ["once", "twice", "three times"][same - 1];
  return `You made the same call ${times}. The rest would make a good conversation.`;
}
