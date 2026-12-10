import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { isSafeRef } from "@/lib/notes/github";
import { safeEqual } from "@/lib/notes/webhook";

// Turns on draft mode for this browser (ADR 0033), so draft notes can be read in the site's
// design. /api/notes/preview?secret=… goes to /notes; adding &slug=…&ref=<branch> opens one draft.

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const expected = process.env.NOTES_PREVIEW_SECRET;
  const secret = params.get("secret") ?? "";
  if (!expected || !safeEqual(secret, expected)) {
    return new Response("Invalid preview secret\n", { status: 401 });
  }
  (await draftMode()).enable();

  // Redirect only to paths built here, never to a URL from the query string.
  const slug = params.get("slug");
  const ref = params.get("ref");
  if (slug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    const query = ref && isSafeRef(ref) ? `?ref=${encodeURIComponent(ref)}` : "";
    redirect(`/notes/${slug}${query}`);
  }
  redirect("/notes");
}
