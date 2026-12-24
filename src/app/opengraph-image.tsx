import { home } from "@/content/home";
import { ogSize, renderOgImage } from "@/lib/og";
import { site } from "@/lib/site";

// Look v3. Next puts a hash of this file's text in the image URL, and link previews (LinkedIn)
// cache by URL: bump this when og.tsx or the case-study content changes the picture.
export const alt = `${site.name}: ${home.hero.headline}`;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage({
    title: home.hero.headline,
    footer: "Bengaluru, India. Available now.",
  });
}
