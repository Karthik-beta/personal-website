# 0049: Pages ready after a build

- Status: Proposed
- Date: 2026-12-29
- Changes: [0033](0033-notes-from-a-github-repo.md) (notes), [0043](0043-no-waiting.md) (pages fetched ahead)

## Context

Karthik found that the first press on a note, and on About after a new build, did nothing for a
while, and that later presses were fast. Vercel's CDN keeps copies of pages in many cities, but every
build empties them. The first request in a city then goes to the United States: 0.5 to 0.8 seconds
from Bengaluru, over a second on a slow phone, with nothing on screen changing. Pages fetched ahead
also expired after five minutes, so a long read brought the wait back.

## Decision

1. **Mumbai is filled after every build.** A GitHub workflow waits until the new build is live, then
   calls `/api/warm`. That function runs in Mumbai and fetches every page, the parts links ask for,
   and the scripts, styles and fonts. It fails visibly if Mumbai didn't answer.
2. **Published notes do the same.** The notes webhook runs in Mumbai and fetches what changed.
3. **Pages fetched ahead last an hour**, not five minutes.
4. **A press always shows something.** After 100 ms, a thin yellow light runs along the top of the
   window until the page is there. A note goes further: its title, summary and date appear at once,
   where the finished page has them, with quiet bars for the text.

## Consequences

- Only Mumbai is filled. The first visitor elsewhere still waits once in each city, with the light.
- Vercel may drop copies that nobody asks for. The light covers that too.
- Optimised pictures aren't filled: there are many sizes, and they never hold up a page.
- A tab left open for an hour may show a page as it was up to an hour ago. A reload is always current.
- `/api/warm` is public but answers from the cache until the next build, so calling it does no work.
- No browser runs, so no analytics tag does, and nothing is counted as a visit.
