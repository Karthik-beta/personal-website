import { openSource } from "@/content/open-source";
import { getOpenSource } from "@/lib/open-source";
import { lights } from "@/lib/open-source/words";
import { ogSize, renderLightsCard } from "@/lib/og";
import { site } from "@/lib/site";

// Look v3. Next puts a hash of this file's text in the image URL, and link previews (LinkedIn)
// cache by URL: bump this when og.tsx or this picture's text changes.
export const alt = `Open source work by ${site.name}: one light for each pull request to other projects.`;
export const size = ogSize;
export const contentType = "image/png";

export default async function OpengraphImage() {
  const merged = lights(await getOpenSource()).map((light) => light.merged);
  return renderLightsCard({
    title: openSource.title(merged.filter(Boolean).length),
    // As many as fit in three rows of 18, newest last.
    lights: merged.slice(-54),
  });
}
