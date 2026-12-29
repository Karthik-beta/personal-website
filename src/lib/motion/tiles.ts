// Pictures built from tiles, for the case studies' link-preview images (ADR 0040).
// Rows of characters: # dark, + quiet, o lit, anything else empty.

const round = (size: number, char: (x: number, y: number, distance: number) => string) =>
  Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, column) => {
      const c = (size - 1) / 2;
      const distance = Math.hypot(column - c, row - c);
      return distance > size / 2 ? "." : char(column - c, row - c, distance);
    }).join(""),
  );

const clockHand = (x: number, y: number) =>
  (x === 0 && y <= 0 && y > -5) || (y === 0 && x > 0 && x < 4);

/** A dashboard, a clock and a table. */
export const tileRows = () => [
  [
    "############",
    "#o##########",
    "############",
    "#++++++++++#",
    "#+++++++oo+#",
    "#+++++++oo+#",
    "#++++##+oo+#",
    "#++++##+oo+#",
    "#+##+##+oo+#",
    "#+##+##+oo+#",
    "############",
  ],
  round(13, (x, y, d) => (d > 5.2 ? "#" : clockHand(x, y) ? "o" : "+")),
  [
    "#############",
    "#############",
    "+++#++++#++++",
    "+++#++++#++++",
    "#############",
    "ooo#oooo#oooo",
    "ooo#oooo#oooo",
    "#############",
    "+++#++++#++++",
    "+++#++++#++++",
  ],
];
