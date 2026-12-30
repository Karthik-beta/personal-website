import { home } from "@/content/home";
import { ogSize } from "@/lib/og";
import { posterCard } from "@/lib/og-poster";

// Look v2. Next puts a hash of this file's text in the image URL, and link previews (LinkedIn)
// cache by URL: bump this when og-poster.tsx or this picture's text changes.
export const alt = `${home.about.hello.title} ${home.about.pictures.hello}.`;
export const size = ogSize;
export const contentType = "image/jpeg";

export default async function OpengraphImage() {
  const jpeg = await posterCard({
    title: home.about.hello.title,
    role: "AI-native full-stack engineer",
  });
  return new Response(new Uint8Array(jpeg), { headers: { "Content-Type": contentType } });
}
