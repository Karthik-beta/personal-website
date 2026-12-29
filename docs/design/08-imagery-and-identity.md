# 08: Imagery and identity

- Status: Approved (2026-10-27)
- Decision records: [ADR 0011](../decisions/0011-icons-identity-analytics.md),
  [ADR 0012](../decisions/0012-assets-generated-in-code.md)
- The mark, favicons and OG images are generated in code (`bun run brand`).
  Canva is used for the photo. See `assets/README.md`.

## Backgrounds and textures

**None.** The page is flat `paper`. The only coloured area is the `band` behind the local time.
No gradients, noise, grids, dot patterns or blobs. The typography is the visual.

## Illustrations

**None** on site pages. Illustrations would compete with the headline and push the site towards
the template look.

**Notes are the exception (ADR 0035):** a note may carry a hero and figures, drawn from real facts
(a measured result, a timeline, a diagram of how something works), never decoration. They live in
the notes repo under `images/<slug>/`, are shown with the site's Figure (surface, rule border,
8 px radius, muted caption), and may have a `-dark` pair for the dark theme. Every one has alt
text that says what it shows.

## Photo of Karthik

- **One photo, small, in About only.** Not in the hero.
- Size: 160 × 160 px on desktop, 128 × 128 px on phones; delivered at 2× for sharp screens.
- Crop: head and shoulders, square, 8 px radius (not a circle, to match the rest of the UI).
- Natural colour, no filters or duotone. A plain, uncluttered background is best.
- Alt text: "Karthik Parameshwara" (the name is enough; the photo carries no other information).
- Format: AVIF/WebP via `next/image`; the source file kept in `assets/photo/`.
- Touch-ups (crop, light clean-up) in Canva. Background removal may not be available on Canva Free.
- Provided 2026-10-27: `assets/photo/karthik-parameshwara-square.jpg` (see `assets/README.md`).
- The favicon is a letter, not the photo (decided 2026-10-27): a face is unrecognisable at 16 px.

## Project screenshots

- Real screenshots of the actual products only (Aria, Job Matcher, workclock docs/playground). No
  mock device frames.
- Shown in a Figure ([07](07-components.md)), at most 2–3 per case study, each with a caption
  that says what it shows.
- Any customer data in screenshots must be fake or removed.

## Icons

- **UI icons:** [Lucide](https://lucide.dev) (ISC licence), imported per icon as inline SVG
  (`lucide-react`), so there are no external requests. 18 px, 1.75 stroke, `currentColor`.
- **Used icons only:** download, mail, copy, check, external-link, sun, moon, menu, x,
  arrow-left (back link).
- **Brand marks:** GitHub, LinkedIn, X as inline SVG from [Simple Icons](https://simpleicons.org)
  (CC0), single colour `currentColor`, same 18 px size.
- Icons always sit next to a text label, except the theme toggle and menu button, which have an
  `aria-label`.

## The mark

A K whose raised arm is one yellow light, on the night square
([ADR 0042](../decisions/0042-favicon.md)). It replaced the "KP" monogram on 2026-12-29.

- The same mark is the favicon and sits in the header (28 px, next to the name), so the browser tab
  and the page match.
- It keeps its night colours in both themes. On a night page the square disappears into the
  background and leaves the K and its light.
- Drawn on a 32-unit grid whose even numbers land on whole pixels at 16 px.

## Favicon set

| File                     | Size       | Notes                             |
| ------------------------ | ---------- | --------------------------------- |
| `src/app/icon.svg`       | vector     | Primary favicon (modern browsers) |
| `src/app/favicon.ico`    | 16, 32, 48 | Legacy fallback                   |
| `src/app/apple-icon.png` | 180 × 180  | iOS home screen (no transparency) |

Next.js picks these files up automatically from `src/app/`.

## Open Graph image (link previews)

What shows up when the site is shared on LinkedIn, Slack, WhatsApp or X.

- **1200 × 630 px**, under 300 KB: PNG, or JPEG for the About photo.
- One large sentence in Familjen Grotesk and one picture taken from the page, with Karthik's name
  and a small light at the top ([ADR 0040](../decisions/0040-search-and-link-previews.md)).
- Keep words out of the bottom left corner: X puts a label there.
- One per page, through `src/lib/og.tsx`; the artwork is in `src/lib/og-art.ts`. A note with a PNG or
  SVG hero shows the hero on the right (ADR 0035).
- The sentence doesn't repeat the page title, which apps show under the image. Its text is in the
  image's alt text.

## Asset folder structure

```text
assets/                    # Source files (not served)
├── fonts/                 # Familjen Grotesk variable font + OFL licence; static/ is generated
├── brand/                 # Generated mark (SVG variants, 512 px PNG)
└── photo/                 # Original and processed photo (Phase 5)
public/                    # Served as-is
└── resume.pdf             # The downloadable resume (Phase 5)
src/app/                   # Generated icon.svg, favicon.ico, apple-icon.png; opengraph-image.tsx
```

Full details: `assets/README.md`.
