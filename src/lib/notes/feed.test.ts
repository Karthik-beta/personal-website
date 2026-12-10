import { describe, expect, test } from "bun:test";
import { notesFeed } from "./feed";
import type { Note } from "./parse";

const note = (slug: string, publishedAt: string, extra: Partial<Note> = {}): Note => ({
  title: `Note ${slug}`,
  slug,
  summary: `Summary of ${slug}`,
  status: "published",
  publishedAt,
  tags: [],
  file: `${publishedAt}-${slug}.md`,
  markdown: "Body",
  html: "<p>Body</p>\n",
  readingMinutes: 1,
  ...extra,
});

describe("RSS feed", () => {
  const notes = [
    note("newest", "2026-12-14", {
      title: `Tom & Jerry's <"cache">`,
      summary: "a < b & c",
      tags: ["Backend"],
      html: '<p>See <a href="/work/aria">Aria</a>. A CDATA end: ]]> here.</p>',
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

  test("lists notes newest first, as given, with RFC 822 dates", () => {
    const order = [...xml.matchAll(/<link>https:\/\/karthik\.nz\/notes\/([a-z]+)<\/link>/g)].map(
      (m) => m[1],
    );
    expect(order).toEqual(["newest", "middle", "oldest"]);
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
