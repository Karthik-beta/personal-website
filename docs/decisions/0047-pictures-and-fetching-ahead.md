# 0047: How pictures load, and more fetched ahead

- Status: Accepted
- Date: 2026-12-29
- Adds to: [0043](0043-no-waiting.md)

## Context

Karthik asked for the best modern way to load images, chosen by what helps rather than by fashion,
and for aggressive prefetching across the site.

## Decision

1. **AVIF first, WebP where a browser lacks it.** On seven of the site's pictures at 1200 px, AVIF was
   7 to 46% smaller than WebP, at similar or better measured quality on most.
2. **Six sizes instead of Next's fifteen.** The first request for a size waited 0.98 s while Vercel
   made it, and later ones 0.16 to 0.21 s. Fewer sizes means fewer first requests.
3. **A tiny blurred copy holds each picture's place** (LQIP, about 90 bytes, in the HTML). It needs no
   request and no JavaScript.
4. **The picture comes into focus out of that blur** over 0.35 s. Pictures already in the browser's
   cache appear at once, and "reduce motion" skips the effect. One component, `Photo`, does this for
   every picture.
5. **More is fetched ahead** once a page is loaded and quiet: every main page and now every case study,
   and About's first photo from any page. While a film plays, the next film's picture and playlists are
   fetched. Pointing at a film in the playlist does the same for that film.

## Looked at and left out

- **BlurHash and ThumbHash:** each needs a decoder, for a result close to the tiny copy's.
- **Progressive JPEG:** larger than WebP on almost every picture, and no better in quality.
- **An image service:** Vercel already resizes, converts and caches near the visitor.

## Trade-offs

- Making an AVIF takes longer than a WebP, so the first visitor to need a size waits a little more,
  with the blurred copy on screen.
- Fetching ahead costs data the visitor may never use. It stops with data saver on or on 2G, and
  fetches only pages on 3G.
