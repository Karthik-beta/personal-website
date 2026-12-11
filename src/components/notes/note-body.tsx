import { MarginGrid } from "@/components/home/margin-grid";
import { Figure } from "@/components/site/figure";
import type { Block, Note, NoteImage } from "@/lib/notes/parse";
import { mediaUrl } from "@/lib/notes/media";

// A note's body, block by block (ADR 0035): Markdown and figures in the reading column at a
// readable measure, and the hero under the header at the width the note asks for.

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
  if (block.kind === "figure")
    return (
      <div className="note-figure" data-span="text">
        <NoteImageFigure note={note} image={block.image} previewRef={previewRef} />
      </div>
    );
  return (
    <div
      className="note-text note-body"
      // Rendered on the server from the note's Markdown, with raw HTML escaped and links
      // restricted to http(s), mailto and this site (parse.ts).
      dangerouslySetInnerHTML={{ __html: block.html }}
    />
  );
}

export function NoteBody({ note, previewRef }: { note: Note; previewRef?: string }) {
  return (
    <div className="note-flow">
      {note.blocks.map((block, i) => (
        <BlockView key={i} note={note} block={block} previewRef={previewRef} />
      ))}
    </div>
  );
}

/** The hero, under the note's header: at the text width, the whole reading column or the page. */
export function NoteHero({ note, previewRef }: { note: Note; previewRef?: string }) {
  if (!note.hero) return null;
  const figure = <NoteImageFigure note={note} image={note.hero} previewRef={previewRef} priority />;
  if (note.hero.span === "full") return <div className="note-hero-full">{figure}</div>;
  return (
    <MarginGrid>
      <div className={note.hero.span === "text" ? "max-w-[65ch]" : undefined}>{figure}</div>
    </MarginGrid>
  );
}
