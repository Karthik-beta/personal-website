// The only tags a note may carry (at most three per note). Karthik's list: change it here.
export const noteTags = [
  "Backend",
  "Frontend",
  "Open source",
  "Tooling",
  "Shipping",
  "Notes on work",
] as const;

export type NoteTag = (typeof noteTags)[number];
