import { getNotes } from "@/lib/notes";
import { notesFeed } from "@/lib/notes/feed";

// The notes feed (ADR 0033). Prerendered from the cached notes list, so it refreshes with the
// "notes" tag like the pages.
export async function GET() {
  return new Response(notesFeed(await getNotes()), {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8", "X-Robots-Tag": "noindex" },
  });
}
