# 0043: No waiting: the hero draws first, pages are fetched ahead

- Status: Accepted
- Date: 2026-12-29
- Changes: [0038](0038-one-light.md)

## Context

Karthik wanted the hero to appear at once and the whole site to feel quick. On a simulated slow phone
the words appeared after 1.5 seconds, but the Earth's space stayed empty until about 3.5 seconds, and
the whole Earth took about 9. Drawing was not the cause: the hero waited for React, then started from
a single light. Menu pages were only fetched once the phone menu was open.

## Decision

1. **The hero starts from the page's HTML.** A small script (3 KB compressed) after the canvas starts
   the loop while the page is still loading. React then takes over the running loop.
2. **The loop opens on the whole Earth**, which turns, shrinks to one light and grows again. The loop
   itself, and every picture in it, is unchanged.
3. **The animation gives way.** It stops while another page opens, and takes at most a third of a slow
   device's time.
4. **Main pages are fetched ahead**, once a page has loaded and is quiet: home, Open source, Notes,
   About and Resume. From the home page, so is About's first photo. Notes are fetched when a link to
   them is on screen. Nothing is fetched ahead with data saver on or on a 2G connection, and the photo
   is skipped on 3G.
5. **Pictures have a placeholder.** Photos and screenshots show a blurred copy of themselves. Images
   from the notes repo, and the Aria recording's first picture, show a quiet moving tint (a skeleton).
6. **The recording's first picture loads only when it is near the screen**, and only for the theme in
   use. The video starts to download when a pointer or the keyboard reaches it.

## Tried and dropped

- **Styles inside the HTML** (`experimental.inlineCss`): the words appeared no sooner, and the page
  went from 23 KB to 37 KB.
- **WebAssembly:** not tried. The wait was for code to load, and it would add more.

## Trade-offs

- "It starts with one person." is no longer the first thing a visitor reads. It comes round about 8
  seconds in.
- The hero's code is sent twice: in the home page's HTML and in the JavaScript that draws it after a
  page change. That is 3 KB.
- The script is a built file (`bun run hero:build`). A test fails if it is out of date.
- Fetching ahead costs each visitor about 80 KB, plus 95 to 115 KB for the photo.
- The pause button works only once React is ready, 1 to 2 seconds after the Earth on a slow phone.
