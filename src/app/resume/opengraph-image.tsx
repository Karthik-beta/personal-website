import { ogSize, renderCountCard } from "@/lib/og";
import { site } from "@/lib/site";

const title = "Two companies.\nOne engineer.\n30+ customer deployments.";

// Look v4. Next puts a hash of this file's text in the image URL, and link previews (LinkedIn)
// cache by URL: bump this when og.tsx or this picture's text changes.
export const alt = `Resume of ${site.name}. ${title.replaceAll("\n", " ")}`;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderCountCard({ title, count: 30 });
}
