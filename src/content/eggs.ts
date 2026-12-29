import type { Value } from "@/lib/eggs/sql";

/** Words for the easter eggs (ADR 0045). */
export const eggs = {
  erase: {
    gone: "Deleted.",
    back: "Restored from the backup. It worked on a client’s database too.",
  },
  break: {
    button: "Don’t press this",
    title: "You did this",
    stop: "Stop",
    log: {
      pressed: "Someone pressed the button.",
      lights: "The lights are going out.",
      falling: "Parts of the page are coming loose.",
      pager: "The pager is ringing.",
      fine: (ms: number) => `The server answered in ${ms} ms, so it isn’t that.`,
      silent: "The server didn’t answer. Check your connection too.",
      found: "Found it. It was you.",
      fixing: "Putting everything back.",
    },
    report: {
      title: "Incident report",
      down: "Down for",
      cause: "Cause",
      causeText: "You",
      pieces: "Pieces put back",
      server: "Server",
      lost: "Data lost",
      lostText: "None",
      close: "All good",
      more: "See what I do when it’s real",
    },
  },
  you: {
    line: "This one’s you.",
    how: "Guessed from your time zone, and kept only in this browser.",
    close: "Back to everyone",
  },
  torch: {
    on: "Lights off. Look around.",
    off: "Lights on",
    /** Notes on the wall, each beside the first of its places that is on the page. */
    notes: [
      {
        at: "header",
        text: "The logo is a real switch. Hold it again and the lights come back.",
      },
      {
        at: "#hero-title",
        text: "The Earth is about 3 KB of code. It starts before the rest of the page has loaded.",
      },
      {
        at: "[data-track-placement=home_projects] h2",
        text: "No pictures here. These scenes are drawn by code as you watch.",
      },
      {
        at: "#proof-title",
        text: "Four small simulations. Each plays once, then it’s yours to break.",
      },
      {
        at: "#open-source-title",
        text: "Every light is a real change. This checks GitHub again every hour.",
      },
      {
        at: "#contact-title",
        text: "My working hours come from workclock, a library I wrote.",
      },
      {
        at: "[data-at=dawn] h1",
        text: "This page runs from one sunrise to the next. Your scroll moves the sun.",
      },
      {
        at: "[data-at=night] h2",
        text: "The photos are real. The posters were made from them with AI.",
      },
      {
        at: "#contributions",
        text: "If GitHub is down, this page shows the last copy it saved.",
      },
      {
        at: "#resume-name",
        text: "This page and the PDF come from the same file, so they always agree.",
      },
      { at: "footer", text: "All of this is public. The source is one link away." },
    ],
  },
  query: {
    title: "Query me",
    intro: "My projects and open-source work, as two tables: projects and contributions.",
    label: "Your query",
    run: "Run",
    close: "Close",
    failed: "The tables didn’t load. Close this and try again.",
    more: "It only knows simple SELECTs. For the real thing, open Blinkql, which I built.",
    examples: [
      "SELECT name, years, stack FROM projects",
      "SELECT project, count(*) FROM contributions WHERE status = 'merged' GROUP BY project ORDER BY count DESC",
      "SELECT title, project, url FROM contributions ORDER BY opened DESC LIMIT 5",
      "DROP TABLE projects",
    ],
    rows: (count: number) => `${count} ${count === 1 ? "row" : "rows"}`,
    empty: (value: Value) => (value === null ? "–" : String(value)),
  },
};
