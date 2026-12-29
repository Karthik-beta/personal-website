import { notesPage } from "@/content/notes";
import { ogSize, renderNoteCard } from "@/lib/og";
import { site } from "@/lib/site";

// Look v3. Next puts a hash of this file's text in the image URL, and link previews (LinkedIn)
// cache by URL: bump this when og.tsx or this picture's text changes.
export const alt = `Notes by ${site.name}. ${notesPage.linkPreview.replaceAll("\n", " ")}`;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderNoteCard({ title: notesPage.linkPreview });
}
