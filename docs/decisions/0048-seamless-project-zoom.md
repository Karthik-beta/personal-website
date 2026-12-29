# 0048: The project zoom never stops

- Status: Accepted
- Date: 2026-12-29
- Changes: [0038](0038-one-light.md) (the zoom on the home page)

## Context

Karthik asked for the project zoom to be documented and made lighter, and for the change from one
project to the next to feel seamless. It stopped at every picture, covered the old picture with a
square that faded in, and cut to a project when a visitor picked it.

## Decision

1. **One camera movement without end.** It slows down at each picture but never stops, so the end of
   one turn and the start of the next match in picture, size and speed.
2. **A picture closes up tile by tile** into one tile of the next, instead of being covered.
3. **A pick goes on from what is on screen.** The name and caption change at once, and the zoom goes
   straight to that project.
4. **Tiles shrink away before the edge of the canvas.** The first version filled it to the edge, and
   Karthik found the area too small: cut tiles made it look like a window.
5. **Lighter drawing.** Whole pictures are drawn once and resized, and other tiles are filled one at a
   time.

The full description, with the measurements, is [16: The project zoom](../design/16-project-zoom.md).

## Consequences

- Graphics time for each frame fell by more than a third. The page's own time rose by about 0.1 ms a frame.
- After a pick, the picture takes up to about five seconds to arrive, where it used to take 3.6. The
  list and caption answer at once.
- Standing still would cost less than moving slowly. The slow movement was chosen because a stop is
  what made the joins visible.
