import { home } from "@/content/home";
import { ogSize, renderPosterCard } from "@/lib/og";

// Look v2. Next puts a hash of this file's text in the image URL, and link previews (LinkedIn)
// cache by URL: bump this when og.tsx or this picture's text changes.
export const alt = `${home.about.hello.title} ${home.about.pictures.hello}.`;
export const size = ogSize;
export const contentType = "image/jpeg";

export default function OpengraphImage() {
  return renderPosterCard({ title: home.about.hello.title, role: "AI-native full-stack engineer" });
}
