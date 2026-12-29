import { connection } from "next/server";
import sitemap from "@/app/sitemap";
import { fillEdgeCache } from "@/lib/edge-cache";
import { getNotes } from "@/lib/notes";

// Fills Mumbai's cache after each build (ADR 0049). vercel.json runs this in Mumbai, and
// .github/workflows/warm.yml calls it. The answer is itself cached until the next build, so calling
// it again does no work; any query string is refused, because it would get around that.
export async function GET(request: Request) {
  await connection();
  if (new URL(request.url).search) return new Response("No query, please", { status: 400 });

  const [pages, notes] = await Promise.all([sitemap(), getNotes()]);
  const paths = new Set([
    "/privacy",
    ...pages.map((page) => new URL(page.url).pathname),
    ...notes.map((note) => `/notes/${note.slug}`),
  ]);
  const result = await fillEdgeCache([...paths]);
  const cacheControl = result.failed.length ? "no-store" : "public, max-age=0, s-maxage=31536000";
  return Response.json(
    { commit: process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA ?? null, ...result },
    { headers: { "Cache-Control": cacheControl } },
  );
}
