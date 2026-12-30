import { revalidateTag } from "next/cache";
import { after } from "next/server";
import { fillEdgeCache } from "@/lib/edge-cache";
import { pingIndexNow } from "@/lib/indexnow";
import { getDraftNotes, getNotes, notesTag } from "@/lib/notes";
import { notesRepo } from "@/lib/notes/github";
import { checkWebhook } from "@/lib/notes/webhook";
import { site } from "@/lib/site";

// The GitHub push webhook for the notes repo (ADR 0033). A signed push to main clears the
// "notes" cache tag, which refreshes /notes, every note, the feed, the sitemap and the Markdown
// copies together. POST only: there is no GET handler. Safe to deliver twice.

export async function POST(request: Request) {
  const body = await request.text();
  const result = checkWebhook({
    body,
    signature: request.headers.get("x-hub-signature-256"),
    event: request.headers.get("x-github-event"),
    secret: process.env.NOTES_WEBHOOK_SECRET,
    repo: notesRepo(),
  });
  if (!("changed" in result)) {
    return Response.json(
      { ok: result.status < 300, reason: result.reason },
      { status: result.status },
    );
  }
  const { changed } = result;

  // Read the new notes before clearing the old ones: if GitHub can't be read now, the site keeps what
  // it has, and the push can be delivered again from the repo's webhook settings.
  const onMain = await getDraftNotes("main").catch(() => null);
  if (!onMain) return Response.json({ ok: false, reason: "GitHub can't be read" }, { status: 503 });

  // The published slugs before this push, from the cache it is about to clear. A removal is
  // announced only for one of these, so a deleted or broken draft's slug never leaves the site.
  const wasPublished = new Set((await getNotes()).map((note) => note.slug));

  // A webhook isn't a Server Action, so the docs' choice is { expire: 0 }: the next visit
  // renders fresh instead of being served the old list while it refreshes.
  revalidateTag(notesTag, { expire: 0 });

  // After the response: tell IndexNow which URLs changed. A failure here never fails the webhook.
  after(async () => {
    try {
      const published = new Set(onMain.filter((n) => n.status === "published").map((n) => n.slug));
      // Changed notes that are published now or were before (so search engines drop or update
      // them). A slug that was never published is never announced.
      const slugs = changed.filter((slug) => published.has(slug) || wasPublished.has(slug));
      const urls = [
        `${site.url}/notes`,
        `${site.url}/notes/feed.xml`,
        ...slugs.map((slug) => `${site.url}/notes/${slug}`),
      ];
      // Render the changed pages now, so the first reader after a merge gets a cached page
      // instead of waiting for a cold render. Runs in Mumbai (vercel.json), so it fills the cache
      // there. Runs no client code, so it's never a visit.
      const { failed } = await fillEdgeCache(urls.map((url) => new URL(url).pathname));
      if (failed.length > 0) console.warn(`[notes] not warmed: ${failed.join(", ")}`);
      const status = await pingIndexNow(urls);
      console.log(`[notes] IndexNow answered ${status} for ${urls.length} URLs`);
    } catch (error) {
      console.warn(`[notes] IndexNow ping failed: ${(error as Error).message}`);
    }
  });

  return Response.json({ ok: true, reason: "refreshed", changed: changed });
}
