import Link from "next/link";
import { Ledger, LedgerRow } from "@/components/site/ledger";
import type { Note } from "@/lib/notes";
import { NoteTags, NoteWhen } from "./note-meta";

export type NoteRowProps = {
  note: Note;
  /** For the note_open event: where on the site the list is. */
  placement: string;
  headingLevel?: 2 | 3;
  /** Tags too, on /notes; the home page leaves them out. */
  tags?: boolean;
};

/** One note as a ledger row: the date and reading time, the title, then the summary. */
export function NoteRow({ note, placement, headingLevel = 2, tags = false }: NoteRowProps) {
  const Heading = `h${headingLevel}` as const;
  return (
    <LedgerRow
      label={<NoteWhen note={note} />}
      title={
        <Heading className="text-lg headline-sm">
          <Link
            href={`/notes/${note.slug}`}
            data-track="note_open"
            data-track-placement={placement}
            className="decoration-1 underline-offset-[0.2em] hover:underline"
          >
            {note.title}
          </Link>
          {note.status === "draft" && (
            <span className="ml-3 align-middle text-xs font-normal text-muted">Draft</span>
          )}
        </Heading>
      }
    >
      <p>{note.summary}</p>
      {tags && <NoteTags tags={note.tags} />}
    </LedgerRow>
  );
}

/** Every note, newest first (ADR 0033; rows since ADR 0038). */
export function NoteList({ notes, placement }: { notes: Note[]; placement: string }) {
  return (
    <Ledger>
      {notes.map((note) => (
        <NoteRow key={note.slug} note={note} placement={placement} tags />
      ))}
    </Ledger>
  );
}
