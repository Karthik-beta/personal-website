import { draftMode } from "next/headers";
import { getMediaFile } from "@/lib/notes";
import { isSafeRef } from "@/lib/notes/github";

// A note's media (ADR 0035): only files listed in a published note's images/<slug>/ folder, from
// the cached notes list (see media-access.ts for the rules), only the allowed types, at most 1 MB.
// Draft mode with ?ref= reads that branch instead. Anything else is a 404 without a GitHub call.
// SVGs get a CSP of their own: opened directly, one can't run a script or load anything; on the
// page they are always shown with <img>, never inlined.

const svgPolicy = "default-src 'none'; style-src 'unsafe-inline'";
const notFound = () =>
  new Response("Not found\n", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  });

export async function GET(
  request: Request,
  { params }: RouteContext<"/notes/[slug]/media/[file]">,
) {
  const { slug, file } = await params;
  let name: string;
  try {
    name = decodeURIComponent(file);
  } catch {
    return notFound();
  }

  const search = new URL(request.url).searchParams;
  const { isEnabled: preview } = await draftMode();
  const askedRef = search.get("ref");
  const ref = preview && askedRef && isSafeRef(askedRef) ? askedRef : undefined;

  let media: Awaited<ReturnType<typeof getMediaFile>>;
  try {
    media = await getMediaFile(slug, name, ref);
  } catch (error) {
    console.error(`[notes] could not read media ${slug}/${name}: ${(error as Error).message}`);
    return new Response("Unavailable\n", {
      status: 503,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
    });
  }
  if (!media.found) return notFound();

  // A URL with the file's own version never changes, so it can be kept for a year; one without
  // (or with an old version) is kept briefly, since the file behind it can change.
  const versioned = search.get("v") === media.sha.slice(0, 12);
  const headers: Record<string, string> = {
    "Content-Type": media.contentType,
    "Content-Length": String(media.bytes.length),
    "X-Content-Type-Options": "nosniff",
    "X-Robots-Tag": "noindex",
    "Cache-Control": ref
      ? "private, no-store"
      : versioned
        ? "public, max-age=31536000, immutable"
        : "public, max-age=300, s-maxage=3600",
  };
  if (media.ext === "svg") headers["Content-Security-Policy"] = svgPolicy;
  return new Response(media.bytes as BodyInit, { headers });
}
