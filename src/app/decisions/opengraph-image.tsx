import { decisionsPage } from "@/content/decisions";
import { ogSize, renderOgQuestion } from "@/lib/og";
import { site } from "@/lib/site";

const [decision] = decisionsPage.items;

// Look v1. Next puts a hash of this file's text in the image URL, and link previews (LinkedIn)
// cache by URL: bump this when og.tsx or this picture's text changes.
export const alt = `${site.name}, software engineer. ${decision.question} ${decision.options.join(", or ")}?`;
export const size = ogSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgQuestion({
    byline: `${site.name}, software engineer`,
    question: decision.question,
    options: decision.options,
    // Blinkql's field colour (globals.css) and its screenshot.
    field: "#0062b1",
    screenshot: "screenshots/blinkql/workbench.png",
  });
}
