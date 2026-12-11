# 0035: Notes carry figures from the notes repo (phase 1 of note shapes)

- Status: Accepted (phase 1). Phase 2 is planned, not built into the site yet.
- Date: 2026-12-11
- Extends: [0033](0033-notes-from-a-github-repo.md)

## Context

ADR 0033 shipped `/notes` with text only: "no images in this version". Karthik wants each note to
choose its own visuals from a small set of building blocks. A review of the first plan found that
a media route keyed only by the URL would make images of draft or unmerged notes public, and asked
for the work in two phases.

## Decision: phase 1

- **Tolerant, additive frontmatter.** An unknown field is logged once per server instance (server
  log only) and ignored; the note stays. A known optional field with a bad value is dropped with a
  warning (an unknown tag is dropped on its own, and tags after the third). Only the required
  fields (title, slug, summary, status, and publishedAt when published) still skip the note. The
  reader gains one level of nested keys, with no YAML dependency.
- **New optional fields.** `hero: { src, alt, dark?, caption?, width?: text | wide | full }` or
  `hero: none` (src and dark are file names in `images/<slug>/`; alt is required with src; width
  defaults to wide). `ogImage: auto | hero | title` (default auto).
- **Media route** `/notes/<slug>/media/<file>`:
  - Outside draft mode it serves only files listed for **published** notes, from the cached notes
    list (`getNotes()`, tag `notes`, refreshed by the webhook). The URL alone never decides.
  - In draft mode with `?ref=`, that branch's notes decide, as the draft page does.
  - Each published note's `images/<slug>/` listing is part of the cached list (one trees-API call
    per refresh gives every path, size and blob sha). Only a listed file is ever fetched, by its
    blob sha, and its bytes are cached under the same tag.
  - Anything else (an unknown slug, an unlisted file, a bad name) is a 404 without a GitHub call
    once the notes list is cached.
  - Only `.svg .png .webp .avif .json .csv`, at most 1 MB each, at most 20 per note. No `..`,
    folders or other notes' folders.
  - SVGs are served as `image/svg+xml` with `X-Content-Type-Options: nosniff` and
    `Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'`, and are only ever
    shown with `<img>`, never inlined, so the page CSP is unchanged.
  - A URL carries `?v=<sha>`; a matching version is cached for a year (`immutable`).
- **Figures.** An image on its own line whose path is `images/<slug>/<file>` renders with the
  site's `Figure` (explicit width and height read from the SVG viewBox or the PNG, WebP or AVIF
  header), its Markdown title as the caption. `<name>-dark.<ext>` is its dark pair, switched by the
  theme class. Any other image keeps showing its alt text. The hero sits under the header at its
  width; full bleeds to the screen on phones and to the container on desktop.
- **Open Graph.** With a PNG or SVG hero (and `ogImage` not `title`), the note's card shows the
  hero beside the title at 1200 × 630; otherwise today's card.
- **RSS, Markdown copy and MCP.** The feed gets the hero and figures as `<figure>` with absolute
  image URLs and captions, never a script, iframe or SVG. The `.md` copy and MCP `get_note` keep
  the Markdown as written with the note's own media paths made absolute, plus a "Figures" list
  with each image's alt text.
- **Webhook.** A push that changes `images/<slug>/` counts as a change to that note.

## Phase 2 (later, after Karthik's go-ahead)

Chart blocks (JSON specs only, so the frontmatter reader stays dependency-free), demo components
(the first being the overnight shift), callouts and asides, code with output, and the `layout` and
`accent` fields. Until then, `layout` and `accent` are unknown fields (ignored), and chart, demo
and callout fences show as plain code blocks.

## Why

Recruiters and engineers skim. One honest figure (the overnight shift counted two ways) says more
than a paragraph, and it travels into link previews. Reading the folder listing from the cached,
published-only notes list means a draft's images can't leak, and a made-up URL costs nothing.
Showing images with `<img>` and giving SVGs their own strict CSP means nothing from the notes repo
runs, so the site's CSP stays as it is.

## For note authors

- Put files in `images/<slug>/` in the notes repo and refer to them as
  `images/<slug>/<file>` in the body (so GitHub can preview them from the repo root), or by bare
  name in `hero:`.
- Give every image alt text that says what it shows. The caption is the Markdown title:
  `![alt](images/<slug>/shift.svg "Caption")`.
- SVG figures may animate, but the first frame must make sense on its own and animation must stop
  under `@media (prefers-reduced-motion: reduce)` inside the SVG. Fonts in an SVG can only be
  system fonts.
