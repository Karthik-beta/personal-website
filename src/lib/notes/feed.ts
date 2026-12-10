import { site } from "@/lib/site";
import type { Note } from "./parse";

// RSS 2.0 for /notes/feed.xml (ADR 0033): the latest notes with their full text.

export const feedPath = "/notes/feed.xml";
export const feedLimit = 20;

export const escapeXml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

/** CDATA can't contain "]]>", so split it across two sections. */
const cdata = (text: string) => `<![CDATA[${text.replace(/]]>/g, "]]]]><![CDATA[>")}]]>`;

/** RFC 822 date for the start of the day in Bengaluru, like the structured data. */
const rfc822 = (date: string) => new Date(`${date}T00:00:00+05:30`).toUTCString();

/** Feed readers show the HTML outside the site, so site-relative links become absolute. */
const absoluteLinks = (html: string) => html.replace(/href="\//g, `href="${site.url}/`);

export function notesFeed(notes: Note[], limit = feedLimit): string {
  const items = notes
    .filter((note) => note.status === "published" && note.publishedAt)
    .slice(0, limit);
  const url = `${site.url}/notes`;
  // The latest change of any item, since an older note can be updated after a newer one.
  const lastBuild = items
    .map((note) => note.updatedAt ?? note.publishedAt!)
    .reduce<string | undefined>(
      (latest, date) => (!latest || date > latest ? date : latest),
      undefined,
    );
  const lines = [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:content="http://purl.org/rss/1.0/modules/content/">`,
    `<channel>`,
    `<title>${escapeXml(`Notes | ${site.name}`)}</title>`,
    `<link>${url}</link>`,
    `<atom:link href="${site.url}${feedPath}" rel="self" type="application/rss+xml"/>`,
    `<description>${escapeXml(`Short field notes by ${site.name}.`)}</description>`,
    `<language>en-GB</language>`,
    ...(lastBuild ? [`<lastBuildDate>${rfc822(lastBuild)}</lastBuildDate>`] : []),
    ...items.map((note) => {
      const link = `${url}/${note.slug}`;
      return [
        `<item>`,
        `<title>${escapeXml(note.title)}</title>`,
        `<link>${link}</link>`,
        `<guid isPermaLink="true">${link}</guid>`,
        `<pubDate>${rfc822(note.publishedAt!)}</pubDate>`,
        `<description>${escapeXml(note.summary)}</description>`,
        ...note.tags.map((tag) => `<category>${escapeXml(tag)}</category>`),
        `<content:encoded>${cdata(absoluteLinks(note.html))}</content:encoded>`,
        `</item>`,
      ].join("\n");
    }),
    `</channel>`,
    `</rss>`,
  ];
  return `${lines.join("\n")}\n`;
}
