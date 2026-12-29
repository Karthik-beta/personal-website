# 0045: Six more easter eggs, each of which proves something

- Status: Accepted
- Date: 2026-12-29
- Adds to: [0019](0019-easter-eggs.md)

## Context

Karthik asked for bold easter eggs that aren't there for their own sake, and chose all six of the
ideas offered. The test for each: does finding it say something true about Karthik's work?

## Decision

| Egg            | How to find it                                                    | What happens                                                                                                                | What it shows                      |
| -------------- | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| The break      | "Don't press this" in the footer, or type `break`                 | The page falls apart, asks the server whether it's fine, puts itself back and writes an incident report with the real times | Planning for failure               |
| The backup     | Select any text and press Delete                                  | The words vanish, then come back from "the backup"                                                                          | The deleted-database story         |
| Your light     | Hold the hero's Earth, or type `me`                               | Every light dims but the visitor's. It stays on that Earth, in white, on later visits                                       | Care for one person among billions |
| The switch     | Hold the logo, or type `torch`                                    | The lights go off, and a torch finds notes on how the site is built                                                         | The craft behind the page          |
| Query me       | Type `select`                                                     | The site's projects and contributions open as two tables that answer SQL                                                    | Data work, and a way to Blinkql    |
| `page_karthik` | Connect an assistant to the MCP server and read its list of tools | It "rings the pager" and answers with an email for the person to check and send                                             | Building for AI assistants         |

The console note names the four words to type.

## Rules to keep

- **Nothing starts by itself**, and Escape stops anything that covers the page. Every one has a
  calmer or still version for "reduce motion", and a way in from the keyboard.
- **Each egg's code loads only when someone finds it.** Every page carries just the small listener
  in `src/components/eggs/eggs.tsx`.
- **They never change the page's own elements.** The break plays animations over them, and the backup
  hides words with a CSS highlight, so stopping either puts everything back at once.
- **They say only true things.** The incident's times are measured, and `page_karthik` says that
  nothing was sent.
- The visitor's light is guessed from the browser's time zone, which needs no permission. It is kept
  in that browser and never sent.

Finding one is counted as a `demo_use` event with a `placement` such as `egg_break`.

## Trade-offs

- A visitor could think the site is really broken. So the break starts only on purpose, its panel is
  titled "You did this", and Stop is always there.
- Query me reads a small part of SQL, written for this (`src/lib/eggs/sql.ts`), with no joins or
  sums. A real database engine would be a download of hundreds of KB or more. The box links to
  Blinkql for the rest.
- `/query.json` is a new public address. It holds only what the pages already show.
- The hero's script grew by about 0.2 KB compressed, to draw the visitor's light.
- The backup needs a browser with CSS highlights. In others, Delete does nothing, as before.
