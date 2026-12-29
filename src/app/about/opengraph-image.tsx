import { home } from "@/content/home";
import { ogSize, renderOgImage } from "@/lib/og";
import { site } from "@/lib/site";

// Look v1. Next puts a hash of this file's text in the image URL, and link previews (LinkedIn)
// cache by URL: bump this when og.tsx or this picture's text changes.
export const alt = `About ${site.name}.`;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage({
    title: `About ${site.name}`,
    summary: home.about.description,
    footer: "Bengaluru, India. Available now.",
  });
}
