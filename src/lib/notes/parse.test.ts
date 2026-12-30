import { describe, expect, test } from "bun:test";
import {
  absoluteMarkdown,
  collectNotes,
  noteBlocks,
  parseNote,
  renderMarkdown,
  safeHref,
  splitFrontmatter,
  type MediaFile,
} from "./parse";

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
    expect(result.note.blocks).toEqual([{ kind: "html", html: "<p>Body text.</p>\n" }]);
    expect(result.note.layout).toBe("standard");
    expect(result.note.ogImage).toBe("auto");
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
    ["a bad publishedAt", "publishedAt: 14/12/2026", /^publishedAt:.*$/m],
  ])("a required field with a bad value fails: %s", (_, line, pattern) => {
    expect(parseNote(file, note(valid.replace(pattern, line))).ok).toBe(false);
  });

  // ADR 0035: optional fields that are wrong are dropped, one by one, with a warning.
  test.each([
    ["an unknown tag", "tags: [Factories, Backend]", { tags: ["Backend"] }],
    [
      "four tags",
      "tags: [Backend, Frontend, Tooling, Shipping]",
      { tags: ["Backend", "Frontend", "Tooling"] },
    ],
    ["an unknown project", "tags: []\nproject: nope", { project: undefined }],
    ["an http canonical", "tags: []\ncanonical: http://example.com/a", { canonical: undefined }],
    ["a bad updatedAt", "tags: []\nupdatedAt: soon", { updatedAt: undefined }],
    [
      "an updatedAt before publishedAt",
      "tags: []\nupdatedAt: 2026-12-01",
      { updatedAt: undefined },
    ],
    ["an unknown layout", "tags: []\nlayout: magazine", { layout: "standard" }],
    ["a raw colour as accent", "tags: []\naccent: '#ff0000'", { accent: undefined }],
  ])("%s is dropped with a warning, and the note stays", (_, line, expected) => {
    const warnings: string[] = [];
    const result = parseNote(
      file,
      note(valid.replace("\nproject: workclock", "").replace(/^tags:.*$/m, line)),
      (_, message) => warnings.push(message),
    );
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.note).toMatchObject(expected);
    expect(warnings.length).toBeGreaterThan(0);
  });

  test("an unknown field is reported and ignored, never dropping the note", () => {
    const warnings: string[] = [];
    const result = parseNote(
      file,
      note(`${valid}\nauthor: someone\nmood:\n  colour: blue`),
      (_, m) => warnings.push(m),
    );
    expect(result.ok).toBe(true);
    expect(warnings).toEqual(["unknown field author is ignored", "unknown field mood is ignored"]);
  });

  test("nested keys one level deep: hero", () => {
    const { data } = splitFrontmatter(
      note(
        'hero:\n  src: images/first-note/hero.svg\n  alt: "A shift: 22:00 to 06:00"\n  width: full',
      ),
    );
    expect(data.hero).toEqual({
      src: "images/first-note/hero.svg",
      alt: "A shift: 22:00 to 06:00",
      width: "full",
    });
    expect(splitFrontmatter(note("hero: none")).data.hero).toBe("none");
  });

  test("a hero from the note's folder, with its dark partner found by name", () => {
    const media: MediaFile[] = [
      { name: "hero.svg", size: 10, sha: "1".repeat(40), width: 1200, height: 600 },
      { name: "hero-dark.svg", size: 10, sha: "2".repeat(40), width: 1200, height: 600 },
    ];
    const result = parseNote({
      name: file,
      source: note(
        `${valid}\nhero:\n  src: hero.svg\n  alt: The shift\nlayout: visual\naccent: amber`,
      ),
      media,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.note.hero).toMatchObject({
      name: "hero.svg",
      alt: "The shift",
      span: "wide",
      width: 1200,
      height: 600,
      dark: { name: "hero-dark.svg" },
    });
    expect(result.note).toMatchObject({ layout: "visual", accent: "amber" });
  });

  test("a hero without alt, or from another folder, is dropped", () => {
    const media: MediaFile[] = [
      { name: "a.png", size: 10, sha: "1".repeat(40), width: 4, height: 3 },
    ];
    for (const hero of ["hero:\n  src: a.png", "hero:\n  src: images/other/a.png\n  alt: x"]) {
      const result = parseNote({ name: file, source: note(`${valid}\n${hero}`), media });
      expect(result.ok).toBe(true);
      if (result.ok) expect(result.note.hero).toBeUndefined();
    }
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

  test("images in running text become their alt text", () => {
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
    // Browsers read a backslash as a slash.
    expect(safeHref("/\\evil.example")).toBeNull();
    expect(safeHref(" JavaScript:alert(1)")).toBeNull();
  });
});

describe("building blocks (ADR 0035)", () => {
  const slug = "shapes";
  const media: MediaFile[] = [
    { name: "shift.svg", size: 10, sha: "a".repeat(40), width: 640, height: 320 },
    { name: "shift-dark.svg", size: 10, sha: "b".repeat(40), width: 640, height: 320 },
    { name: "wide.png", size: 10, sha: "c".repeat(40), width: 1600, height: 900 },
    { name: "hours.csv", size: 10, sha: "d".repeat(40), text: "day,hours\nMon,8\nTue,0\n" },
  ];
  const blocks = (body: string, warnings: string[] = []) =>
    noteBlocks(slug, body, media, (message) => warnings.push(message)).blocks;

  test("plain Markdown is one HTML block, exactly as before", () => {
    const body = "Some *text*.\n\n## A heading\n\n- a\n- b";
    expect(blocks(body)).toEqual([{ kind: "html", html: renderMarkdown(body) }]);
  });

  test("an image on its own line from the folder is a figure, with its dark pair", () => {
    const [before, figure, after] = blocks(
      'Before.\n\n![The shift](images/shapes/shift.svg "Monday night")\n\nAfter.',
    );
    expect(before).toEqual({ kind: "html", html: "<p>Before.</p>\n" });
    expect(figure).toMatchObject({
      kind: "figure",
      span: "text",
      image: {
        name: "shift.svg",
        alt: "The shift",
        caption: "Monday night",
        dark: { name: "shift-dark.svg" },
      },
    });
    expect(after).toEqual({ kind: "html", html: "<p>After.</p>\n" });
  });

  test("other images keep showing their alt text", () => {
    const warnings: string[] = [];
    const result = blocks(
      "![elsewhere](https://example.com/a.png)\n\n![other note](images/other/shift.svg)\n\n![up](../images/shapes/shift.svg)\n\n![missing](images/shapes/nope.png)",
      warnings,
    );
    expect(result).toEqual([
      { kind: "html", html: "<p>elsewhere</p>\n<p>other note</p>\n<p>up</p>\n<p>missing</p>\n" },
    ]);
    expect(warnings).toHaveLength(1);
  });

  test("figure fences set the width", () => {
    expect(blocks("```figure wide\n![Wide](images/shapes/wide.png)\n```")[0]).toMatchObject({
      kind: "figure",
      span: "wide",
    });
    expect(blocks("```figure full\n![Full](images/shapes/wide.png)\n```")[0]).toMatchObject({
      span: "full",
    });
  });

  test("a chart is an SVG with a table and a summary", () => {
    const [chart] = blocks(
      '```chart\n{ "type": "bar", "data": "hours.csv", "x": "day", "y": "hours", "units": "h", "caption": "Hours counted" }\n```',
    );
    expect(chart.kind).toBe("chart");
    if (chart.kind !== "chart") return;
    expect(chart.svg).toStartWith(
      '<svg class="note-chart-svg" data-size="narrow" viewBox="0 0 480',
    );
    expect(chart.svg).not.toContain('data-size="broad"');
    expect(chart.table).toContain("<td>Mon</td><td>8</td>");
    expect(chart.summary).toBe(
      "Bar chart of hours by day, 2 values: highest 8 h (Mon), lowest 0 h (Tue).",
    );
    expect(chart.caption).toBe("Hours counted");
  });

  test("a wide chart also gets a broader drawing for wide screens", () => {
    const [chart] = blocks(
      '```chart\n{ "type": "line", "data": "hours.csv", "x": "day", "y": "hours", "width": "wide" }\n```',
    );
    if (chart.kind !== "chart") throw new Error("not a chart");
    expect(chart.span).toBe("wide");
    expect(chart.svg).toContain('data-size="narrow" viewBox="0 0 480');
    expect(chart.svg).toContain('data-size="broad" viewBox="0 0 800');
  });

  test("a broken chart degrades to its text, with a warning", () => {
    const warnings: string[] = [];
    const [block] = blocks("```chart\ntype: pie\ndata: hours.csv\nx: day\ny: hours\n```", warnings);
    expect(block.kind).toBe("html");
    expect(warnings[0]).toStartWith("chart is shown as text");
    const missing: string[] = [];
    blocks("```chart\ntype: bar\ndata: ../secrets.csv\nx: a\ny: b\n```", missing);
    expect(missing).toHaveLength(1);
  });

  test("callouts, asides, code output and demos", () => {
    const result = blocks(
      [
        "```note\nMind the *time zone*.\n```",
        "```warning\nNot for production.\n```",
        "```aside\nIn the margin.\n```",
        "```ts\nconsole.log(1 + 1);\n```",
        "```ts output\n2\n```",
        "```demo overnight-shift\nstart: 22:00\nlength: 8\n```",
        "```demo nope\n```",
      ].join("\n\n"),
    );
    expect(result[0]).toEqual({
      kind: "html",
      html: '<aside class="note-callout" data-kind="note" role="note"><p class="note-callout-label">Note</p><p>Mind the <em>time zone</em>.</p>\n</aside>\n<aside class="note-callout" data-kind="warning" role="note"><p class="note-callout-label">Warning</p><p>Not for production.</p>\n</aside>\n',
    });
    expect(result[1]).toEqual({ kind: "aside", html: "<p>In the margin.</p>\n" });
    expect(result[2]).toEqual({
      kind: "html",
      html: '<div class="note-run"><pre><code class="language-ts">console.log(1 + 1);\n</code></pre>\n<p class="note-run-label">Output</p><pre class="note-output"><code>2</code></pre>\n</div>\n',
    });
    expect(result[3]).toEqual({
      kind: "demo",
      name: "overnight-shift",
      options: { start: "22:00", length: "8" },
    });
    expect(result[4]).toEqual({ kind: "demo", name: "nope", options: {} });
  });

  test("nothing from the note is executed: HTML inside blocks stays text", () => {
    const html = JSON.stringify(
      blocks("```note\n<script>alert(1)</script>\n```\n\n```aside\n<iframe src=x>\n```"),
    );
    expect(html).not.toContain("<script");
    expect(html).not.toContain("<iframe");
  });

  test("the Markdown copy gets absolute media URLs; other paths are left alone", () => {
    expect(
      absoluteMarkdown(slug, "![a](images/shapes/shift.svg) ![b](images/other/x.png)", media),
    ).toBe(
      "![a](https://karthik.nz/notes/shapes/media/shift.svg?v=aaaaaaaaaaaa) ![b](images/other/x.png)",
    );
  });
});
