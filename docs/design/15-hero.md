# 15: The hero section

- Status: Approved (2026-12-29)
- Decision records: [ADR 0038](../decisions/0038-one-light.md),
  [ADR 0043](../decisions/0043-no-waiting.md)
- The version before ADR 0043 is in this file's history, at commit `7a8ac7a`.

The hero is the first screen of the home page. This document says what it shows, how it works and
how fast it is.

## What a visitor sees

| Part         | Content                                                                                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Headline     | "It's always daytime for someone. I want to build for all of them."                                                                    |
| Lead         | "I'm an AI-native full-stack engineer. I was the only engineer at two companies, and took their software to 30+ customer deployments." |
| Button       | "Email me", which opens the visitor's email app                                                                                        |
| Availability | "Available now, in Bengaluru or remote in India"                                                                                       |
| Picture      | The whole Earth, which turns, becomes one light, then grows into the whole Earth again, without end                                    |
| Count        | A line at the bottom left: "8 billion people", then "It starts with one person." and a number that grows back                          |
| Pause button | Small, at the bottom right                                                                                                             |

From 768 px wide, the words are on the left and the Earth on the right, in a section at least as
tall as the screen below the header. On a phone, the Earth is above the words. The section is always
dark, in both themes.

## The animation

One loop lasts 14 seconds. A visit begins at 5.7 seconds, on the whole Earth. These are the times
within the loop:

| Time    | Picture                                                                   | Count                      |
| ------- | ------------------------------------------------------------------------- | -------------------------- |
| 0 s     | One glowing light                                                         | It starts with one person. |
| 3.5 s   | Lights spreading over the land                                            | 1 million people           |
| 5.7 s   | The whole Earth, which then turns once                                    | 8 billion people           |
| To 14 s | The Earth shrinks to one light, which is the first light of the next loop | It starts with one person. |

- The land is lit where it is daytime at that moment, worked out from the visitor's clock.
- The first light is the point nearest Bengaluru. It isn't labelled.
- The picture is dots on a 2-degree map grid: 2,804 on land and 7,723 at sea. The sea dots are only
  drawn while the Earth shrinks.

The same five moments (0.6, 3.5, 5.7, 8 and 11 seconds) on a desktop and a phone, at 12:00 UTC on
29 December 2026:

![The hero on a desktop at five moments of its loop](images/hero-desktop.webp)

![The hero on a phone at five moments of its loop](images/hero-phone.webp)

## Rules to keep

A new version of the hero must keep these, unless a decision record changes one.

**Size and place of the Earth**

| Canvas width     | Radius of the whole Earth                             | Centre, across | Centre, down         |
| ---------------- | ----------------------------------------------------- | -------------- | -------------------- |
| 768 px or more   | The smaller of 42% of the height and 25% of the width | 73.5% of width | 50% of height        |
| Less than 768 px | 40% of the width                                      | Middle         | The radius plus 8 px |

**Colour**

- Lit land is `#ffc857` and the sea is `#0c4250`. Land in the dark is a dim blue-green, with four
  shades between the two for places near sunrise and sunset.
- While the Earth is still filling, every light is yellow. Night falls as the whole Earth comes into
  view, and lifts again as it shrinks.

**Movement**

- The last frame of a loop and the first frame of the next are the same picture.
- The camera never stops. It slows down at the whole Earth and, a little, at the single light.
- The Earth makes one full turn, and only between the whole Earth and the shrink.
- Lights spread outwards from the first one, in a slightly uneven edge.

**Playing**

- It draws only while the hero is on screen and the tab is in front. After a gap, it goes on from the
  same picture.
- Pausing keeps the picture. Playing goes on from there.
- It stops while a page the visitor chose is opening.
- On a slow device it draws less often, at the same speed, so it uses at most a third of the time.
- It draws at the screen's sharpness, up to 2 pixels per CSS pixel.

**Tests that hold this in place**

- `src/lib/motion/globe.test.ts` compares every dot, colour and caption with a saved copy, at nine
  moments of the loop on two screen sizes.
- `src/lib/motion/hero.test.ts` checks that the loop opens on the whole Earth, that React doesn't
  start a second one, and that the built script is up to date.
- `src/lib/motion/player.test.ts` checks playing, pausing, the still frame and the drawing size.

If one of these fails, the hero looks or behaves differently. Update the saved copy
(`bun test src/lib/motion --update-snapshots`) only when that was the aim.

## How it works

| File                                | Job                                                                                     |
| ----------------------------------- | --------------------------------------------------------------------------------------- |
| `src/content/home.ts` (`hero`)      | All the words                                                                           |
| `src/components/home/hero.tsx`      | Layout and text. Rendered on the server, so the words are in the page's HTML            |
| `src/components/home/globe.tsx`     | The canvas, the count and the pause button. Runs in the browser                         |
| `src/components/home/use-player.ts` | Hands the loop to React, and stops it when the visitor leaves the page                  |
| `src/lib/motion/hero.ts`            | Starts the loop, and lets React take over one that is already running                   |
| `src/lib/motion/hero-inline.ts`     | What the script in the HTML runs. `bun run hero:build` turns it into `hero-inline.json` |
| `src/lib/motion/player.ts`          | The clock: one drawing per screen refresh, only while the hero is on screen             |
| `src/lib/motion/globe.ts`           | The drawing: camera, dots, daylight and count                                           |
| `src/lib/motion/world.ts`           | Which grid points are land, from `src/content/world-map.json`                           |
| `src/lib/motion/palette.ts`         | The colours, repeated from `globals.css` because a canvas can't read Tailwind classes   |

There is no video, image or animation library. The drawing code and its map are 3.5 KB compressed.

Holding the Earth finds the visitor's own light (ADR 0045). From then on, one white dot at that place
is drawn over the usual lights while the whole Earth is in view. Nobody else sees any difference.

After changing anything the hero draws with, run `bun run hero:build`.

**What happens on a visit:**

1. The HTML arrives with all the words and the hero's script.
2. As soon as the styles load, the script draws the whole Earth, together with the first words.
3. The rest of the JavaScript loads, and React takes over the running loop. Nothing on screen changes.

After a page change inside the site, the script doesn't run: React starts the loop itself.

## Accessibility

- The canvas has a text description, and the count is hidden from screen readers because it changes
  many times a second.
- With "reduce motion" on, the loop doesn't run. One still frame shows the whole Earth.
- The pause button stops the loop (WCAG 2.2.2).

## Speed

Measured on the branch's Vercel previews in headless Chromium on 2026-12-29, with an empty cache. The
phone is simulated: a 390 × 844 screen, a processor slowed 4 times, and a slow 4G connection
(1.6 Mbps, 150 ms delay). Times vary by a few tenths of a second between runs. A real phone hasn't
been tested.

| Moment after opening the page | Before       | Now          |
| ----------------------------- | ------------ | ------------ |
| Slow phone: words             | 1.4 to 1.6 s | 1.3 to 2.0 s |
| Slow phone: whole Earth       | about 9 s    | 1.1 to 1.8 s |
| Desktop: whole Earth          | about 6 s    | 0.2 to 0.3 s |

Before the change, one frame typically took 1.2 ms of the page's code on the desktop and 4.7 ms on the
slow phone, out of 16.7 ms available at 60 frames per second.
