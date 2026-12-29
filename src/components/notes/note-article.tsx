import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { MarginGrid } from "@/components/home/margin-grid";
import { JsonLd } from "@/components/site/json-ld";
import { TrackView } from "@/components/site/track-view";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import { getCaseStudy, type Slug } from "@/content/case-studies";
import { cn } from "@/lib/cn";
import { formatNoteDate, type Note } from "@/lib/notes";
import { noteStructuredData } from "@/lib/structured-data";
import { NoteBody, NoteHero } from "./note-body";
import { NoteTags, NoteWhen } from "./note-meta";

/** One note: the case-study page's shape, with the note's own Markdown as the body. */
export function NoteArticle({
  note,
  older,
  newer,
  draft = false,
  previewRef,
}: {
  note: Note;
  older?: Note;
  newer?: Note;
  /** Draft previews get no structured data and no onward links. */
  draft?: boolean;
  /** The branch a draft preview reads its images from. */
  previewRef?: string;
}) {
  const study = note.project ? getCaseStudy(note.project as Slug) : undefined;
  const onward = [newer, older].filter((other): other is Note => Boolean(other));

  return (
    <main
      id="content"
      className="pt-8 pb-16 lg:pt-12 lg:pb-24"
      // The note's accent (ADR 0035) colours only its rules, caption marks and callout bars.
      data-accent={note.accent}
    >
      {!draft && <JsonLd data={noteStructuredData(note)} />}
      <Container className="grid gap-10 md:gap-12">
        <MarginGrid>
          <TextLink
            href="/notes"
            kind="action"
            icon={<ArrowLeft aria-hidden size={18} strokeWidth={1.75} />}
          >
            All notes
          </TextLink>
        </MarginGrid>

        {note.layout === "visual" && <NoteHero note={note} previewRef={previewRef} />}

        <MarginGrid margin={<NoteWhen note={note} updated />}>
          <header
            className={cn("grid gap-4", note.layout === "essay" ? "max-w-[36rem]" : "max-w-[65ch]")}
          >
            <h1 className="text-3xl font-medium tight-heading">{note.title}</h1>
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

        {note.layout === "standard" && <NoteHero note={note} previewRef={previewRef} />}

        <div className="border-t border-note-rule pt-8">
          <NoteBody note={note} previewRef={previewRef} />
        </div>

        {!draft && (
          <MarginGrid className="border-t border-rule pt-8">
            <section aria-labelledby="keep-reading" className="grid max-w-[65ch] gap-6">
              <h2 id="keep-reading" className="text-xl font-medium tight-title">
                Keep reading
                <TrackView event="section_view" params={{ placement: "note_end" }} />
              </h2>
              {onward.length > 0 && (
                <ul>
                  {onward.map((other, i) => (
                    <li
                      key={other.slug}
                      className={cn("grid gap-1 py-4", i > 0 && "border-t border-rule")}
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                        <Link
                          href={`/notes/${other.slug}`}
                          prefetch
                          data-track="note_open"
                          data-track-placement="note_onward"
                          className="font-semibold text-ink decoration-2 underline-offset-[0.2em] hover:underline"
                        >
                          {other.title}
                        </Link>
                        {other.publishedAt && (
                          <time
                            dateTime={other.publishedAt}
                            className="text-xs text-muted tabular-nums"
                          >
                            {other === newer ? "Newer, " : "Older, "}
                            {formatNoteDate(other.publishedAt)}
                          </time>
                        )}
                      </div>
                      <p className="text-muted">{other.summary}</p>
                    </li>
                  ))}
                </ul>
              )}
              <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
                <TextLink href="/resume" kind="action">
                  Read the resume
                </TextLink>
                <TextLink href="/#contact" kind="action">
                  Get in touch
                </TextLink>
              </div>
            </section>
          </MarginGrid>
        )}
      </Container>
    </main>
  );
}
