import { getNote } from "@/lib/notes";
import { ogSize, renderOgImage } from "@/lib/og";
import { site } from "@/lib/site";

// Look v1. Next puts a hash of this file's text in the image URL, and link previews (LinkedIn)
// cache by URL: bump this when og.tsx changes the picture.
export const alt = `A note by ${site.name}: its title and summary.`;
export const size = ogSize;
export const contentType = "image/png";

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const note = await getNote((await params).slug);
  return renderOgImage({
    title: note?.title ?? "Notes",
    summary: note?.summary,
    footer: "Note",
  });
}
