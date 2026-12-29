import { cn } from "@/lib/cn";
import type { Note } from "@/lib/notes";
import { NoteLink } from "./note-link";
import { NoteTags, NoteWhen } from "./note-meta";
import { NoteOpening } from "./note-opening";

/**
 * Notes newest first (ADR 0033): the date and reading time on the left, the title, summary and
 * tags on the right. On the Notes page the newest one is set larger.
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
    <ol>
      {notes.map((note, i) => (
        <li
          key={note.slug}
          className="grid gap-x-10 gap-y-2 border-t border-rule py-7 md:grid-cols-[minmax(0,1fr)_minmax(0,3fr)]"
        >
          <div className="pt-1 text-sm text-muted">
            <NoteWhen note={note} />
          </div>
          <article className="grid max-w-[46rem] gap-2">
            <Heading
              className={cn(
                "font-medium tight-title",
                headingLevel === 2 && i === 0 ? "text-2xl" : "text-xl",
              )}
            >
              <NoteLink
                href={`/notes/${note.slug}`}
                title={note.title}
                opening={<NoteOpening note={note} />}
                data-track-placement={placement}
                className="text-ink decoration-2 underline-offset-[0.2em] hover:underline"
              />
              {note.status === "draft" && (
                <span className="ml-3 align-middle text-xs font-normal text-muted">Draft</span>
              )}
            </Heading>
            <p className="text-muted">{note.summary}</p>
            <NoteTags tags={note.tags} />
          </article>
        </li>
      ))}
    </ol>
  );
}
