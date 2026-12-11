# karthik.nz

Personal website of Karthik Parameshwara, a software engineer. It is built for recruiters and hiring managers, with two
reading paths: a fast skim (role, experience, stack, availability, resume, contact in under 10
seconds) and a deeper story with project case studies.

> Live at **[karthik.nz](https://karthik.nz)**.

## What's on the site

- **Home and case studies:** the skim path and the story path, one static route per case study.
- **`/resume`:** the resume as a page, generated with the PDF, with evidence notes beside each line.
- **`/open-source`:** live libraries, upstream pull requests and a weekly timesheet, fetched from
  GitHub and the package registries on the server and cached for an hour.
- **`/notes`:** short field notes read from a private notes repo. A note goes live when its pull
  request is merged there, and a signed webhook refreshes the site. Notes can carry a hero,
  figures, charts drawn on the server, callouts, asides, code with output and small demos, and
  pick a layout and an accent (ADRs 0033, 0035, 0036).
- **Working hours:** under the Bengaluru clock, a live "At my desk now" line, worked out on the
  server with [workclock](https://github.com/Karthik-beta/workclock).
- **For agents:** a Markdown copy of every page, `llms.txt` and `llms-full.txt`, and a read-only
  MCP server at `/mcp`, listed in the MCP Registry.

## Tech stack

| Area            | Choice                                                                                |
| --------------- | ------------------------------------------------------------------------------------- |
| Framework       | [Next.js](https://nextjs.org) 16, App Router, TypeScript (strict)                     |
| Styling         | [Tailwind CSS](https://tailwindcss.com) v4, tokens defined in CSS                     |
| UI primitives   | [Base UI](https://base-ui.com) (headless, accessible)                                 |
| Package manager | [Bun](https://bun.sh) (Next.js itself runs on Node)                                   |
| Quality         | ESLint (flat config, `eslint-config-next`) and Prettier (with Tailwind class sorting) |
| Hosting         | Vercel (Hobby tier), domain on Cloudflare DNS                                         |
| Analytics       | Cloudflare Web Analytics, and GA4 through Google Tag Manager; production only         |
| Tests           | Bun's built-in test runner                                                            |

The reasoning behind each choice is in [`docs/decisions/`](docs/decisions/).

## Local setup

Requirements: Node.js 22+ (see `.nvmrc`) and Bun 1.4+.

```bash
bun install
bun run dev
```

Then open http://localhost:3000.

No environment variables are needed for local development: without them, analytics are off,
the open-source page uses its committed snapshot, and `/notes` is empty. To build with sample
notes, set `NOTES_LOCAL_DIR` to a folder laid out like the notes repo (`notes/` and
`images/<slug>/`).

| Variable                      | Used for                                                          |
| ----------------------------- | ----------------------------------------------------------------- |
| `NEXT_PUBLIC_CF_BEACON_TOKEN` | Cloudflare Web Analytics                                          |
| `NEXT_PUBLIC_GTM_ID`          | Google Tag Manager container (loads GA4 and the X pixel)          |
| `GITHUB_TOKEN`                | Read-only, server only: the open-source page and the notes repo   |
| `NOTES_REPO`                  | The notes repo as `owner/name` (defaults to `Karthik-beta/notes`) |
| `NOTES_WEBHOOK_SECRET`        | Checks the notes repo's push webhook                              |
| `NOTES_PREVIEW_SECRET`        | Opens draft previews of notes                                     |
| `NOTES_LOCAL_DIR`             | Local builds only: read notes from a folder instead of GitHub     |

Values live in Vercel only and are never committed. See `.env.example`.

## Scripts

| Command                    | What it does                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------------- |
| `bun run dev`              | Start the dev server                                                                      |
| `bun run build`            | Production build                                                                          |
| `bun run start`            | Serve the production build                                                                |
| `bun run lint`             | Lint with ESLint                                                                          |
| `bun run lint:fix`         | Lint and auto-fix                                                                         |
| `bun run format`           | Format everything with Prettier                                                           |
| `bun run format:check`     | Check formatting without writing                                                          |
| `bun run typecheck`        | Generate Next.js route types, then run `tsc --noEmit`                                     |
| `bun run test`             | Run the unit tests (`src/**/*.test.ts`)                                                   |
| `bun run check`            | Lint, typecheck, format check and tests together                                          |
| `bun run agent-docs:check` | Check the Markdown copies against the pages (run against `bun run start -p 3200`)         |
| `bun run mcp:check`        | Check the MCP server's answers against the site (same production build)                   |
| `bun run oss:snapshot`     | Refresh the open-source page's fallback snapshot (needs `GITHUB_TOKEN`)                   |
| `bun run indexnow`         | Tell Bing about new or changed pages, after a deploy is live                              |
| `bun run mcp:registry`     | Publish `server.json` to the MCP Registry, after a deploy is live                         |
| `bun run wiki:sync`        | Preview mirroring public docs to the GitHub wiki (`-- --push` publishes)                  |
| `bun run brand`            | Regenerate monogram, favicons and font instances (needs Python with fontTools and Pillow) |

## Deployment

- Every push to `main` deploys to production on Vercel. Vercel detects `bun.lock` and installs
  with Bun.
- `karthik.nz` is the primary domain; `www.karthik.nz` redirects to it.
- The domain is managed in Cloudflare. The records pointing at Vercel are **DNS-only (grey
  cloud)**: Vercel serves the site and issues the HTTPS certificate.
- `NEXT_PUBLIC_` variables are fixed at build time: after changing one in Vercel, redeploy.
- There is no CI: `bun run check` is the gate before every commit.
- `workclock.karthik.nz` points to a separate GitHub Pages project. **Do not modify its DNS
  record.**

## Folder structure

```text
.
├── docs/                 # Project documentation (source of truth)
│   ├── decisions/        # ADRs: one file per approved decision
│   ├── research/         # Profile research (local only, gitignored)
│   ├── content/          # Story and messaging drafts (local only, gitignored)
│   └── design/           # Design system docs
├── assets/               # Font, monogram, photo and screenshot sources (see assets/README.md)
├── scripts/              # Repo tooling: wiki sync, brand assets, resume prep, checks, IndexNow
├── src/
│   ├── app/              # App Router: pages, notes, md/ copies, mcp/, api/, OG images, global CSS
│   ├── components/       # ui/, site/ (header, footer, …), home/, case-study/, notes/
│   ├── content/          # Words and fixed facts: home, case studies, resume, notes, working hours
│   └── lib/              # Site facts, notes and open-source readers, agent docs, MCP, OG images
├── public/               # Static files served as-is
├── CLAUDE.md             # Conventions for AI-assisted sessions
└── AGENTS.md             # Next.js agent rules (managed by Next.js)
```

## Documentation

Start at [`docs/README.md`](docs/README.md). The design docs and decision records are also
mirrored to the [GitHub wiki](https://github.com/Karthik-beta/personal-website/wiki).

## License

Code is MIT-licensed. Written content, personal information, images and branding are all rights
reserved. See [`LICENSE`](LICENSE).
