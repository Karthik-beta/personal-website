import { Marked, type Tokens } from "marked";
import { z } from "zod";
import { caseStudies } from "@/content/case-studies";
import { noteTags } from "@/content/notes-tags";
import { minutesFor, words } from "@/lib/reading-time";
import { site } from "@/lib/site";

// A note is one Markdown file in the notes repo (ADR 0033): YAML-style frontmatter between `---`
// lines, then a CommonMark + GFM body. Everything here is pure, so it is unit-tested.

const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** notes/2026-12-14-some-slug.md */
export const noteFileName = /^(\d{4}-\d{2}-\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;

const isoDate = z.iso.date();
/** Static routes under /notes win over a note with the same slug. */
const reservedSlugs = new Set(["opengraph-image"]);
const caseStudySlugs = caseStudies.map((study) => study.slug) as [string, ...string[]];

export const frontmatterSchema = z
  .object({
    title: z.string().trim().min(1).max(70),
    slug: z
      .string()
      .regex(kebab, "must be kebab-case")
      .refine((slug) => !reservedSlugs.has(slug), "is taken by a route under /notes"),
    summary: z.string().trim().min(1).max(160),
    status: z.enum(["draft", "published"]),
    publishedAt: isoDate.optional(),
    updatedAt: isoDate.optional(),
    tags: z.array(z.enum(noteTags)).max(3).default([]),
    project: z.enum(caseStudySlugs).optional(),
    canonical: z.url({ protocol: /^https$/ }).optional(),
  })
  .strict()
  .refine((fm) => fm.status === "draft" || fm.publishedAt, {
    message: "publishedAt is required when status is published",
    path: ["publishedAt"],
  })
  .refine((fm) => !fm.updatedAt || !fm.publishedAt || fm.updatedAt >= fm.publishedAt, {
    message: "updatedAt is before publishedAt",
    path: ["updatedAt"],
  });

export type Frontmatter = z.infer<typeof frontmatterSchema>;

export type Note = Frontmatter & {
  /** The file name in the notes repo: 2026-12-14-some-slug.md */
  file: string;
  /** The body as written, for the Markdown copy (ADR 0021). */
  markdown: string;
  /** The body as safe HTML. */
  html: string;
  readingMinutes: number;
};

export type ParseResult = { ok: true; note: Note } | { ok: false; file: string; error: string };

// ---- Frontmatter ---------------------------------------------------------------------------

/**
 * The frontmatter is a small, fixed subset of YAML: `key: value` lines, quoted or bare strings,
 * and lists as `[a, b]` or as `- item` lines under the key. Enough for the fields above, with no
 * YAML dependency; anything else fails validation and the note is skipped.
 */
export function splitFrontmatter(source: string): { data: Record<string, unknown>; body: string } {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text);
  if (!match) throw new Error("no frontmatter block");
  const data: Record<string, unknown> = {};
  let listKey: string | null = null;
  for (const line of match[1].split("\n")) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const item = /^\s+-\s+(.*)$/.exec(line) ?? /^-\s+(.*)$/.exec(line);
    if (item && listKey) {
      (data[listKey] as unknown[]).push(scalar(item[1]));
      continue;
    }
    const pair = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(line);
    if (!pair) throw new Error(`can't read frontmatter line: ${line.slice(0, 40)}`);
    const [, key, raw] = pair;
    if (key in data) throw new Error(`${key} appears twice`);
    listKey = null;
    if (raw === "") {
      data[key] = [];
      listKey = key;
    } else if (raw.startsWith("[") && raw.endsWith("]")) {
      const inner = raw.slice(1, -1).trim();
      data[key] = inner ? inner.split(",").map((part) => scalar(part.trim())) : [];
    } else {
      data[key] = scalar(raw);
    }
  }
  return { data, body: text.slice(match[0].length) };
}

function scalar(raw: string): string {
  // A quoted value keeps any "#" inside it; a comment can only follow the closing quote.
  const double = /^"((?:\\.|[^"\\])*)"(?:\s+#.*)?$/.exec(raw.trim());
  if (double) return double[1].replace(/\\(["\\])/g, "$1");
  const single = /^'((?:''|[^'])*)'(?:\s+#.*)?$/.exec(raw.trim());
  if (single) return single[1].replace(/''/g, "'");
  return raw.replace(/\s+#.*$/, "").trim();
}

// ---- Markdown ------------------------------------------------------------------------------

const escapeHtml = (text: string) =>
  text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** http(s), mailto and site-relative links only; anything else (javascript:, data:) is dropped. */
export function safeHref(href: string): string | null {
  const value = href.trim();
  if (/^\/(?!\/)/.test(value) || value.startsWith("#")) return value;
  try {
    const url = new URL(value);
    return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

const isExternal = (href: string) =>
  /^https?:\/\//.test(href) && new URL(href).origin !== new URL(site.url).origin;

const markdown = new Marked({
  gfm: true,
  breaks: false,
  renderer: {
    // No raw HTML: it is shown as text.
    html({ text }) {
      return escapeHtml(text);
    },
    // No images in this version (ADR 0033): the alt text stands in.
    image({ text }) {
      return escapeHtml(text);
    },
    // The note's title is the page's h1, so body headings start at h2.
    heading({ tokens, depth }) {
      const level = Math.min(Math.max(depth + 1, 2), 6);
      return `<h${level}>${this.parser.parseInline(tokens)}</h${level}>\n`;
    },
    link({ href, title, tokens }) {
      const text = this.parser.parseInline(tokens);
      const safe = safeHref(href);
      if (!safe) return text;
      const rel = isExternal(safe) ? ' rel="noopener"' : "";
      const titleAttr = title ? ` title="${escapeHtml(title)}"` : "";
      return `<a href="${escapeHtml(safe)}"${titleAttr}${rel}>${text}</a>`;
    },
    // Wide tables scroll inside their own box instead of widening the page.
    table(token: Tokens.Table) {
      const head = token.header.map((cell) => this.tablecell(cell)).join("");
      const rows = token.rows
        .map((row) => `<tr>${row.map((cell) => this.tablecell(cell)).join("")}</tr>\n`)
        .join("");
      return `<div class="note-table"><table>\n<thead>\n<tr>${head}</tr>\n</thead>\n${
        rows ? `<tbody>\n${rows}</tbody>\n` : ""
      }</table></div>\n`;
    },
  },
});

export function renderMarkdown(body: string): string {
  return markdown.parse(body, { async: false });
}

// ---- A whole note --------------------------------------------------------------------------

export function parseNote(file: string, source: string): ParseResult {
  const name = noteFileName.exec(file);
  if (!name) return { ok: false, file, error: "file name is not YYYY-MM-DD-slug.md" };
  let split: ReturnType<typeof splitFrontmatter>;
  try {
    split = splitFrontmatter(source);
  } catch (error) {
    return { ok: false, file, error: (error as Error).message };
  }
  const parsed = frontmatterSchema.safeParse(split.data);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return { ok: false, file, error: `${issue.path.join(".") || "frontmatter"}: ${issue.message}` };
  }
  const fm = parsed.data;
  if (fm.slug !== name[2]) return { ok: false, file, error: "slug does not match the file name" };
  const body = split.body.trim();
  return {
    ok: true,
    note: {
      ...fm,
      file,
      markdown: body,
      html: renderMarkdown(body),
      readingMinutes: minutesFor(words(fm.summary) + words(body)),
    },
  };
}

/** Newest first: by publishedAt, then by file name (which starts with the date). */
export function sortNotes<T extends Pick<Note, "publishedAt" | "file">>(notes: T[]): T[] {
  return [...notes].sort(
    (a, b) =>
      (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "") || b.file.localeCompare(a.file),
  );
}

/**
 * Parses every file, drops the ones that fail (reported through `onSkip`), drops drafts unless
 * asked for, and keeps the first of any duplicate slug.
 */
export function collectNotes(
  files: { name: string; source: string }[],
  { drafts = false, onSkip }: { drafts?: boolean; onSkip?: (file: string, error: string) => void },
): Note[] {
  const seen = new Set<string>();
  const notes: Note[] = [];
  for (const result of files.map((file) => parseNote(file.name, file.source))) {
    if (!result.ok) {
      onSkip?.(result.file, result.error);
      continue;
    }
    const { note } = result;
    if (!drafts && note.status !== "published") continue;
    if (seen.has(note.slug)) {
      onSkip?.(note.file, `slug ${note.slug} is already used`);
      continue;
    }
    seen.add(note.slug);
    notes.push(note);
  }
  return sortNotes(notes);
}
