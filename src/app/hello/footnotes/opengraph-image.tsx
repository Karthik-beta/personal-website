import { hello } from "@/content/hello";
import { ogSize } from "@/lib/og";
import { renderFootnotesCard } from "@/lib/og-hello";

// Look v1. Also the picture of the X ad. Bump this when it changes (see og.tsx).
export const alt = hello.footnotes.image.replaceAll("\n", " ");
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderFootnotesCard();
}
