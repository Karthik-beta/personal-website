// The Blinkql replay (ADR 0038): a 10,000-row result drawn two ways. The times are the ones
// published in the Blinkql case study and in the note "A SQL workbench that runs entirely in the
// browser" (experiment P-04), measured with 50 columns.
export const race = {
  title: "Drew only the rows you can see",
  lead: "Blinkql used to draw all 10,000 rows of a result before showing it. Run both to feel the difference.",
  all: { label: "Draw all 10,000 rows", seconds: 13, result: "13 s" },
  // "Under 0.1 s" is the published figure, so the replay shows it a moment before that.
  view: { label: "Draw only the rows in view", seconds: 0.095, result: "under 0.1 s" },
  note: "Both sides are Blinkql, before and after the change. The replay uses times measured with 50 columns on a Core i5-8250U laptop. The cells are drawn for illustration.",
  actions: { run: "Run both", running: "Running", again: "Run both again" },
};
