# 0038: "One light": a new look, a shorter home page and an About page

- Status: Proposed (look approved as mock K on 2026-12-29; awaiting Karthik's review of the preview)
- Date: 2026-12-29
- Supersedes: [0009](0009-visual-direction-working-hours.md) and
  [0010](0010-site-structure-and-navigation.md) once merged
- Extends: [0016](0016-resume-as-a-page.md), [0020](0020-contributions-at-scale.md)

## Context

The site was built for recruiters who read. The people Karthik most wants to reach now are founders
and early teams, who decide in seconds. They need to see ambition, proof and how to get in touch,
with less to read and more to try.

## Decision

- **One idea, light.** Home opens at night with the Earth, turns to day through a band of growing
  dots, and returns to night. The Earth is lit where it is daytime now. Gold means "on", "chosen"
  or "press this", and nothing else in the page is bright.
- **Type and colour.** Familjen Grotesk replaces Instrument Sans. Light pages use the day colours
  and dark pages the night ones, all as tokens in `globals.css`.
- **Home is short:** headline, projects as one endless zoom, four small demos of what goes wrong in
  production, the open-source lights, contact. The demos play once by themselves, one at a time,
  because most people don't press buttons; a press takes over.
- **About** (`/about`) holds what home used to: the story, facts, every project, and the AI and MCP
  links.
- **Open source** is a board of lights, one per pull request, above the full ledger. Home shows the
  same lights and links to it. Every count, name and light comes from the hourly data (ADR 0017). On Home the
  ten most recent take turns by themselves, each with its name and status, beside the pace of the
  last 7 days and how long ago GitHub was checked.
- **Resume** uses the founder resume. Evidence notes sit beside an entry instead of a bullet, each
  shown once, because several bullets now rest on the same fact.

## Trade-offs

- Home and Open source are always night, so the theme switch is hidden there.
- The animations need JavaScript and a canvas. The words, links and lights don't. With reduced
  motion nothing moves by itself, and every loop has a pause button.
- The headline says what Karthik wants before what Karthik has done; the proof is the next line.
- Link-preview images and the monogram keep Instrument Sans until the font files are added.
- `docs/design/` still describes the earlier look; update it when this is merged.
