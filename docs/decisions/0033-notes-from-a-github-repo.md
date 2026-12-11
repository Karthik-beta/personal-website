# 0033: Notes from a separate GitHub repo, refreshed by webhook

- Status: Accepted
- Date: 2026-12-10

## Context

Karthik wants short field notes on the site at `/notes`, published without a full Vercel build
for each one, and drafted by Claude from an environment that can write to GitHub but can't reach
karthik.nz. Drafts must stay private until Karthik says yes.

## Options

1. **A content folder in this repo:** simple, but every note is a commit to `main` and a full
   Vercel build, which is what Karthik wanted to avoid.
2. **A write API on the site** (POST a note with a token): no build per note, but it needs a new
   storage service, and the drafting agent can't reach karthik.nz from its network.
3. **A hosted CMS:** a new third-party, possibly paid service, against CLAUDE.md rule 9.
4. **A private notes repo, read by the site and refreshed by a signed webhook** (chosen).

## Decision

- **Source:** the private repo `Karthik-beta/notes` (`NOTES_REPO`), branch `main`, folder
  `notes/`, one file per note named `YYYY-MM-DD-slug.md`. The site reads it with the same
  server-only `GITHUB_TOKEN` as the open-source page (ADR 0017), which Karthik set to cover all
  repos (2026-12-10), so there is no separate notes token (`src/lib/notes/github.ts`).
- **Frontmatter**, checked with zod (`src/lib/notes/parse.ts`): `title` (≤ 70), `slug`
  (kebab-case, matches the file name), `summary` (≤ 160), `status` (`draft` | `published`),
  `publishedAt` (required when published), optional `updatedAt`, up to 3 `tags` from
  `src/content/notes-tags.ts`, optional `project` (a case-study slug) and `canonical` (https). A
  file that fails is skipped and logged; it never breaks a page.
- **Body:** CommonMark plus GFM tables and fenced code, rendered on the server with `marked`
  (one package, no dependencies, 0.7 MB, never sent to the browser). Raw HTML is escaped, links
  are limited to http(s), mailto and this site, and links to other sites get `rel="noopener"`.
  No MDX, scripts or iframes. **No images in this version** (images came later, in ADR 0035): a private repo's images would need a
  proxy route, left for a later phase. Code blocks are plain monospace, with no highlighting.
- **Draft and publish flow:** a draft is a pull request in the notes repo (or a file on `main`
  with `status: draft`). A note goes live only when Karthik merges it, or tells Claude to merge
  it. Claude never merges without that yes.
- **Publishing without a build:** `getNotes()` is a `"use cache"` function tagged `notes`,
  with a long cache life (refresh behind the scenes daily, expire after 30 days; amended
  2026-12-11, was `"hours"`, whose one-day expiry made the first reader after a quiet day wait
  for a cold render). GitHub's push webhook calls
  `POST /api/notes/revalidate`, which checks `X-Hub-Signature-256` (HMAC SHA-256 with
  `NOTES_WEBHOOK_SECRET`, constant-time), accepts only pushes to the notes repo's `main` (200 for
  `ping`, 202 for anything else, 401 for a bad signature), and calls
  `revalidateTag("notes", { expire: 0 })`. The Next 16 docs give `{ expire: 0 }` for webhooks:
  with `"max"`, the first visitor after a merge would still get the old list. The list, every
  note, the feed, the sitemap, the Markdown copies and MCP all read `getNotes()`, so they refresh
  together. After the response, the webhook requests /notes, the feed and each changed note
  once so they are cached before anyone reads them (2026-12-11), then IndexNow is told about the
  same URLs for notes that are published (or were); a failed ping never fails the webhook.
- **If GitHub fails:** the last good list in that server instance, or an empty list, cached for
  minutes instead of hours so the next try comes soon. Without a token (local builds) the list is
  empty and the build passes. `NOTES_LOCAL_DIR` reads a local folder instead, for local builds
  only; it is ignored on Vercel.
- **Draft preview:** `/api/notes/preview?secret=…` (`NOTES_PREVIEW_SECRET`, 401 if wrong) turns
  on draft mode and goes to /notes, or to `/notes/<slug>?ref=<branch>` with `&slug=&ref=`. In
  draft mode, note pages read that branch with drafts included, are `noindex`, are sent
  `no-store`, and show a "Draft preview" bar with an exit link (`/api/notes/preview/exit`). Drafts
  never reach the sitemap, the feed, the Markdown copies or MCP.
- **Pages:** `/notes` lists notes in the time margin (layout A of three shown: date and reading
  time in the margin, then title, summary and tags). `/notes/[slug]` follows the case-study page:
  dates and reading time in the margin, tags, a link to the related case study, the body, then
  "Keep reading" with the newer and older notes, the resume and Contact. "Notes" joins the nav.
  The home page gets no "Latest notes" block until there are three notes.
- **Unknown note URLs** show the not-found page with `noindex` but a 200 status (a soft 404).
  With Cache Components the page shell is sent before the slug is checked; a real 404 would need a
  `proxy.ts` that fetches the notes list on every request.
- **Search and feeds:** per-note metadata (canonical, Open Graph `article` with published and
  modified times, `summary_large_image` from @K4rthik__) and an `opengraph-image` per note from
  `og.tsx`. Notes need no `searchTitle` (ADR 0032): a note's title already says what it is about.
  JSON-LD: a `Blog` for /notes and a `BlogPosting` per note, authored by
  `https://karthik.nz/#person`. RSS 2.0 at `/notes/feed.xml` (latest 20, full HTML), linked from
  every page's head and from /notes.
- **Agents (ADR 0021, 0023):** `/notes.md` and `/notes/<slug>.md` (the note's own Markdown under
  its facts), in `llms.txt` and `llms-full.txt`; MCP lists notes as resources and adds read-only
  `list_notes` and `get_note`. The check scripts read the notes from the running build.
- **Analytics:** `note_open` (placements `notes_list`, `note_onward`), `rss_open`, and
  `case_study_open` with placement `note`. Karthik adds `note_open` and `rss_open` to the GA4
  Event trigger's regex in GTM.
- **CSP:** unchanged. The browser loads nothing new; GitHub is called only from the server.
- **Tests:** `bun test` (built into Bun; `@types/bun` as a dev dependency for the typecheck)
  covers frontmatter, the webhook and the feed. `bun run check` runs it.

## Why

- A private repo keeps drafts private, gives every note a history and a diff, works from GitHub
  on a phone, and is something the drafting agent can already write to. No new service is needed.
- The webhook makes a merged note appear on the next visit without a build, and the hourly
  expiry means a missed webhook only delays a note.
- Rendering Markdown on the server keeps note pages free of client JavaScript.

## Known limits

- Measured under `next start`: after the webhook, the first visit to an existing note's page can
  still show the old text once (the page is re-rendered in the background), while /notes, the
  feed and the Markdown copies are fresh at once. New notes are unaffected. Check on Vercel.
- The webhook, the preview cookie and IndexNow could not be tested against the real repo and the
  live site from the build environment.
