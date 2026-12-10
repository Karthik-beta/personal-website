import { allAgentDocs, findAgentDoc, markdownHeaders, markdownPath } from "@/lib/agent-docs";

// The Markdown version of each page. Reached through rewrites in next.config.ts: /resume.md, and
// /resume with `Accept: text/markdown`. Prerendered; /open-source follows its data's hourly cache,
// and notes follow the "notes" tag (ADR 0033), so a note merged later is rendered on first visit.

export async function generateStaticParams() {
  return (await allAgentDocs()).map((doc) => ({
    path: markdownPath(doc).slice(1, -3).split("/"),
  }));
}

export async function GET(_: Request, ctx: RouteContext<"/md/[...path]">) {
  const { path } = await ctx.params;
  const doc = await findAgentDoc(path);
  if (!doc) return new Response("Not found\n", { status: 404 });
  return new Response(await doc.markdown(), { headers: markdownHeaders(doc) });
}
