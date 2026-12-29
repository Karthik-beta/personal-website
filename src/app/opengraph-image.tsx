import { home } from "@/content/home";
import { ogSize, renderEarthCard } from "@/lib/og";
import { site } from "@/lib/site";

const [title, after] = home.linkPreview;

// Look v4. Next puts a hash of this file's text in the image URL, and link previews (LinkedIn)
// cache by URL: bump this when og.tsx or this picture's text changes.
export const alt = `${site.name}: ${title} ${after}`;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderEarthCard({ title, after });
}
