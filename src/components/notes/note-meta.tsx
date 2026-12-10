import type { Note } from "@/lib/notes";
import { formatNoteDate } from "@/lib/notes";
import { readingLabel } from "@/lib/reading-time";

/** The time margin for a note: when it was published (and updated), and how long it takes. */
export function NoteWhen({ note, updated = false }: { note: Note; updated?: boolean }) {
  return (
    <>
      {note.publishedAt ? (
        <p>
          <time dateTime={note.publishedAt}>{formatNoteDate(note.publishedAt)}</time>
        </p>
      ) : (
        <p>Not published</p>
      )}
      {updated && note.updatedAt && (
        <p>
          Updated <time dateTime={note.updatedAt}>{formatNoteDate(note.updatedAt)}</time>
        </p>
      )}
      <p>{readingLabel(note.readingMinutes)}</p>
    </>
  );
}

/** Tags as a plain list in muted text. */
export function NoteTags({ tags }: { tags: readonly string[] }) {
  if (tags.length === 0) return null;
  return (
    <ul aria-label="Tags" className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      {tags.map((tag) => (
        <li key={tag}>{tag}</li>
      ))}
    </ul>
  );
}
