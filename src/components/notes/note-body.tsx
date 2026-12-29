import { Figure } from "@/components/site/figure";
import { cn } from "@/lib/cn";
import type { Block, FigureWidth, Note, NoteImage } from "@/lib/notes/parse";
import { mediaUrl } from "@/lib/notes/media";
import { NoteDemo } from "./demos";

// A note's body, block by block (ADR 0035), on the note grid: a 10rem margin column and the
// reading column, as on the rest of the site. Text sits in the reading column at a readable
// measure; wide blocks take the whole reading column; full blocks take the whole container
// (and the whole screen on phones); asides sit in the margin on wide screens.

export function NoteImageFigure({
  note,
  image,
  previewRef,
  priority,
}: {
  note: Pick<Note, "slug">;
  image: NoteImage;
  previewRef?: string;
  priority?: boolean;
}) {
  return (
    <Figure
      src={mediaUrl(note.slug, image.name, image.sha, previewRef)}
      darkSrc={image.dark && mediaUrl(note.slug, image.dark.name, image.dark.sha, previewRef)}
      width={image.width}
      height={image.height}
      alt={image.alt}
      caption={image.caption}
      // Served as-is from the notes repo (SVGs can't go through the optimiser), always as <img>.
      unoptimized
      priority={priority}
    />
  );
}

function BlockView({ note, block, previewRef }: { note: Note; block: Block; previewRef?: string }) {
  switch (block.kind) {
    case "html":
      return (
        <div
          className="note-text note-body"
          // Rendered on the server from the note's Markdown, with raw HTML escaped and links
          // restricted to http(s), mailto and this site (parse.ts).
          dangerouslySetInnerHTML={{ __html: block.html }}
        />
      );
    case "figure":
      return (
        <div className="note-figure" data-span={block.span}>
          <NoteImageFigure note={note} image={block.image} previewRef={previewRef} />
        </div>
      );
    case "chart":
      return (
        <figure className="note-figure note-chart" data-span={block.span}>
          {/* Drawn on the server from the note's data file; its text is escaped (chart.ts). */}
          <div dangerouslySetInnerHTML={{ __html: block.svg }} />
          <p className="sr-only">{block.summary}</p>
          {block.caption && <figcaption className="text-xs text-muted">{block.caption}</figcaption>}
          <details className="note-chart-data text-sm">
            <summary className="cursor-pointer text-xs text-muted">Data as a table</summary>
            <div
              className="note-table note-body"
              dangerouslySetInnerHTML={{ __html: block.table }}
            />
          </details>
        </figure>
      );
    case "aside":
      return (
        <aside
          className="note-aside note-body text-sm text-muted"
          dangerouslySetInnerHTML={{ __html: block.html }}
        />
      );
    case "demo":
      return (
        <div className="note-demo" data-span="text">
          <NoteDemo name={block.name} options={block.options} />
        </div>
      );
  }
}

export function NoteBody({ note, previewRef }: { note: Note; previewRef?: string }) {
  return (
    <div className="note-flow" data-layout={note.layout}>
      {note.blocks.map((block, i) => (
        <BlockView key={i} note={note} block={block} previewRef={previewRef} />
      ))}
    </div>
  );
}

/** The hero: above the title for the visual layout, under the header otherwise. */
export function NoteHero({
  note,
  previewRef,
  waiting,
}: {
  note: Note;
  previewRef?: string;
  /** Stands in the picture's place while the note is still opening. */
  waiting?: React.CSSProperties;
}) {
  if (!note.hero) return null;
  const span: FigureWidth = note.hero.span;
  return (
    // A full hero starts right under the header on phones, with no margin-label space above it.
    <div className={cn("note-flow", span === "full" && "pt-0")} data-layout={note.layout}>
      <div className="note-figure note-hero" data-span={span}>
        {waiting ? (
          <div
            style={{
              ...waiting,
              aspectRatio: `${note.hero.width ?? 2} / ${note.hero.height ?? 1}`,
            }}
          />
        ) : (
          <NoteImageFigure note={note} image={note.hero} previewRef={previewRef} priority />
        )}
      </div>
    </div>
  );
}
