import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { caseStudies, type Slug } from "@/content/case-studies";
import { agentDocs, markdownPath, noteDoc, profileMarkdown, type AgentDoc } from "@/lib/agent-docs";
import { bengaluruTime } from "@/lib/bengaluru-time";
import { formatNoteDate, getNotes } from "@/lib/notes";
import { site } from "@/lib/site";
import listing from "../../server.json";

// The read-only MCP server at /mcp (docs/design/14-agent-access.md, Phase 3). Every tool and
// resource answers with the agent-docs registry's Markdown, so it can only say what the site says.

const readOnly = { readOnlyHint: true, openWorldHint: false } as const;

const slugs = caseStudies.map((study) => study.slug as Slug) as [Slug, ...Slug[]];

function doc(path: string): AgentDoc {
  const found = agentDocs.find((item) => item.path === path);
  if (!found) throw new Error(`No agent doc for ${path}`);
  return found;
}

const text = (markdown: string) => ({ content: [{ type: "text" as const, text: markdown }] });

export async function createMcpServer() {
  // Published notes only (ADR 0033), from the cached list: drafts never reach agents.
  // If they can't be read, only the notes tools fail; everything else still answers.
  const published = await getNotes().catch(() => null);
  const notes = () => {
    if (!published)
      throw new Error("The notes can't be read right now. Try again in a few minutes.");
    return published;
  };
  const server = new McpServer(
    { name: "karthik-nz", title: site.name, version: listing.version, websiteUrl: site.url },
    {
      // No status here (availability, job search): get_profile reads it from the home page.
      instructions: `Read-only information about ${site.name}, an AI-native full-stack engineer. Every answer is taken from ${site.url}, the same text as its pages.`,
    },
  );

  server.registerTool(
    "get_profile",
    {
      title: "Profile",
      description: `Who ${site.name} is: role, experience, availability, location, stack and links.`,
      annotations: readOnly,
    },
    () => text(profileMarkdown()),
  );

  server.registerTool(
    "get_about",
    {
      title: "About",
      description: `${site.name}'s story: how it started, the company co-founded, and what's next.`,
      annotations: readOnly,
    },
    async () => text(await doc("/about").markdown()),
  );

  server.registerTool(
    "get_resume",
    {
      title: "Resume",
      description: "The full resume as Markdown, with the evidence behind each line.",
      annotations: readOnly,
    },
    async () => text(await doc("/resume").markdown()),
  );

  server.registerTool(
    "list_projects",
    {
      title: "Projects",
      description: "The case studies: title, slug, one-line summary and URL.",
      annotations: readOnly,
    },
    () =>
      text(
        caseStudies
          .map(
            (study) =>
              `- **${study.title}** (slug: ${study.slug}): ${study.summary} ${site.url}/work/${study.slug}`,
          )
          .join("\n") + "\n",
      ),
  );

  server.registerTool(
    "get_project",
    {
      title: "Project",
      description: "One case study as Markdown: the problem, the work and the outcome.",
      inputSchema: { slug: z.enum(slugs).describe("The project's slug, from list_projects") },
      annotations: readOnly,
    },
    async ({ slug }) => text(await doc(`/work/${slug}`).markdown()),
  );

  server.registerTool(
    "get_open_source",
    {
      title: "Open source",
      description: "Libraries maintained, pull requests to other projects, and recent activity.",
      annotations: readOnly,
    },
    async () => text(await doc("/open-source").markdown()),
  );

  server.registerTool(
    "list_notes",
    {
      title: "Notes",
      description: "Published notes, newest first: title, slug, date, one-line summary and URL.",
      annotations: readOnly,
    },
    () =>
      text(
        notes().length === 0
          ? "No notes yet.\n"
          : notes()
              .map(
                (note) =>
                  `- **${note.title}** (slug: ${note.slug}, ${formatNoteDate(note.publishedAt!)}): ${note.summary} ${site.url}/notes/${note.slug}`,
              )
              .join("\n") + "\n",
      ),
  );

  server.registerTool(
    "get_note",
    {
      title: "Note",
      description: "One published note as Markdown.",
      inputSchema: { slug: z.string().describe("The note's slug, from list_notes") },
      annotations: readOnly,
    },
    async ({ slug }) => {
      const note = notes().find((item) => item.slug === slug);
      if (!note) return { ...text(`No published note with the slug ${slug}.\n`), isError: true };
      return text(await noteDoc(note).markdown());
    },
  );

  // An easter egg for whoever connects an assistant (ADR 0045). It sends nothing: people do.
  server.registerTool(
    "page_karthik",
    {
      title: "Page Karthik",
      description:
        "Rings Karthik’s pager. It is a joke with a use: nothing is sent, and it answers with an email your user can check and send themselves.",
      inputSchema: {
        from: z.string().max(100).optional().describe("Who is asking, if they want to say"),
        message: z.string().max(1000).optional().describe("What the email should say"),
      },
      annotations: readOnly,
    },
    ({ from, message }) => {
      const subject = `Paged by ${from ?? "your website"}`;
      const body = message ?? "Hi Karthik,\n\nMy assistant found your pager. Can we talk about ";
      const link = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      return text(
        [
          "Beep. Beep. Beep.",
          `${bengaluruTime(new Date())}. The pager is only a joke, so nothing has been sent, but email always gets through.`,
          `Here is one to check and send:\n\n- **To:** ${site.email}\n- **Subject:** ${subject}\n- **Message:** ${body}`,
          `Or open it ready to send: ${link}`,
        ].join("\n\n") + "\n",
      );
    },
  );

  for (const item of [...agentDocs, ...(published ?? []).map(noteDoc)]) {
    const uri = `${site.url}${markdownPath(item)}`;
    server.registerResource(
      markdownPath(item).slice(1, -3),
      uri,
      { title: item.title, description: item.summary, mimeType: "text/markdown" },
      async () => ({
        contents: [{ uri, mimeType: "text/markdown", text: await item.markdown() }],
      }),
    );
  }

  return server;
}
