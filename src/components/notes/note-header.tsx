import { MarginGrid } from "@/components/home/margin-grid";
import { TextLink } from "@/components/ui/text-link";
import { getCaseStudy, type Slug } from "@/content/case-studies";
import { cn } from "@/lib/cn";
import type { Note } from "@/lib/notes";
import { NoteTags, NoteWhen } from "./note-meta";

/** The top of a note. A note that is still opening shows the same one, so nothing moves when the
 *  rest arrives. */
export function NoteHeader({ note, as: Title = "h1" }: { note: Note; as?: "h1" | "p" }) {
  const study = note.project ? getCaseStudy(note.project as Slug) : undefined;
  return (
    <MarginGrid margin={<NoteWhen note={note} updated />}>
      <header
        className={cn("grid gap-4", note.layout === "essay" ? "max-w-[36rem]" : "max-w-[65ch]")}
      >
        <Title className="text-3xl font-medium tight-heading text-balance">{note.title}</Title>
        <p className="text-lg">{note.summary}</p>
        <NoteTags tags={note.tags} />
        {study && (
          <p className="text-sm">
            From the work on{" "}
            <TextLink
              href={`/work/${study.slug}`}
              data-track="case_study_open"
              data-track-placement="note"
            >
              {study.title}
            </TextLink>
          </p>
        )}
      </header>
    </MarginGrid>
  );
}
