# 16: The project zoom

- Status: Approved (2026-12-29)
- Decision records: [ADR 0038](../decisions/0038-one-light.md),
  [ADR 0048](../decisions/0048-seamless-project-zoom.md)
- The version before ADR 0048 is in this file's last section, and in the code at commit `7cfd167`.

The project zoom is the section below the hero on the home page. Tiles draw one picture for each
project. This document says what it shows, how it works and what it costs.

## What a visitor sees

| Part         | Content                                                                                            |
| ------------ | -------------------------------------------------------------------------------------------------- |
| Picture      | Five pictures made of tiles, in one endless zoom: a dashboard, a clock, a table, a bell, the world |
| Project list | Aria, workclock, Blinkql, Bellrope and Next. The one on screen has a yellow light                  |
| Caption      | One line about that project, and its link                                                          |
| Pause button | Small, beside the last project                                                                     |

From 768 px wide the picture is on the left and the list on the right. On a phone the picture is above
the list.

## The animation

One picture turns into the next every 6.2 seconds. All five take 31 seconds, then start again. A
visit begins 3.7 seconds into the first turn, when Aria's dashboard is nearly in view.

| Part of the turn | What happens                                                                           |
| ---------------- | -------------------------------------------------------------------------------------- |
| 0%               | The picture before is whole, and slowly moving away                                    |
| 10 to 25%        | It moves away faster                                                                   |
| 25 to 38%        | Its gaps fill, starting near the middle, until it is one dark tile of the next picture |
| 38 to 90%        | The other tiles grow around it, until the next picture is whole                        |
| 100%             | The next picture is whole, still slowly moving away                                    |

![One turn, from the dashboard to the clock, then the start of the next](images/zoom-now.webp)

## Rules to keep

- **The end of a turn and the start of the next are the same picture**, at the same size and speed.
- **The camera never stops.** On a whole picture it still moves away, at about 3% a second.
- **Nothing appears or disappears at once.** A picture closes up tile by tile. New tiles grow
  outwards from the first one, in an uneven edge.
- **The edge of the canvas never shows.** Tiles shrink to nothing before they reach it, so the picture
  sits in open space, not in a window.
- **A pick goes on from what is on screen.** The list and the caption change at once. The picture
  under way finishes quickly, the zoom goes straight to the picked project, and it stays there.
- It draws only while it is on screen, and stops while a page the visitor chose is opening.
- Playing again after a pause goes on from the same picture.

**Tests that hold this in place**

- `src/lib/motion/tiles.test.ts` checks that no tile is cut, that both sides of every join match in picture, size and
  speed, and compares six moments of each turn with a saved copy, on two screen sizes.
- `src/lib/motion/player.test.ts` checks playing, pausing and picking.

## How it works

| File                               | Job                                                 |
| ---------------------------------- | --------------------------------------------------- |
| `src/content/home.ts` (`showcase`) | All the words                                       |
| `src/components/home/showcase.tsx` | Layout, the list, the captions and the pause button |
| `src/lib/motion/player.ts`         | The clock, shared with the hero                     |
| `src/lib/motion/tiles.ts`          | The pictures and the drawing                        |

The world picture uses the same map as the hero. There is no video, image or animation library.

Three choices keep the drawing cheap:

- **A whole picture is drawn once**, kept as an image and then only resized.
- **Other tiles are filled one at a time.** The graphics chip draws a single square by itself. One
  outline of two hundred squares has to be worked out by the processor first.
- **Tiles outside the canvas are skipped.**

## Accessibility

- The canvas has a text description. The list and captions are real text and buttons.
- With "reduce motion" on, nothing moves. One whole picture shows, and picking a project changes it.
- The pause button stops the loop (WCAG 2.2.2).

## Speed

Processor time for each drawn frame, in Chrome on a laptop with an Intel UHD 620 graphics chip, on
2026-12-29. The canvas is 634 × 640 at 2 pixels per CSS pixel. Each number is the average of seven
parts of a turn, with the median of three rounds for each. These numbers vary from run to run, so
compare them only within the table.

|          | Empty canvas | Before  | Now     |
| -------- | ------------ | ------- | ------- |
| Page     | 1.63 ms      | 1.62 ms | 1.76 ms |
| Graphics | 2.30 ms      | 4.81 ms | 2.96 ms |
| Both     | 3.93 ms      | 6.43 ms | 4.72 ms |

Most of what is left is the cost of showing any new frame at all, which only drawing less often
would lower. A real phone hasn't been tested.

## Before ADR 0048

Recorded at commit `7cfd167`. Each picture took 3.6 seconds to come in and then stood still for 2.6.

- The camera stopped at every picture and started again from zero.
- The picture before was covered by a dark square that faded in over it, over the first 28% of the
  zoom.
- Picking a project cut straight to the start of its zoom, whatever was on screen.
- The picture was drawn again for every frame while it stood still.

The top row is one turn. The bottom row is the five whole pictures.

![The zoom before ADR 0048](images/zoom-before.webp)
