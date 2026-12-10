# 0034: A live working-hours line, computed with workclock

- Status: Accepted
- Date: 2026-12-10

## Context

The hero's clock (ADR 0009, 0019) shows the time in Bengaluru and, when tapped, the visitor's own
time. Karthik wants a line under it that says whether Karthik is at work right now, computed with
workclock, Karthik's own library, with a link to its docs.

## Options

1. **Wording.** "At my desk now, until 18:30" / "Back at my desk Monday at 09:30" (chosen);
   "Replying to messages until 18:30"; or "Working now, until 18:30". Karthik is between jobs, and
   the hero already says "Available now" (taking on work). "Working now" could read as having an
   employer; "at my desk" says when a message is likely to be read, which is what a recruiter
   wants to know, and sits next to "Available now" without contradicting it.
2. **Where workclock runs.** In the browser (its WebAssembly in the client bundle and
   `'wasm-unsafe-eval'` in the CSP), or on the server (chosen): a cached server function lists the
   working periods, and the page picks the current state from them.

## Decision

- **Hours** (approved by Karthik): Monday to Friday, 09:30 to 18:30 in Bengaluru, with a break
  from 13:00 to 14:00. Holidays: the central government's gazetted dates for Republic Day,
  Independence Day, Gandhi Jayanti and Diwali (2027: 26 January, 15 August, 2 October,
  29 October). They live in one place, `src/content/working-hours.ts`, as a workclock schedule in
  `Asia/Kolkata`. Add the next year's holidays before it starts.
- **Server:** `getWorkingPeriods()` (`src/lib/working-hours.ts`) is a `"use cache"` function with
  `cacheLife("hours")`. It builds the `Schedule` and returns `schedule.periods()` from the start
  of today in Bengaluru to 14 days ahead, as `[start, end]` milliseconds. The hero passes them to
  the clock.
- **Client:** `workLine()` (`src/lib/work-state.ts`) picks the line from the periods on the
  clock's existing 30-second tick. It is self-contained, so the first-paint inline script runs the
  same function's source (`workLine.toString()`); the two can't drift. Before that, and without
  JavaScript, the line reads "Usually at my desk Monday to Friday, 09:30 to 18:30".
- **Wording:** "At my desk now, until 13:00" (the end of the current stretch), "Back at my desk
  at 14:00" (today), "tomorrow at", a weekday within a week, else "on 21 December at". When the
  visitor taps the clock for their own time, the times are in their zone and end "your time".
- **Link:** "Computed with workclock" to https://workclock.karthik.nz/, in a new tab, with
  `data-track="workclock_open"` and placement `hero_clock` (add `workclock_open` to the GA4
  trigger regex in GTM).
- **Accessibility:** the line is not a live region, so the 30-second updates are never announced.
  Pressing the clock announces the new time and the new line together. Nothing moves.
- **Build:** `workclock@0.4.1` is a dependency. Its Node build reads `workclock_bg.wasm` from its
  own folder with `readFileSync(__dirname)`, which breaks once bundled, so `next.config.ts` lists
  it in `serverExternalPackages`. Vercel's file tracing then copies the package with the function:
  on a local production build, the home page's trace includes `workclock_bg.wasm`, and the package's
  Node build adds about 0.7 MB to the function. The client bundle has no WebAssembly and the CSP
  is unchanged.
- **Tests:** `src/lib/work-state.test.ts` runs the real schedule at the edges: a minute before the
  end of the day and of the morning, during the break, Friday evening and the weekend, a holiday,
  across midnight, the visitor's zone, and the inline script's copy of the function.
- The workclock case study mentions this only if Karthik approves the wording.

## Why

- Running workclock on the server keeps 620 KB of WebAssembly and a CSP loosening away from every
  visitor, for a line that only needs a few timestamps.
- Fourteen days of periods covers any weekend or holiday run, and the hourly cache keeps the list
  fresh without a build.
- The line answers a recruiter's practical question, "when will I hear back?", while using
  Karthik's own library on Karthik's own site.
