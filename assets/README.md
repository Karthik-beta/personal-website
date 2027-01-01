# assets

Source files for the site's visual identity. Nothing in this folder is served directly: the build
and `scripts/build-brand.py` turn these into the files the site uses. See
[ADR 0012](../docs/decisions/0012-assets-generated-in-code.md) and
[08: Imagery and identity](../docs/design/08-imagery-and-identity.md).

## Structure

```text
assets/
├── fonts/
│   ├── FamiljenGrotesk[wght].ttf       # The site's font, latin letters, as Google Fonts serves it
│   ├── OFL-FamiljenGrotesk.txt         # Its licence (SIL Open Font License 1.1)
│   └── static/                         # Generated: exact static instances (see below)
├── brand/                              # Generated: the K mark (ADR 0042)
│   ├── monogram.svg                    # Pale K, yellow light, on night (primary)
│   ├── monogram-ink.svg                # All night, transparent background
│   ├── monogram-white.svg              # All white, transparent background
│   └── monogram-512.png                # Raster, for profile pictures
└── photo/
    ├── karthik-parameshwara-portrait.jpg  # 864 × 1080 (4:5), master
    ├── karthik-parameshwara-square.jpg    # 640 × 640 head and shoulders, used in Contact
    └── about/                             # The About page: each photo and its poster, same crop (ADR 0039)
```

## Generated files

Run after changing the font, or the mark's shape or colours:

```bash
bun run brand
```

This runs `python -I scripts/build-brand.py` (needs Python with `fonttools` and `Pillow`) and
regenerates:

| Output                                  | Used for                                                    |
| --------------------------------------- | ----------------------------------------------------------- |
| `assets/fonts/static/*.ttf`             | Link-preview images (`src/lib/og.tsx`)                      |
| `assets/brand/*`                        | The mark, for use outside the site                          |
| `src/app/icon.svg`                      | Favicon (modern browsers)                                   |
| `src/app/favicon.ico`                   | Favicon fallback: 16, 32, 48 px (16 px tuned for sharpness) |
| `src/app/apple-icon.png`                | iOS home screen, 180 px                                     |
| `src/components/site/monogram-paths.ts` | The `<Monogram>` component in the nav                       |

Never edit generated files by hand; change the script and re-run it.

## Photo

Provided by Karthik. Cropped (bottom trimmed; square head-and-shoulders version), renamed,
and saved as JPEG with author, copyright and description in the EXIF metadata. The site serves it
through `next/image`, which re-encodes it (AVIF/WebP) and strips metadata. The favicon is a
letter: a face is unrecognisable at 16 px.

Job application forms ask for a link to a photo: `https://karthik.nz/photo.jpg`. It serves
the square photo and counts each opening ([ADR 0052](../docs/decisions/0052-photo-link.md)).

## Link-preview (Open Graph) images

Not stored here. Each page's `opengraph-image.tsx` renders its own through `src/lib/og.tsx`, with
the artwork in `src/lib/og-art.ts` ([ADR 0040](../docs/decisions/0040-search-and-link-previews.md)).

## Licences

- **Instrument Sans** (`fonts/OFL.txt`) and **Familjen Grotesk** (`fonts/OFL-FamiljenGrotesk.txt`):
  SIL Open Font License 1.1. Redistribution with the
  licence is allowed.
- **Everything else here** (monogram, photo): all rights reserved. See the repository `LICENSE`.
