import { hello } from "@/content/hello";
import { ogSize } from "@/lib/og";
import { renderSpeedCard } from "@/lib/og-hello";

// Look v2. Also the picture of the X ad. Bump this when it changes (see og.tsx).
export const alt = hello.speed.image.replaceAll("\n", " ");
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderSpeedCard();
}
