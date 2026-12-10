import { describe, expect, test } from "bun:test";
import { collectNotes, parseNote, renderMarkdown, safeHref, splitFrontmatter } from "./parse";

const file = "2026-12-14-first-note.md";
const note = (frontmatter: string, body = "Body text.") => `---\n${frontmatter}\n---\n\n${body}\n`;
const valid = `title: "A first note"
slug: first-note
summary: What this note is about, in one line.
status: published
publishedAt: 2026-12-14
tags: [Backend, Tooling]
project: workclock`;

describe("frontmatter", () => {
  test("a valid note parses", () => {
    const result = parseNote(file, note(valid));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.note).toMatchObject({
      title: "A first note",
      slug: "first-note",
      status: "published",
      publishedAt: "2026-12-14",
      tags: ["Backend", "Tooling"],
      project: "workclock",
      readingMinutes: 1,
    });
    expect(result.note.html).toBe("<p>Body text.</p>\n");
  });

  test("lists can be written as - items", () => {
    const { data } = splitFrontmatter(note("tags:\n  - Backend\n  - Open source"));
    expect(data.tags).toEqual(["Backend", "Open source"]);
  });

  test("quoted values keep colons and quotes", () => {
    const { data } = splitFrontmatter(
      note(`title: "Next 16: \\"use cache\\""\nsummary: 'It''s fine'`),
    );
    expect(data.title).toBe('Next 16: "use cache"');
    expect(data.summary).toBe("It's fine");
  });

  test("a # inside quotes is kept, and a comment after the quote is dropped", () => {
    const { data } = splitFrontmatter(
      note(`title: "Fix #123"  # issue\nsummary: 'Step #2'\nstatus: published # live`),
    );
    expect(data.title).toBe("Fix #123");
    expect(data.summary).toBe("Step #2");
    expect(data.status).toBe("published");
  });

  test("a slug taken by a route under /notes fails", () => {
    const taken = valid.replace("slug: first-note", "slug: opengraph-image");
    const result = parseNote("2026-12-14-opengraph-image.md", note(taken));
    expect(result.ok).toBe(false);
  });

  test.each([
    ["title", valid.replace(/^title:.*\n/m, "")],
    ["summary", valid.replace(/^summary:.*\n/m, "")],
    ["status", valid.replace(/^status:.*\n/m, "")],
  ])("a missing %s fails", (field, frontmatter) => {
    const result = parseNote(file, note(frontmatter));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error).toStartWith(field);
  });

  test("published needs publishedAt", () => {
    const result = parseNote(file, note(valid.replace(/^publishedAt:.*\n/m, "")));
    expect(result).toMatchObject({ ok: false, error: expect.stringContaining("publishedAt") });
  });

  test("a draft needs no publishedAt", () => {
    const draft = valid
      .replace("status: published", "status: draft")
      .replace(/^publishedAt:.*\n/m, "");
    expect(parseNote(file, note(draft)).ok).toBe(true);
  });

  test.each([
    ["not kebab-case", "slug: First_Note"],
    ["not the file name", "slug: another-note"],
  ])("a bad slug fails (%s)", (_, line) => {
    expect(parseNote(file, note(valid.replace("slug: first-note", line))).ok).toBe(false);
  });

  test("a bad file name fails", () => {
    expect(parseNote("first-note.md", note(valid)).ok).toBe(false);
  });

  test.each([
    ["a title over 70 characters", `title: ${"x".repeat(71)}`, /^title:.*$/m],
    ["a summary over 160 characters", `summary: ${"x".repeat(161)}`, /^summary:.*$/m],
    ["an unknown tag", "tags: [Factories]", /^tags:.*$/m],
    ["four tags", "tags: [Backend, Frontend, Tooling, Shipping]", /^tags:.*$/m],
    ["an unknown project", "project: nope", /^project:.*$/m],
    ["an unknown field", "project: workclock\nauthor: someone", /^project:.*$/m],
    ["a bad date", "publishedAt: 14/12/2026", /^publishedAt:.*$/m],
    ["an http canonical", "project: workclock\ncanonical: http://example.com/a", /^project:.*$/m],
  ])("%s fails", (_, line, pattern) => {
    expect(parseNote(file, note(valid.replace(pattern, line))).ok).toBe(false);
  });

  test("no frontmatter fails", () => {
    expect(parseNote(file, "Just text").ok).toBe(false);
  });
});

describe("collectNotes", () => {
  const make = (date: string, slug: string, status = "published") => ({
    name: `${date}-${slug}.md`,
    source: note(
      `title: ${slug}\nslug: ${slug}\nsummary: s\nstatus: ${status}${status === "published" ? `\npublishedAt: ${date}` : ""}`,
    ),
  });

  test("drafts are filtered out, newest first, bad files skipped and reported", () => {
    const skipped: string[] = [];
    const notes = collectNotes(
      [
        make("2026-12-01", "older"),
        make("2026-12-10", "a-draft", "draft"),
        make("2026-12-05", "newer"),
        { name: "2026-12-06-broken.md", source: "no frontmatter" },
      ],
      { onSkip: (name) => skipped.push(name) },
    );
    expect(notes.map((n) => n.slug)).toEqual(["newer", "older"]);
    expect(skipped).toEqual(["2026-12-06-broken.md"]);
  });

  test("drafts are kept when asked for", () => {
    const notes = collectNotes([make("2026-12-10", "a-draft", "draft")], { drafts: true });
    expect(notes).toHaveLength(1);
  });

  test("a duplicate slug keeps one note", () => {
    const notes = collectNotes([make("2026-12-01", "same"), make("2026-12-02", "same")], {});
    expect(notes).toHaveLength(1);
  });
});

describe("Markdown", () => {
  test("raw HTML is escaped, not rendered", () => {
    const html = renderMarkdown('<script>alert(1)</script>\n\nText <iframe src="x"></iframe>');
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<iframe");
    expect(html).toContain("&lt;script&gt;");
  });

  test("images become their alt text", () => {
    expect(renderMarkdown("![a chart](https://example.com/x.png)")).toBe("<p>a chart</p>\n");
  });

  test("unsafe links lose their href", () => {
    const html = renderMarkdown("[click](javascript:alert(1)) [data](data:text/html,x)");
    expect(html).not.toContain("<a");
    expect(html).not.toContain("javascript:");
  });

  test("links to other sites get rel=noopener; links on this site don't", () => {
    expect(renderMarkdown("[docs](https://nextjs.org/docs)")).toContain(
      '<a href="https://nextjs.org/docs" rel="noopener">docs</a>',
    );
    expect(renderMarkdown("[work](/work/aria)")).toContain('<a href="/work/aria">work</a>');
    expect(renderMarkdown("[home](https://karthik.nz/)")).not.toContain("rel=");
  });

  test("headings start at h2", () => {
    expect(renderMarkdown("# One\n\n## Two")).toBe("<h2>One</h2>\n<h3>Two</h3>\n");
  });

  test("GFM tables and fenced code render", () => {
    const html = renderMarkdown(
      "| a | b |\n| --- | --- |\n| 1 | 2 |\n\n```ts\nconst x = 1 < 2;\n```",
    );
    expect(html).toContain('<div class="note-table"><table>');
    expect(html).toContain("<td>1</td>");
    expect(html).toContain('<pre><code class="language-ts">const x = 1 &lt; 2;');
  });

  test("safeHref", () => {
    expect(safeHref("mailto:a@b.c")).toBe("mailto:a@b.c");
    expect(safeHref("//evil.example")).toBeNull();
    expect(safeHref(" JavaScript:alert(1)")).toBeNull();
  });
});
