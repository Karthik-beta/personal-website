import { ogSize, renderOgImage } from "@/lib/og";

// Look v3. Next puts a hash of this file's text in the image URL, and link previews (LinkedIn)
// cache by URL: bump this when og.tsx or the case-study content changes the picture.
export const alt =
  "Karthik Parameshwara: It’s always daytime for someone. I want to build for all of them.";
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgImage({
    title: "It’s always daytime for someone. I want to build for all of them.",
    footer: "Bengaluru, India. Available now.",
  });
}
