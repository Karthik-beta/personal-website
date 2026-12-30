import { site } from "@/lib/site";

/** The pages the X ads open (ADR 0051). Each says what its ad said, then proves it. */
export const hello = {
  bugs: {
    placement: "hello_bugs",
    title: "I planted 21 bugs in my own pager. One gets away.",
    image: "21 bugs, planted.\n20 caught.\nOne got away.",
    message: "Hi Karthik, I tapped the dark light.",
    intro:
      "Bellrope is the on-call pager I’m building: when software breaks, it messages people one after another until someone answers. A pager that fails quietly is worse than none. So every night a job plants 21 bugs in its code, one at a time, and checks that my tests notice.",
    board: {
      title: "How long each bug survived",
      text: "Each light is a bug, sorted by how many simulated runs it took to catch it. Press one to see it in the code.",
      change: "What the job changes",
      source:
        "Results of the run on 29 December 2026. Bellrope runs in a test deployment and isn’t released yet.",
      link: {
        label: "All 21 in the code",
        href: "https://github.com/Karthik-beta/bellrope/blob/main/tests/gates/planted.mjs",
      },
    },
    missed: {
      title: "The one that got away",
      text: [
        "Someone presses an old button and gets the wrong reply. Bellrope’s core still refuses the press, so no alert changes. The simulator can’t see that reply, so 10,000 runs go by and nothing looks wrong.",
        "It stays on the list, with that reason beside it. If the simulator ever does catch it, the job fails until I correct the list.",
      ],
    },
    how: {
      title: "Why I trust the 20 it caught",
      items: [
        {
          title: "Everything goes wrong at once",
          text: "Each run plays the whole pager for up to half an hour. A random seed decides what happens and what fails. Then the faults stop, and every open alert has to carry on in time.",
        },
        {
          title: "It believes people, not the pager",
          text: "The checks compare what senders and the people on call saw. They don’t ask the pager’s own records whether it did well.",
        },
        {
          title: "It tests itself first",
          text: "The job starts with no bug planted. If that fails, it stops there, because a broken simulator would seem to catch everything.",
        },
      ],
    },
  },
  speed: {
    placement: "hello_speed",
    title: "I made it twice as fast. Then I kept the slow one.",
    image: "Twice as fast.\nI kept the slow one.",
    message: "Hi Karthik, I’d like to talk about the slow one.",
    intro:
      "Blinkql, my SQL tool, runs DuckDB in the browser on one thread. I built an 8-thread version and measured both. One query took less than half the time. It still isn’t in the product.",
    chart: {
      title: "Every run I measured, all 120",
      kept: "One thread, kept",
      rejected: "8 threads, rejected",
      crashed: "Crashed",
      method:
        "Ten runs of each query on each engine, after three warm-ups, with the median at the right. The crash was in a warm-up. The two charts have different scales. Intel Core i5-8250U (4 cores), headless Chromium.",
      link: {
        label: "The method, the numbers and their limits",
        href: "https://github.com/Karthik-beta/Blinkql/wiki/P-08-Multithreaded-Engine",
      },
    },
    broke: {
      title: "It also broke things",
      items: [
        {
          title: "Parquet and JSON stopped loading",
          text: "The 8-thread engine shares one memory between its workers. The Parquet and JSON extensions for that DuckDB version were built for memory that isn’t shared, so they couldn’t link. Parquet is Blinkql’s main format.",
        },
        {
          title: "The extra threads couldn’t see files",
          text: "Local files are registered with the engine’s main worker, and only that worker can read them. A CSV of 100,000 rows worked. At a million rows, the first query failed.",
        },
        {
          title: "It crashed, but not every time",
          text: "Grouping into a million groups failed in 1 run of 13, and the page had to be reloaded. The same crash turned up in Chromium, Firefox and WebKit. On one thread, it never has.",
        },
      ],
    },
    next: {
      title: "What would change my mind",
      text: "In December I checked a development build with DuckDB 2.0.1. Parquet and JSON loaded, and the other two problems didn’t show up, though 8 clean runs don’t rule out a crash that comes and goes. When there’s a stable release, I’ll measure again with real files.",
      link: { label: "Blinkql case study", href: "/work/blinkql" },
    },
  },
  footnotes: {
    placement: "hello_footnotes",
    title: "My resume has footnotes.",
    image: "My resume\nhas footnotes.",
    message: "Hi Karthik, I read the footnotes. I’m hiring for:",
    intro:
      "Below is a piece of it, word for word. The notes link to the code, the packages and the live products, so you can check me before you write to me.",
    sheet: "Four lines, with their notes",
    more: {
      title: "What else you can check",
      items: [
        {
          title: "40 merged pull requests",
          text: "Across 9 projects, including Zed, Haystack and Hugging Face. Each one links to GitHub, where the project’s own team accepted it.",
          link: { label: "Check the list", href: "/open-source" },
        },
        {
          title: "A pager that keeps every alert",
          text: "The core of Bellrope is mathematically proven never to lose a saved alert. It isn’t released yet, but the proofs are public.",
          link: {
            label: "See what is proven",
            href: "https://github.com/Karthik-beta/bellrope/blob/main/PROOFS.md",
          },
        },
        {
          title: "And what you can’t",
          text: "My 20+ customer deployments at Getin Solutions were client work, so there’s no public code to show. The resume says so, right beside that line.",
          link: { label: "Find it on the resume", href: site.resume },
        },
      ],
    },
    whole: {
      title: "The whole resume",
      text: "Read it on the site with its notes, or take the PDF with you.",
    },
  },
} as const;

export type HelloKey = keyof typeof hello;

export const helloWords = {
  role: "Full-stack engineer in Bengaluru. Available now.",
  message: "Message me on X",
  resume: "See my resume",
  closing: "Hiring, or know who is? Write to me.",
};

/** X's own user number, which its message links need instead of the name. */
const xUserId = "2271237014";

export const messageLink = (text: string) =>
  `https://x.com/messages/compose?recipient_id=${xUserId}&text=${encodeURIComponent(text)}`;

/**
 * The planted bugs, in the order of tests/gates/planted.mjs in the Bellrope repo. `run` is the
 * simulated run that caught it, from the nightly job of 29 December 2026; the one without it was
 * missed. `pull` fixed the bug when it was a real one.
 */
export type PlantedBug = {
  text: string;
  run?: number;
  file: string;
  removed?: string;
  added?: string;
  pull?: number;
};

export const plantedBugs: PlantedBug[] = [
  {
    text: "The last message went out before checking that anything could be saved.",
    run: 18,
    file: "crates/cloudflare/src/pager.rs",
    removed: "host.wake_by(next_ms).await?;",
  },
  {
    text: "A refused message was tried again before checking that anything could be saved.",
    run: 20,
    file: "crates/cloudflare/src/pager.rs",
    removed: "host.wake_by(next_ms).await?;",
  },
  {
    text: "The next person’s message went out before checking that anything could be saved.",
    run: 21,
    file: "crates/cloudflare/src/pager.rs",
    removed: "host.wake_by(due_ms).await // storage",
    added: "let _ = due_ms; Ok(())",
  },
  {
    text: "Setting the same alarm twice saved nothing.",
    run: 2119,
    file: "crates/cloudflare/src/alert.rs",
    removed: "if self.changed.get() { alarm_at } else { first_alarm_at }",
    added: "if true { alarm_at } else { first_alarm_at }",
  },
  {
    text: "Updates counted in the order they arrived, not the order they happened.",
    run: 589,
    file: "crates/cloudflare/src/saved.rs",
    removed: "if version < self.version {",
    added: "if false && version < self.version {",
    pull: 96,
  },
  {
    text: "The next person got a message although somebody had just answered.",
    run: 16,
    file: "crates/cloudflare/src/alert.rs",
    removed: "alert.status == Status::Open && alert.place == place) {",
    added: "alert.status == Status::Open && alert.place == place) && false {",
  },
  {
    text: "The last message went out although the alert had just started again.",
    run: 135,
    file: "crates/cloudflare/src/alert.rs",
    removed: "if self.last_message_until().await?.is_none() {",
    added: "if self.last_message_until().await?.is_none() && false {",
    pull: 103,
  },
  {
    text: "An old message took the words of a newer round.",
    run: 2,
    file: "crates/cloudflare/src/alert.rs",
    removed: "let text = if now == Some(round) {",
    added: "let text = if now == Some(round) || true {",
  },
  {
    text: "Two runs sent messages at the same time.",
    run: 8,
    file: "crates/cloudflare/src/alert.rs",
    removed: "if busy(self.alive_ms.get(), now_ms) {",
    added: "if false && busy(self.alive_ms.get(), now_ms) {",
  },
  {
    text: "A late timer counted before the message was sent, so a person was skipped.",
    run: 8,
    file: "crates/cloudflare/src/pager.rs",
    removed: "left = send(host, left).await?; // others",
    added:
      "if left < MOST_MESSAGES || host.timers().await?.iter().all(|(due_ms, _)| *due_ms > host.now_ms()) {\n  left = send(host, left).await?;\n}",
  },
  {
    text: "The last message was tried only once.",
    run: 2,
    file: "crates/cloudflare/src/pager.rs",
    removed: "if host.send_last_message().await || host.now_ms() >= until_ms {",
    added: "if host.send_last_message().await || true || host.now_ms() >= until_ms {",
  },
  {
    text: "Nobody noted who had the last message.",
    run: 3,
    file: "crates/cloudflare/src/alert.rs",
    removed: 'self.changing()?.put(vec![("told".into(), told)]).await?; // storage',
    added: "let _ = told;",
  },
  {
    text: "It said “accepted” before the alert was on the list.",
    run: 7,
    file: "crates/cloudflare/src/alert.rs",
    removed: "report(self).await?; // others",
  },
  {
    text: "A stranger could answer the alert.",
    run: 90,
    file: "crates/cloudflare/src/telegram.rs",
    removed: "return Outcome::Stranger;",
    added: "let _ = Outcome::Stranger;",
  },
  {
    text: "Someone pressed an old button and got the wrong reply.",
    file: "crates/cloudflare/src/telegram.rs",
    removed: "saved.filter(|(alert, _)| alert.place.round == round)",
    added: "saved.filter(|(alert, _)| alert.place.round == round || true)",
  },
  {
    text: "An alarm that failed didn’t set another one.",
    run: 2,
    file: "crates/cloudflare/src/alert.rs",
    added: ".filter(|_| false)",
  },
  {
    text: "A sender’s count wasn’t saved.",
    run: 11,
    file: "crates/cloudflare/src/senders.rs",
    removed: 'storage.put(vec![("full_ms".into(), full_ms)]).await?;',
    added: "let _ = full_ms;",
  },
  {
    text: "Ended alerts were never deleted.",
    run: 2,
    file: "crates/cloudflare/src/pager.rs",
    removed: "host.delete().await?; // storage",
  },
  {
    text: "After a deletion, rounds started again at one.",
    run: 2,
    file: "crates/cloudflare/src/pager.rs",
    removed: "now_ms.checked_sub(1).map(unused)",
    added: "now_ms.checked_sub(1).map(|_| unused(0))",
  },
  {
    text: "A message taken after an answer was missing from the history.",
    run: 22,
    file: "crates/cloudflare/src/pager.rs",
    removed: "return host.note(entry, place).await; // storage",
    added: "let _ = entry; return Ok(());",
  },
  {
    text: "A refused message was never tried again.",
    run: 134,
    file: "crates/cloudflare/src/pager.rs",
    removed: "if let Some((place, started_ms, wait_ms)) = waiting.filter(ready) {",
    added: "if let Some((place, started_ms, wait_ms)) = waiting.filter(ready).filter(|_| false) {",
  },
];

/** The lines of the resume on the footnotes page, and which of their notes stand beside them. */
export const footnotes = [
  { bullets: ["pivotr-1", "pivotr-2"], facts: ["pivotr.erp-modules", "pivotr.deployments"] },
  { bullets: ["blinkql-1"], facts: ["blinkql.what"] },
  { bullets: ["workclock-1"], facts: ["workclock.what"] },
];

/** Every measured run in milliseconds, from the Evidence table of Blinkql's P-08 write-up. */
export const threadRuns = [
  {
    title: "When the work splits, threads win",
    seconds: 4.7,
    ticks: [0, 1, 2, 3, 4],
    text: "Here 50 million rows are already in memory, and each thread takes a share. The sum is 2.2 times faster. A million groups gain only 9%, because merging every thread’s hash table costs nearly all the time it saves.",
    queries: [
      {
        name: "Sum",
        medians: [1714, 796],
        kept: [1723, 1705, 1689, 1727, 1680, 1650, 1804, 1692, 1723, 2536],
        rejected: [659, 616, 674, 821, 678, 771, 1120, 1034, 973, 1087],
      },
      {
        name: "Group into 1,000",
        medians: [1939, 875],
        kept: [2455, 2879, 1945, 1876, 1983, 2036, 1932, 1820, 1909, 1897],
        rejected: [1067, 812, 826, 790, 872, 889, 1182, 816, 946, 878],
      },
      {
        name: "Group into a million",
        medians: [3839, 3489],
        kept: [3849, 3927, 3982, 3744, 3828, 3810, 3810, 4395, 4019, 3765],
        rejected: [3528, 4276, 3715, 3880, 3349, 3736, 3419, 3337, 3449, 3133],
      },
    ],
  },
  {
    title: "When it doesn’t, they lose",
    seconds: 13,
    ticks: [0, 3, 6, 9, 12],
    text: "Here the rows are generated during the query, and only one thread can do that. The others have nothing to read and add coordination. Every query got slower, by 26 to 104%.",
    queries: [
      {
        name: "Sum",
        medians: [6506, 8628],
        kept: [5802, 6127, 5675, 5712, 6174, 8663, 6838, 8818, 10730, 7463],
        rejected: [9152, 10005, 8105, 8453, 8574, 12424, 8728, 8121, 7847, 8683],
      },
      {
        name: "Group into 1,000",
        medians: [2053, 2584],
        kept: [2244, 1823, 2685, 2129, 1978, 2172, 1854, 2488, 1890, 1976],
        rejected: [6753, 7434, 2451, 2366, 2079, 2467, 2107, 2701, 3789, 2888],
      },
      {
        name: "Group into a million",
        medians: [3717, 7595],
        kept: [9082, 3575, 3672, 3728, 3583, 3874, 3723, 3792, 3579, 3711],
        rejected: [7137, 8633, 7668, 6397, 9092, 6947, 11626, 5870, 11317, 7521],
        crashed: true,
      },
    ],
  },
];
