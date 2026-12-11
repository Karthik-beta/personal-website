# 0036: Notes take more shapes: charts, callouts, asides, code output, demos, layout and accent

- Status: Accepted (built; live once Karthik approves the push)
- Date: 2026-12-11
- Extends: [0035](0035-note-figures-and-media.md)

## Context

ADR 0035 shipped phase 1 of note shapes (hero, figures, media route). Karthik's review asked for
the rest later, as phase 2, with chart specs in JSON only so the frontmatter reader stays
dependency-free.

## Decision

Every building block is a fenced code block in the note's Markdown, so the note still reads well
on GitHub and in the Markdown copy. A block that can't be built is shown as its text, with a
server-log warning; it never breaks the page.

- **Layout** (frontmatter `layout: standard | essay | visual`, default standard). Standard is
  today's page. Essay sets larger body text at about 65 characters and shows no hero. Visual puts
  the hero above the title.
- **Accent** (`accent: ultramarine | amber | green | ink`). Token names only, never raw colours;
  each has a light and a dark value of at least 5:1 on paper, surface and band. It colours the
  body's top rule, horizontal rules, caption marks, callout bars, aside rules and chart marks, and
  nothing else. A note without an accent looks exactly as it did in phase 1.
- **Figure widths.** ` ```figure wide ` (or `full`) around one image line. Wide takes the whole reading column; full takes the container and reaches the screen edges on phones.
- **Charts.** ` ```chart ` holding a JSON object: `type` (bar, dot, line), `data` (a `.csv` or
  `.json` file in the note's folder), `x`, `y`, and optional `units`, `caption`, `summary`,
  `width`. Drawn on the server as an inline SVG from the site's tokens (text is escaped), with a
  sentence for screen readers and the data as a table behind "Data as a table". A wide or full
  chart gets a second, broader drawing for wide screens, so its labels stay near body size; the
  narrow one keeps labels about 12 px on a 375 px phone.
- **Callouts and asides.** ` ```note ` and ` ```warning ` hold Markdown shown in a callout.
  ` ```aside ` holds Markdown shown in the margin on wide screens, inline on phones.
- **Code with output.** A ` ```<lang> output ` block straight after a code block is shown under it
  as its output, as one unit.
- **Demos.** ` ```demo <name> ` with `key: value` options. Only names listed in
  `src/lib/notes/demos.ts` render; anything else shows "This demo isn’t available." The first demo
  is `overnight-shift` (options `start`, `end`, `length`): its numbers are counted with workclock
  on the server, so no WebAssembly reaches the browser, and its JavaScript (about 1 KB gzipped) is
  loaded only by notes that use it.
- **Feed, Markdown copy and MCP.** The feed shows charts as their table, callouts as blockquotes,
  asides as paragraphs and demos as a link to the note: never a script, iframe or SVG. The `.md`
  copy keeps the fences as written, with the note's media paths made absolute.

## Why

Different notes need different shapes: a short how-to reads best as standard, a long argument as
an essay, a note built around one picture as visual. Keeping each block a fenced code block means
nothing new to learn and nothing from the notes repo that runs: demos are site code, chosen by
name.
