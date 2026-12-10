import { notesPage } from "@/content/notes";
import { ogSize, renderOgImage } from "@/lib/og";
import { site } from "@/lib/site";

// Look v1. Next puts a hash of this file's text in the image URL, and link previews (LinkedIn)
// cache by URL: bump this when og.tsx or this picture's text changes.
export const alt = `Notes by ${site.name}. ${notesPage.lead}`;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage({ title: "Notes", summary: notesPage.lead, footer: "Notes" });
}
