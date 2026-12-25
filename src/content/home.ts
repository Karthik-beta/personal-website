// The home page's words (ADR 0038). Facts only from the approved story, the case studies, the
// published notes and the projects' own READMEs. The components in src/components/home render
// them, and /index.md is built from them.
import type { Slug } from "@/content/case-studies";

/** [ISO date, label] for a <time> element. */
export type When = [string, string];

/** Someone else's published words about Karthik, quoted exactly, with who said it and where. */
export type Quotation = { text: string; name: string; role: string; href: string };

/** One thing added, kept or left out of a product, and why. */
export type Choice = { title: string; text?: string; quotation?: Quotation };

export type Product = {
  slug: Slug;
  name: string;
  summary: string;
  choices: Choice[];
  links: { href: string; label: string }[];
};

export type Job = { from: When; to: When; title: string; text: string };

export const home = {
  hero: {
    headline: "I’m a full-stack software engineer who builds products end to end.",
    intro:
      "I’m Karthik. I have 3+ years of experience and a backend focus, and I think hard about what to leave out. I work in TypeScript, NestJS, Next.js and PostgreSQL, and I’m available now for a product company in Bengaluru, or remote in India.",
    actions: { email: "Email me", resume: "View resume", github: "GitHub", linkedin: "LinkedIn" },
  },

  /** The same facts as the intro, as labelled pairs for the MCP server's get_profile. */
  facts: [
    { label: "Role", value: "Full-stack software engineer with a backend focus" },
    { label: "Experience", value: "3+ years" },
    { label: "Availability", value: "Available now" },
    { label: "Location", value: "Bengaluru, or remote in India" },
    { label: "Stack", value: "TypeScript, NestJS, Next.js and PostgreSQL" },
  ],

  products: {
    title: "Products",
    items: [
      {
        slug: "aria",
        name: "Aria",
        summary:
          "Business software for assets and stock, from Pivotr, the company I co-founded. I built both modules and the platform under them.",
        choices: [
          {
            title: "Added a demo anyone can install",
            text: "One Windows installer starts the whole product with demo data. If an update fails, it goes back to the version that worked.",
          },
          {
            title: "Shared one platform between modules",
            text: "Assets and inventory run on the same sign-in, deployment and API contract, so the two halves of the code stay in step.",
          },
          {
            title: "Built demos from what customers said",
            // One sentence of Prashanth's LinkedIn recommendation (ADR 0026), word for word.
            quotation: {
              text: "We went into customer meetings together, and more than once what we heard there turned into a working demo for that prospect.",
              name: "Prashanth Matsya",
              role: "Director of sales, Pivotr",
              href: "https://www.linkedin.com/in/karthik-paramesh/details/recommendations/",
            },
          },
        ],
        links: [{ href: "/work/aria", label: "Read the Aria case study" }],
      },
      {
        slug: "blinkql",
        name: "Blinkql",
        summary:
          "A SQL tool for files that shouldn’t leave your computer. Open one in a browser tab and query it there.",
        choices: [
          {
            title: "Left out a server",
            text: "Your file has nowhere to be uploaded to. The price is a first visit that downloads 34.6 MB and takes about two seconds to start.",
          },
          {
            title: "Left out a faster engine",
            text: "It cut some queries to half the time, but Parquet and JSON files stopped working in it, and some queries crashed.",
          },
          {
            title: "Left out a redrawn grid",
            text: "It was meant to fix drag scrolling on wide tables. It didn’t, and it would have cost accessibility and 600 lines of code.",
          },
        ],
        links: [
          { href: "https://blinkql.karthik.nz", label: "Try Blinkql" },
          { href: "/work/blinkql", label: "Read the Blinkql case study" },
          { href: "/notes/sql-workbench-in-the-browser", label: "Read what I measured" },
        ],
      },
      {
        slug: "workclock",
        name: "workclock",
        summary:
          "A library that counts working hours, including night shifts and holidays, for Rust, Python and JavaScript.",
        choices: [
          {
            title: "Kept the old library’s API",
            text: "Nobody migrates to fix a bug they haven’t hit yet. Most code switches by changing one import.",
          },
          {
            title: "Left out a native Node add-on",
            text: "One WebAssembly package runs in Node, browsers, Deno and Bun. Each call costs more, and there’s nothing to build per platform.",
          },
          {
            title: "Said when speed isn’t the reason",
            text: "For a few calls per request, a hand-written loop keeps up. The reason to switch is correct answers, and my notes say so.",
          },
        ],
        links: [
          { href: "/work/workclock", label: "Read the workclock case study" },
          { href: "/notes/rebuilding-businesstimedelta", label: "Read why I rebuilt it" },
        ],
      },
      {
        slug: "job-matcher",
        name: "Job Matcher",
        summary:
          "It watches the job boards I follow and scores each listing against my resume. I use it in my own job hunt.",
        choices: [
          {
            title: "Filtered before using AI",
            text: "Location, experience and job title are checked first, so money goes only on jobs that could fit.",
          },
          {
            title: "Gave every match a reason",
            text: "Each score comes with an explanation of how the job fits.",
          },
          {
            title: "Made a double click harmless",
            text: "Pressing the button twice can’t start the same run twice.",
          },
        ],
        links: [{ href: "/work/job-matcher", label: "Read the Job Matcher case study" }],
      },
    ] satisfies Product[],
    /** The workclock tile on the wall: the shift in the overnight-shift picture, both ways. */
    shift: [
      { hours: "8 h", label: "A night shift, by workclock" },
      { hours: "0 h", label: "The same shift, by the old library" },
    ],
    playFilm: "Play the recording",
  },

  invitation: {
    title: "Would you have made the same decisions?",
    link: "Answer four questions, then see what I did",
  },

  experience: {
    title: "Experience",
    jobs: [
      {
        from: ["2025-06", "June 2025"],
        to: ["2026-09", "September 2026"],
        title: "Co-founder and software engineer, Pivotr",
        text: "Built Aria’s asset and inventory modules and its shared platform. Customers still use Aria.",
      },
      {
        from: ["2023-06", "June 2023"],
        to: ["2025-05", "May 2025"],
        title: "Software developer, Getin Solutions",
        text: "Built an HR product and an operations product, including the algorithm that works out which shift someone is on.",
      },
      {
        from: ["2017", "2017"],
        to: ["2023", "2023"],
        title: "Marketing and sales",
        text: "Talking to customers got me interested in the problems behind what they were asking for.",
      },
    ] satisfies Job[],
  },

  notes: { title: "Notes and open source" },

  openSource: {
    title: "Open source",
    /** Filled from the live data (src/lib/open-source/words.ts). */
    sentence: (libraries: string, projects: string | null) =>
      `I maintain ${libraries}, published on npm, PyPI and crates.io` +
      `${projects ? `, and send fixes to projects such as ${projects}` : ""}.`,
    link: "See every pull request",
  },

  contact: {
    title: "Building a product? I’d like to hear about it.",
    lead: "I’m available now, in Bengaluru or remote in India.",
    photoAlt: "Karthik Parameshwara",
  },
};
