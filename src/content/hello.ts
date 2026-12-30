import { site } from "@/lib/site";

/** The pages the X ads open (ADR 0051). Each says what its ad said, then proves it. */
export const hello = {
  bugs: {
    placement: "hello_bugs",
    title: "I planted 21 bugs in my own pager. One gets away.",
    image: "21 bugs, planted.\n20 caught.\nWhich one\ngot away?",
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
      "Blinkql is my SQL tool that runs in the browser. With 8 threads, one query fell from 1,714 to 796 ms.",
      "Other queries got 26 to 104% slower, 1 run in 13 failed, and Parquet and JSON files wouldn’t load. The faster number was real. It still wasn’t the better tool.",
    ],
    links: [
      {
        label: "Read the full experiment",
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

/** Claims from the resume, with what backs each one. `short` is for the ad's picture. */
export const footnotes = [
  {
    claim: "40 merged pull requests across 9 projects.",
    note: "Each one links to GitHub.",
    short: "40 merged pull requests. Each one is linked.",
    link: { label: "Check the list", href: "/open-source" },
  },
  {
    claim: "280 times faster than the Python library it replaces.",
    note: "The numbers are public.",
    short: "280 times faster. The numbers are public.",
    link: { label: "Check the numbers", href: "/work/workclock" },
  },
  {
    claim: "30+ customer deployments at 2 companies.",
    note: "Where the code is private, it says so.",
    short: "30+ deployments. Private code? It says so.",
    link: { label: "Read the resume", href: site.resume },
  },
];
