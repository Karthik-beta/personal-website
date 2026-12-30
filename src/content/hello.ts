import { site } from "@/lib/site";

/** The pages the X ads open (ADR 0051). Each says what its ad said, then proves it. */
export const hello = {
  bugs: {
    placement: "hello_bugs",
    title: "I planted 21 bugs in my own pager. One gets away.",
    image: "21 bugs, planted.\n20 caught.\nOne got away.",
    message: "Hi Karthik, I tapped the dark light.",
    more: [
      "Bellrope is the on-call pager I’m building: when software breaks, it messages people one after another until someone answers. It runs in a test deployment and isn’t released yet.",
      "A pager that fails quietly is worse than none. So every night a job puts these bugs back into the code, one at a time, and checks that the tests notice.",
    ],
    links: [
      {
        label: "See all 21 in the code",
        href: "https://github.com/Karthik-beta/bellrope/blob/main/tests/gates/planted.mjs",
      },
    ],
  },
  speed: {
    placement: "hello_speed",
    title: "I made it twice as fast. Then I kept the slow one.",
    image: "Twice as fast.\nI kept the slow one.",
    message: "Hi Karthik, I’d like to talk about the slow one.",
    more: [
      "Blinkql is my SQL tool that runs DuckDB in the browser, on one thread. I built an 8-thread version on shared memory and measured both. Here is why it isn’t in the product.",
      {
        title: "Threads only help when the work splits",
        text: "Summing 50 million rows in memory: 1,714 ms down to 796, about 2.2 times faster on 4 cores. Grouping them into a million groups: only 9% faster, because merging every thread’s hash table cost nearly all the time it saved. When one thread had to produce the rows, queries got 26 to 104% slower.",
      },
      {
        title: "Parquet and JSON stopped loading",
        text: "The threaded engine shares one memory between its workers. The Parquet and JSON extensions for that DuckDB version were built for memory that isn’t shared, so they couldn’t link. Parquet is Blinkql’s main format.",
      },
      {
        title: "The extra threads couldn’t see the files",
        text: "Local files are registered with the engine’s main worker, and only that worker can read them. A CSV of 100,000 rows worked. At a million rows, the first query failed.",
      },
      {
        title: "It crashed, but not every time",
        text: "Grouping into a million groups failed in 1 run of 13, and the page had to be reloaded. The same crash turned up in Chromium, Firefox and WebKit. On one thread, it never has.",
      },
      {
        title: "What would change my mind",
        text: "In December I checked a development build with DuckDB 2.0.1. Parquet and JSON loaded, and the other two problems didn’t show up, though 8 clean runs don’t rule out a crash that comes and goes. When there’s a stable release, I’ll measure again with real files.",
      },
    ],
    links: [
      {
        label: "Every run, the method and its limits",
        href: "https://github.com/Karthik-beta/Blinkql/wiki/P-08-Multithreaded-Engine",
      },
      { label: "Blinkql case study", href: "/work/blinkql" },
    ],
  },
  footnotes: {
    placement: "hello_footnotes",
    title: "My resume has footnotes.",
    image: "My resume\nhas footnotes.",
    message: "Hi Karthik, I read the footnotes. I’m hiring for:",
    more: [
      "Every line on it is written to be checked. Most have a note beside them that links to the code, the numbers or a live demo. Where client code is private, the note says so.",
    ],
    links: [],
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

/** The planted bugs, in the order of tests/gates/planted.mjs in the Bellrope repo. */
export const plantedBugs: { text: string; missed?: true }[] = [
  { text: "The last message went out before checking that anything could be saved." },
  { text: "A refused message was tried again before checking that anything could be saved." },
  { text: "The next person’s message went out before checking that anything could be saved." },
  { text: "Setting the same alarm twice saved nothing." },
  { text: "Updates counted in the order they arrived, not the order they happened." },
  { text: "The next person got a message although somebody had just answered." },
  { text: "The last message went out although the alert had just started again." },
  { text: "An old message took the words of a newer round." },
  { text: "Two runs sent messages at the same time." },
  { text: "A late timer counted before the message was sent, so a person was skipped." },
  { text: "The last message was tried only once." },
  { text: "Nobody noted who had the last message." },
  { text: "It said “accepted” before the alert was on the list." },
  { text: "A stranger could answer the alert." },
  {
    text: "Someone presses an old button and gets the wrong reply. The core still refuses the press, so no alert changes. The nightly test can’t see that reply, so the bug stays on the list.",
    missed: true,
  },
  { text: "An alarm that failed didn’t set another one." },
  { text: "A sender’s count wasn’t saved." },
  { text: "Ended alerts were never deleted." },
  { text: "After a deletion, rounds started again at one." },
  { text: "A message taken after an answer was missing from the history." },
  { text: "A refused message was never tried again." },
];

/** Claims from the resume, with what backs each one. */
export const footnotes = [
  {
    claim: "40 merged pull requests across 9 projects.",
    note: "Each one links to GitHub.",
    link: { label: "Check the list", href: "/open-source" },
  },
  {
    claim: "280 times faster than the Python library it replaces.",
    note: "The numbers are public.",
    link: { label: "Check the numbers", href: "/work/workclock" },
  },
  {
    claim: "30+ customer deployments at 2 companies.",
    note: "Where the code is private, it says so.",
    link: { label: "Read the resume", href: site.resume },
  },
];
