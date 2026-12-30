import { getMediaFile, getNote, noteParams } from "@/lib/notes";
import { mediaExtension } from "@/lib/notes/media";
import { ogSize, renderNoteCard, renderNoteHeroCard } from "@/lib/og";
import { site } from "@/lib/site";

// Look v4. Next puts a hash of this file's text in the image URL, and link previews (LinkedIn)
// cache by URL: bump this when og.tsx changes the picture.
export const alt = `A note by ${site.name}: its title.`;
export const size = ogSize;
export const contentType = "image/png";
export const generateStaticParams = noteParams;

const dataTypes = { png: "image/png", svg: "image/svg+xml" } as const;

/** The hero as a data URL for Satori, when the note asks for it and it is a PNG or an SVG. */
async function heroImage(slug: string) {
  const note = await getNote(slug);
  const hero = note?.hero;
  if (!note || !hero || note.ogImage === "title") return null;
  const ext = mediaExtension(hero.name);
  if (ext !== "png" && ext !== "svg") return null;
  try {
    const file = await getMediaFile(slug, hero.name);
    if (!file.found) return null;
    const src = `data:${dataTypes[ext]};base64,${Buffer.from(file.bytes).toString("base64")}`;
    return { src, width: hero.width, height: hero.height };
  } catch {
    return null;
  }
}

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const note = await getNote(slug);
  const hero = await heroImage(slug);
  if (note && hero) return renderNoteHeroCard({ title: note.title, hero });
  return renderNoteCard({ title: note?.title ?? "Notes" });
}
