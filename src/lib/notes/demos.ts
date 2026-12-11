// The demos a note may embed with ```demo <name> (ADR 0035). Each is a client island in
// src/components/notes/demos/, loaded only on notes that use it. Add a name here and there together.
export const noteDemos = ["overnight-shift"] as const;
export type NoteDemo = (typeof noteDemos)[number];

export const isNoteDemo = (name: string): name is NoteDemo =>
  (noteDemos as readonly string[]).includes(name);
