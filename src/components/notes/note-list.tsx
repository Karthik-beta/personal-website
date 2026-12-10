import Link from "next/link";
import { TimeRow } from "@/components/site/time-row";
import type { Note } from "@/lib/notes";
import { NoteTags, NoteWhen } from "./note-meta";

/**
 * Notes as entries in the time margin (ADR 0033, layout A): the date and reading time on the
 * left, the title, summary and tags on the right, newest first.
 */
export function NoteList({
  notes,
  placement,
  headingLevel = 2,
}: {
  notes: Note[];
  /** For the note_open event: where on the site the list is. */
  placement: string;
  headingLevel?: 2 | 3;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <ol className="grid gap-8">
      {notes.map((note) => (
        <li key={note.slug}>
          <TimeRow when={<NoteWhen note={note} />}>
            <article className="grid gap-2">
              <Heading className="text-xl font-semibold stretch-title">
                <Link
                  href={`/notes/${note.slug}`}
                  data-track="note_open"
                  data-track-placement={placement}
                  className="text-ink decoration-2 underline-offset-[0.2em] hover:underline"
                >
                  {note.title}
                </Link>
                {note.status === "draft" && (
                  <span className="ml-3 align-middle text-xs font-normal text-muted">Draft</span>
                )}
              </Heading>
              <p className="text-muted">{note.summary}</p>
              <NoteTags tags={note.tags} />
            </article>
          </TimeRow>
        </li>
      ))}
    </ol>
  );
}
