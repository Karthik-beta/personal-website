# 0051: Pages for the X ads

- Status: Accepted
- Date: 2026-12-30
- Changes: [0044](0044-later-tags-more-events.md) (when the tags load)

## Context

Karthik is running a few small ads on X to meet people who hire engineers. Most of them open on a
phone, inside the X app, and stay a few seconds. The home page tells the whole story; an ad needs a
page that carries on from the sentence that was pressed.

## Decision

1. **One page for each ad:** `/hello/bugs`, `/hello/speed` and `/hello/footnotes`. The first phone
   screen shows who Karthik is, the ad's claim, something to press that proves it, and a button that
   opens a message on X.
2. **The ad's picture is the page's link preview**, drawn by `src/lib/og-hello.tsx`, so the two
   always match.
3. **Not in search results, the sitemap or the Markdown copies.** Everything on them is already on
   pages that are.
4. **For visitors from an X ad (`twclid` in the address), the tags load as soon as the page has**, not
   3 seconds later. Many ad visitors are gone by then and were never counted.
5. **New event `dm_click`**, for the message button. X counts it as a contact, like `email_click`.
6. **`/hello/speed` has its own layout** (added the same day). An engineer who pressed the ad wrote
   that it promised architecture and the page had none. It now draws all 120 measured runs and
   explains each failure, in place of the race of dots.
7. **`/hello/bugs` follows the same layout** (added the same day). Its lights are sorted by how many
   simulated runs each bug survived, and pressing one shows the code change behind it.
8. **`/hello/footnotes` shows a cut of the real resume** (added the same day): four lines and their
   margin notes, read from `resume.json`, so the page can't say anything the resume doesn't.

## Consequences

- The runs on the speed page are copied from Blinkql's P-08 write-up; a test compares them with its
  published medians.
- The bugs and their code repeat Bellrope's `tests/gates/planted.mjs`, and the run numbers come from
  its nightly job of 29 December 2026. If that list changes, change `src/content/hello.ts` with it.
- These visitors' phones do a little more work during the first seconds.
- When the ads are over, the pages can stay: old links to them keep working.
