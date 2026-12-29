# 15: The hero section

- Status: describes the hero as built on the `redesign-one-light` branch on 2026-12-29 (commit
  `aa974a8`)
- Decision record: [ADR 0038](../decisions/0038-one-light.md)

The hero is the first screen of the home page. This document says what it shows, how it works and
how fast it is.

## What a visitor sees

| Part         | Content                                                                                                                                |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| Headline     | "It's always daytime for someone. I want to build for all of them."                                                                    |
| Lead         | "I'm an AI-native full-stack engineer. I was the only engineer at two companies, and took their software to 30+ customer deployments." |
| Button       | "Email me", which opens the visitor's email app                                                                                        |
| Availability | "Available now, in Bengaluru or remote in India"                                                                                       |
| Picture      | One light that becomes the lights of the whole Earth, then one light again, without end                                                |
| Count        | A line at the bottom left: "It starts with one person.", then a number that grows to "8 billion people"                                |
| Pause button | Small, at the bottom right                                                                                                             |

From 768 px wide, the words are on the left and the Earth on the right, in a section at least as
tall as the screen below the header. On a phone, the Earth is above the words. The section is always
dark, in both themes.

## The animation

One loop lasts 14 seconds. These are the times within it:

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
- It draws at the screen's sharpness, up to 2 pixels per CSS pixel.

**Tests that hold this in place**

- `src/lib/motion/globe.test.ts` compares every dot, colour and caption with a saved copy, at nine
  moments of the loop on two screen sizes.
- `src/lib/motion/player.test.ts` checks playing, pausing, the still frame and the drawing size.

If one of these fails, the hero looks or behaves differently. Update the saved copy
(`bun test src/lib/motion --update-snapshots`) only when that was the aim.

## How it works

| File                                | Job                                                                                   |
| ----------------------------------- | ------------------------------------------------------------------------------------- |
| `src/content/home.ts` (`hero`)      | All the words                                                                         |
| `src/components/home/hero.tsx`      | Layout and text. Rendered on the server, so the words are in the page's HTML          |
| `src/components/home/globe.tsx`     | The canvas, the count and the pause button. Runs in the browser                       |
| `src/components/home/use-player.ts` | Starts the loop when React is ready, and stops it when the visitor leaves the page    |
| `src/lib/motion/player.ts`          | The clock: one drawing per screen refresh, only while the hero is on screen           |
| `src/lib/motion/globe.ts`           | The drawing: camera, dots, daylight and count                                         |
| `src/lib/motion/world.ts`           | Which grid points are land, from `src/content/world-map.json`                         |
| `src/lib/motion/palette.ts`         | The colours, repeated from `globals.css` because a canvas can't read Tailwind classes |

There is no video, image or animation library. The drawing code and its map are 3.3 KB compressed.

**What happens on a visit:**

1. The HTML arrives with all the words. The browser shows them as soon as the page's styles load.
2. The canvas is empty: there is nothing to see where the Earth will be.
3. The page's JavaScript (about 190 KB compressed, nearly all of it React and Next.js) downloads and
   starts.
4. React takes over the page, and only then does the hero's code run and draw the first frame.
5. The loop begins at 0 s, with one light.

## Accessibility

- The canvas has a text description, and the count is hidden from screen readers because it changes
  many times a second.
- With "reduce motion" on, the loop doesn't run. One still frame shows the whole Earth.
- The pause button stops the loop (WCAG 2.2.2).

## Speed today

Measured on the branch's Vercel preview in headless Chromium on 2026-12-29, with an empty cache. The
phone is simulated: a 390 × 844 screen, a processor slowed 4 times, and a slow 4G connection
(1.6 Mbps, 150 ms delay). It was run five times; the desktop, on a normal connection, once.

| Moment after opening the page     | Desktop | Slow phone   |
| --------------------------------- | ------- | ------------ |
| Words appear                      | 0.4 s   | 1.4 to 1.6 s |
| First light appears               | 0.5 s   | 3.2 to 3.6 s |
| Whole Earth appears (5.7 s later) | 6.2 s   | 8.9 to 9.3 s |

| Cost of one frame (16.7 ms available at 60 per second) | Desktop | Slow phone |
| ------------------------------------------------------ | ------- | ---------- |
| Typical                                                | 1.2 ms  | 4.7 ms     |
| Slowest 1 in 20                                        | 2.3 ms  | 20.2 ms    |

These are the times spent in the page's code. They leave out the graphics work the browser does
afterwards. A real phone hasn't been tested.
