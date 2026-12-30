import { describe, expect, test } from "bun:test";
import { notesFeed } from "./feed";
import { feedBody, noteBlocks, type MediaFile, type Note } from "./parse";

const feedHtml = (slug: string, markdown: string, media: MediaFile[] = []) =>
  feedBody(slug, noteBlocks(slug, markdown, media, () => {}).blocks);

const note = (
  slug: string,
  publishedAt: string,
  { markdown = "Body", media = [], ...extra }: Partial<Note> & { media?: MediaFile[] } = {},
): Note => ({
  title: `Note ${slug}`,
  slug,
  summary: `Summary of ${slug}`,
  status: "published",
  publishedAt,
  tags: [],
  layout: "standard",
  ogImage: "auto",
  file: `${publishedAt}-${slug}.md`,
  markdown,
  blocks: [],
  feedHtml: feedHtml(slug, markdown, media),
  figures: [],
  media,
  readingMinutes: 1,
  ...extra,
});

describe("RSS feed", () => {
  const notes = [
    note("newest", "2026-12-14", {
      title: `Tom & Jerry's <"cache">`,
      summary: "a < b & c",
      tags: ["Backend"],
      markdown: "See [Aria](/work/aria).",
    }),
    note("cdata", "2026-12-12", {
      // Markdown escapes ">", so only hand-made HTML can hold a CDATA end.
      feedHtml: "<p>A CDATA end: ]]> here.</p>",
    }),
    note("middle", "2026-12-10"),
    note("oldest", "2026-12-01"),
  ];
  const xml = notesFeed(notes);

  test("is well-formed XML with the RSS 2.0 parts", () => {
    expect(xml).toStartWith('<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"');
    expect(xml).toContain(
      '<atom:link href="https://karthik.nz/notes/feed.xml" rel="self" type="application/rss+xml"/>',
    );
    const parsed = new DOMParserLike(xml);
    expect(parsed.ok).toBe(true);
  });

  test("escapes titles and descriptions", () => {
    expect(xml).toContain("<title>Tom &amp; Jerry&apos;s &lt;&quot;cache&quot;&gt;</title>");
    expect(xml).toContain("<description>a &lt; b &amp; c</description>");
    expect(xml).toContain("<category>Backend</category>");
  });

  test("keeps full HTML in CDATA, with absolute links and a safe CDATA end", () => {
    expect(xml).toContain('href="https://karthik.nz/work/aria"');
    expect(xml).toContain("]]]]><![CDATA[>");
  });

  test("shapes become plain HTML: absolute images, tables for charts, links for demos", () => {
    const media: MediaFile[] = [
      { name: "shift.svg", size: 100, sha: "a".repeat(40), width: 600, height: 300 },
      { name: "hours.csv", size: 30, sha: "b".repeat(40), text: "day,hours\nMon,8\nTue,6\n" },
    ];
    const body = [
      "Before, with a [link](/work/workclock).",
      '![A night shift on a timeline](images/shaped/shift.svg "Mon 22:00 to Tue 06:00")',
      '```chart\n{ "type": "bar", "data": "hours.csv", "x": "day", "y": "hours", "caption": "Hours counted" }\n```',
      "```note\nCheck the **time zone**.\n```",
      "```aside\nA side remark.\n```",
      "```demo overnight-shift\nstart: 22:00\n```",
    ].join("\n\n");
    const shaped = notesFeed([note("shaped", "2026-12-14", { markdown: body, media })]);
    expect(shaped).toContain(
      '<img src="https://karthik.nz/notes/shaped/media/shift.svg?v=aaaaaaaaaaaa" alt="A night shift on a timeline" width="600" height="300"><figcaption>Mon 22:00 to Tue 06:00</figcaption>',
    );
    expect(shaped).toContain('href="https://karthik.nz/work/workclock"');
    expect(shaped).toContain("<table>");
    expect(shaped).toContain("<figcaption>Hours counted</figcaption>");
    expect(shaped).toContain("<blockquote><p><strong>Note</strong></p>");
    expect(shaped).toContain("<p>A side remark.</p>");
    expect(shaped).toContain(
      '<p><a href="https://karthik.nz/notes/shaped">Interactive demo on karthik.nz</a></p>',
    );
    expect(shaped).not.toMatch(/<(script|iframe|svg)\b/i);
    expect(shaped).not.toMatch(/(src|href)="\//);
    expect(new DOMParserLike(shaped).ok).toBe(true);
  });

  test("lists notes newest first, as given, with RFC 822 dates", () => {
    const order = [...xml.matchAll(/<link>https:\/\/karthik\.nz\/notes\/([a-z]+)<\/link>/g)].map(
      (m) => m[1],
    );
    expect(order).toEqual(["newest", "cdata", "middle", "oldest"]);
    expect(xml).toContain("<pubDate>Sun, 13 Dec 2026 18:30:00 GMT</pubDate>");
  });

  test("keeps only the latest notes and leaves drafts out", () => {
    const many = Array.from({ length: 25 }, (_, i) =>
      note(`n${i}`, `2026-11-${String(28 - i).padStart(2, "0")}`),
    );
    expect(notesFeed(many).match(/<item>/g)).toHaveLength(20);
    expect(notesFeed([note("d", "2026-12-01", { status: "draft" })])).not.toContain("<item>");
  });

  test("lastBuildDate is the latest change, even on an older note", () => {
    const updated = notesFeed([
      note("newest", "2026-12-09"),
      note("older", "2026-12-01", { updatedAt: "2026-12-10" }),
    ]);
    expect(updated).toContain(
      `<lastBuildDate>${new Date("2026-12-10T00:00:00+05:30").toUTCString()}`,
    );
  });
});

/** A small well-formedness check: every tag closes in order (CDATA and declarations skipped). */
class DOMParserLike {
  ok: boolean;
  constructor(xml: string) {
    const stack: string[] = [];
    const body = xml.replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, "").replace(/<\?[\s\S]*?\?>/g, "");
    let ok = !/&(?!amp;|lt;|gt;|quot;|apos;)/.test(body);
    for (const [, close, name, selfClose] of body.matchAll(/<(\/?)([\w:]+)[^>]*?(\/?)>/g)) {
      if (selfClose) continue;
      if (close) ok &&= stack.pop() === name;
      else stack.push(name);
    }
    this.ok = ok && stack.length === 0;
  }
}

test("a table inside a callout stays inside its blockquote", () => {
  const html = feedHtml("x", "```note\n| a | b |\n|---|---|\n| 1 | 2 |\n\nAfter.\n```\n");
  expect(html).toStartWith("<blockquote><p><strong>Note</strong></p>");
  expect(html).toEndWith("<p>After.</p>\n</blockquote>\n");
  expect(html.match(/<div/g)?.length).toBe(html.match(/<\/div>/g)?.length);
});
