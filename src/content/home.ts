// The words on the home and About pages (ADR 0038). Facts only from the approved story, the founder
// resume and the projects' own READMEs. src/components/home renders them, and /index.md and
// /about.md are built from them.

/** [ISO date, label] for a <time> element. */
export type When = [string, string];

/** Someone else's published words about Karthik, quoted exactly, with who said it and where. */
export type Recommendation = { paragraphs: string[]; name: string; role: string; href: string };

export type ChapterBlock = string | { quote: string } | { recommendation: Recommendation };

export type Chapter = {
  title: string;
  role?: string;
  from: When;
  /** No end: ongoing, shown as "now". */
  to?: When;
  blocks: ChapterBlock[];
};

export type Project = {
  title: string;
  /** Case-study page, if the project has one. */
  href?: string;
  years: string;
  summary: string;
  stack: string[];
  links: { href: string; label: string }[];
};

const gh = (repo: string) => `https://github.com/Karthik-beta/${repo}`;

export const home = {
  /** The home page's link-preview image: the sentence, then the smaller line under it. */
  linkPreview: ["I haven’t built for 8 billion people yet.", "That’s the job I want."],

  hero: {
    /** Two lines, broken where a reader would pause. */
    headline: ["It’s always daytime for someone.", "I want to build for all of them."],
    lead: "I’m an AI-native full-stack engineer. I was the only engineer at two companies, and took their software to 30+ customer deployments.",
    action: "Email me",
    availability: "Available now, in Bengaluru or remote in India",
    /** Under the headline while the Earth is a single light, before the count begins. */
    firstLight: "It starts with one person.",
    /** Under the whole Earth, where the loop opens: the count's last value (globe.ts). */
    everyone: "8 billion people",
    picture:
      "One point of light grows into the lights of the whole Earth, then the Earth becomes one point of light again.",
  },

  showcase: {
    title: "I build one thing. Then a bigger one.",
    picture:
      "Small tiles build a picture of each project. Each finished picture becomes one tile of the next.",
    /** In the order of the pictures in src/lib/motion/tiles.ts. */
    projects: [
      {
        name: "Aria",
        text: "A business system I built from an empty repo. Customers still use it.",
        link: { href: "/work/aria", label: "See how I built it" },
      },
      {
        name: "workclock",
        text: "Counts working hours in any time zone. Free for any developer to use.",
        link: { href: "/work/workclock", label: "See how I built it" },
      },
      {
        name: "Blinkql",
        text: "Opens a data file in your browser and answers questions about it.",
        link: { href: "/work/blinkql", label: "See how I built it" },
      },
      {
        name: "Bellrope",
        text: "A pager that keeps messaging people until someone answers. Not released yet.",
        link: { href: gh("bellrope"), label: "See the code" },
      },
      {
        name: "Next",
        text: "I haven’t built for 8 billion people yet. That’s the job I want.",
        link: { href: "/#contact", label: "Get in touch" },
      },
    ],
  },

  proof: {
    title: ["Building it is half the job.", "Keeping it alive is the other half."],
    pager: {
      title: "It will break while you sleep",
      text: "So I’m building Bellrope, a free pager for any team in the world. It isn’t released yet.",
    },
    database: {
      title: "Someone will delete the database",
      text: "A client’s IT team once did, by accident. This is a simulation of that day.",
    },
    hours: {
      title: "Your customers are in other time zones",
      text: "That makes simple questions hard. Try this one.",
    },
    race: {
      title: "The faster option isn’t always better",
      text: "I had to choose one of these. This is the real gap in speed.",
    },
  },

  openSource: {
    /** All filled from the live data (src/lib/open-source/words.ts). */
    title: (merged: number) => `${merged} of my changes are in software other people built`,
    sentence: (projects: string, waiting: number) =>
      `Teams behind projects like ${projects} read my code and said yes.` +
      `${waiting ? ` ${waiting} more ${waiting === 1 ? "is" : "are"} waiting for an answer.` : ""}`,
    /** Left out in a week with none. */
    pace: (recent: number) => `${recent} opened or merged in the last 7 days.`,
    /** Until the browser can say how long ago GitHub was checked. */
    live: "This updates from GitHub every hour.",
    link: "Pick a light, or see them all",
  },

  facts: [
    { label: "Role", value: "Full-stack software engineer, AI-native" },
    { label: "Experience", value: "3+ years" },
    { label: "Looking for", value: "A full-stack or backend role" },
    { label: "Availability", value: "Available now" },
    { label: "Location", value: "Bengaluru (Bangalore), or remote in India" },
    {
      label: "Stack",
      value:
        "TypeScript, Node.js, NestJS, React, Next.js, PostgreSQL, Docker. Also Python and Rust.",
      wide: true,
    },
  ],

  chapters: {
    title: "How I got here",
    items: [
      {
        title: "Customers first",
        role: "Marketing and sales",
        from: ["2017", "2017"],
        to: ["2023", "2023"],
        blocks: [
          "Before I wrote software for a living, I spent six years in marketing and sales: on the ground at events, generating leads, and as a marketing intern at Shell.",
          {
            quote:
              "Talking to customers got me interested in the problems behind what they were asking for. I wanted to understand how a solution worked and learn to build it myself.",
          },
          "I started teaching myself to program in 2021 and finished a degree in mechanical engineering at MVJ College of Engineering in 2022.",
        ],
      },
      {
        title: "Learning to ship",
        role: "Software developer, Getin Solutions",
        from: ["2023-06", "June 2023"],
        to: ["2025-05", "May 2025"],
        blocks: [
          "My first engineering role was building two enterprise products for manufacturing customers: an HR system and a production-operations system, with Angular, Django and PostgreSQL.",
          "The work went well beyond code. I took features from requirements to rollout across more than 20 customer deployments, including configuration, testing, troubleshooting and support after go-live.",
          "Some of the problems were properly hard. Real-time data from connected devices fed live dashboards, and I designed an algorithm that works out which shift an employee is on, across fixed, rotational and automatic shift patterns, including shifts that run past midnight.",
        ],
      },
      {
        title: "Building a company",
        role: "Co-founder and software engineer, Pivotr",
        from: ["2025-06", "June 2025"],
        to: ["2026-09", "September 2026"],
        blocks: [
          "In June 2025 I co-founded Pivotr. Our product, Aria, is a modular ERP for businesses. I architected and built two of its core modules, Asset Management and Inventory Management, with TypeScript, NestJS, tRPC, Prisma, PostgreSQL and Next.js.",
          "Owning a product meant owning everything around it. I took Asset Management through 12 customer deployments, built inventory proofs of concept around prospects’ real workflows, and set up an AI-assisted development workflow in which linting, type checks and static analysis gate every change. When the company needed outreach tooling, I built that too: three small tools, each solving the next problem we hit.",
          {
            // Two sentences of Prashanth's LinkedIn recommendation (ADR 0026), word for word.
            recommendation: {
              paragraphs: [
                "The asset management product I was selling was built by Karthik, and so were the outreach tools I used to sell it.",
                "We went into customer meetings together, and more than once what we heard there turned into a working demo for that prospect.",
              ],
              name: "Prashanth Matsya",
              role: "Director of sales, Pivotr",
              href: "https://www.linkedin.com/in/karthik-paramesh/details/recommendations/",
            },
          },
          "Pivotr continues, and Aria is still in use by its customers. After 15 months as a co-founder, I’m returning to what I enjoy most: building software alongside a strong engineering team.",
        ],
      },
      {
        title: "Building in the open",
        from: ["2026-09", "September 2026"],
        blocks: [
          "Since leaving Pivotr I’ve been building in public: workclock, a library for business-time calculations in Rust, Python and JavaScript; Job Matcher, a self-hosted tool that reads job boards and scores each listing against my resume; and Blinkql, an in-browser SQL workbench, still early, with its first outside contributors.",
          "Next, I want a full-stack role on a team building something ambitious, with real ownership from day one: from the data model to the customer’s support call.",
        ],
      },
    ] satisfies Chapter[],
  },

  work: {
    title: "Selected work",
    intro: "The first five have full case studies: the problem, what I did, and how it turned out.",
    /** In playing order. `film` is a key of src/content/films.ts. */
    films: [
      {
        name: "Aria",
        film: "aria",
        text: "A business system I built from an empty repo. Customers still use it.",
        link: { href: "/work/aria", label: "See how I built it" },
      },
      {
        name: "Job Matcher",
        film: "job-matcher",
        text: "Reads the job boards so I don’t have to. I use it in my own job hunt.",
        link: { href: "/work/job-matcher", label: "See how I built it" },
      },
      {
        name: "Blinkql",
        film: "blinkql",
        text: "Opens a data file in your browser and answers questions about it.",
        link: { href: "/work/blinkql", label: "See how I built it" },
      },
      {
        name: "workclock",
        film: "workclock",
        text: "Counts working hours in any time zone. Free for any developer to use.",
        link: { href: "/work/workclock", label: "See how I built it" },
      },
      {
        name: "fiscalclock",
        film: "fiscalclock",
        text: "Knows when any company’s year starts and ends. Free for any developer to use.",
        link: { href: "/work/fiscalclock", label: "See how I built it" },
      },
      {
        name: "Bellrope",
        film: "bellrope",
        text: "A pager that keeps messaging people until someone answers. Not released yet.",
        link: { href: gh("bellrope"), label: "See the code" },
      },
    ] as const,
    projects: [
      {
        title: "Aria (Pivotr)",
        href: "/work/aria",
        years: "2025 – 2026",
        summary:
          "The asset and inventory modules of a modular B2B ERP, built from data model to deployment. The Asset Management module went through 12 customer deployments.",
        stack: ["TypeScript", "NestJS", "tRPC", "Prisma", "PostgreSQL", "Next.js", "Docker"],
        links: [
          { href: "/work/aria", label: "Read the case study" },
          { href: gh("Aria"), label: "Code on GitHub" },
        ],
      },
      {
        title: "Job Matcher",
        href: "/work/job-matcher",
        years: "2026",
        summary:
          "A self-hosted tool that watches the job boards I follow, filters listings by location and experience, and scores each one against my resume with an LLM. Runs are queued, idempotent and budget-aware.",
        stack: [
          "TypeScript",
          "Bun",
          "NestJS",
          "Next.js",
          "Effect",
          "PostgreSQL",
          "BullMQ",
          "Docker",
        ],
        links: [
          { href: "/work/job-matcher", label: "Read the case study" },
          { href: gh("AI-Job-Resume-Matcher"), label: "Code on GitHub" },
        ],
      },
      {
        title: "workclock",
        href: "/work/workclock",
        years: "2026",
        summary:
          "Business-time arithmetic (working hours, SLAs, shifts, holidays and time zones) with a Rust core and bindings for Python and JavaScript. Published on crates.io, PyPI and npm.",
        stack: ["Rust", "Python (PyO3)", "WebAssembly", "TypeScript"],
        links: [
          { href: "/work/workclock", label: "Read the case study" },
          { href: "https://workclock.karthik.nz/docs/", label: "Read the docs" },
          { href: gh("workclock"), label: "Code on GitHub" },
        ],
      },
      {
        title: "fiscalclock",
        href: "/work/fiscalclock",
        years: "2026",
        summary:
          "A fiscal calendar engine: describe a fiscal calendar as JSON, and get the fiscal year, quarter, period and week of any date, with the same answers in Rust, Python and JavaScript.",
        stack: ["Rust", "Python (PyO3)", "WebAssembly", "TypeScript"],
        links: [
          { href: "/work/fiscalclock", label: "Read the case study" },
          { href: "https://fiscalclock.karthik.nz/", label: "Read the docs" },
          { href: gh("fiscalclock"), label: "Code on GitHub" },
        ],
      },
      {
        title: "Blinkql",
        href: "/work/blinkql",
        years: "2026",
        summary:
          "An in-browser SQL workbench: open a CSV, Parquet or JSON file and query it on your own machine, with no upload. Early, built in the open with a public roadmap and its first outside contributors.",
        stack: ["TypeScript", "React", "DuckDB-WASM", "Apache Arrow"],
        links: [
          { href: "/work/blinkql", label: "Read the case study" },
          { href: "https://blinkql.karthik.nz", label: "Try Blinkql" },
          { href: gh("Blinkql"), label: "Code on GitHub" },
        ],
      },
      {
        title: "Pivotr's outreach tools",
        years: "2026",
        summary:
          "Three small internal tools built one after another as Pivotr's outreach needs grew: Pivotr-Mailer, then TermiSend, a terminal app for personalised email campaigns with audit logging, then MailSense, for importing and verifying lead lists.",
        stack: ["TypeScript", "Bun", "Ink", "AWS SES", "SvelteKit", "Hono", "SQLite"],
        links: [
          { href: gh("TermiSend"), label: "TermiSend on GitHub" },
          { href: gh("MailSense"), label: "MailSense on GitHub" },
        ],
      },
    ] satisfies Project[],
  },

  about: {
    title: "About",
    /** For <title>: what someone would search for. */
    searchTitle: "Full-stack engineer and ex-co-founder",
    /** The page's meta description, and its summary in llms.txt. */
    description:
      "Karthik Parameshwara, full-stack engineer in Bengaluru: a first online store in 2020, co-founding Pivotr, 30+ customer deployments, and what’s next.",
    photoAlt: "Karthik Parameshwara",
    hello: {
      title: "Hi, I’m Karthik.",
      lead: "I like taking an idea from nothing to something people use every day. I’m looking for the next one, with a team.",
      action: "Say hello",
    },
    /** Each picture is a real photo that turns into a poster; a press switches between them. */
    pictures: {
      hello: "Karthik in a black cap, smiling at the camera",
      morning: "Karthik in running clothes on a rock, with a lake and a valley behind",
      desk: "Karthik typing on a laptop at a small desk by a window, with the Pivotr name on the wall",
      sunrise: "Karthik in sunglasses, leaning on a wall and looking out over hills",
      morningCaption: "On a hill before 8 in the morning. Tap any picture for the real photo.",
      deskCaption: "My desk at Pivotr",
      showPhoto: "Show the real photo",
      showPoster: "Show the poster",
    },
    company: {
      title: "Then I started a company.",
      text: [
        "I co-founded Pivotr and built two parts of our product, Aria. I sat in customer meetings, wrote the code, put it live and supported it.",
        "I left in September 2026. Customers still use Aria.",
      ],
    },
    next: {
      title: "Now I’m looking at what’s next.",
      text: "I want to build with a strong engineering team again, and be there from the first idea to the customer’s support call.",
      action: "Email me",
      /** The last line, chosen by the time of day where the visitor is and in Bengaluru
       *  (src/lib/daylight.ts). `unknown` shows until the browser has told us the time. */
      daylight: {
        unknown: "It’s always daytime for someone. If that’s you, write to me.",
        bothDay: "Daytime for both of us, so say hello.",
        visitorDay: "The daylight is yours right now. Send me something to wake up to.",
        karthikDay: "The daylight is mine right now. Leave me a note before you switch off.",
        bothNight: "Night for both of us, but it’s always daytime for someone. Write to me anyway.",
      },
    },
    /** One story in three paragraphs, word for word as Karthik wrote it. */
    story: [
      "I started building in college, around 2020, because I wanted to earn some money: first Fiesta Styles, a fashion dropshipping store on Wix, then a movies and shows website on WordPress. That’s when I found I liked building software, and my marketing jobs had given me ideas I needed deeper technical knowledge to build.",
      "Now I talk to users before I write code, keep designs simple, make them hard to break, and stay with what I ship after launch.",
      "Outside work, I build side projects, still play football and go running regularly.",
    ],
    details: [
      {
        label: "Languages",
        value: "English and Kannada (native), Hindi (fluent), some Telugu and Spanish",
      },
      {
        label: "At college",
        value:
          "Helped build and drove go-karts with the Volhester Racing Club, and played football for my college",
      },
    ],
  },

  contact: {
    title: "The sun is up somewhere. Let’s build.",
    lead: "I love taking an idea from nothing to something people use every day. I want the next one to reach the whole world.",
    /** For anyone matching a job to a person, and for search engines. */
    role: "I’m looking for a full-stack or backend engineering role, in Bengaluru (Bangalore) or remote in India. TypeScript, Node.js, React, Next.js, PostgreSQL, Python and Rust.",
    actions: {
      email: "Email me",
      resume: "Resume",
      github: "GitHub",
      linkedin: "LinkedIn",
      x: "X",
    },
  },
};
