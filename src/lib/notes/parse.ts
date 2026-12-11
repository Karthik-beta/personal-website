import { Marked, type Token, type Tokens } from "marked";
import { z } from "zod";
import { caseStudies } from "@/content/case-studies";
import { noteTags } from "@/content/notes-tags";
import { minutesFor, words } from "@/lib/reading-time";
import { site } from "@/lib/site";
import { absoluteMediaUrl, darkName, isImageName, mediaExtension, mediaFolder } from "./media";

// A note is one Markdown file in the notes repo (ADR 0033): YAML-style frontmatter between `---`
// lines, then a CommonMark + GFM body. ADR 0035 lets a note carry a hero and figures from
// images/<slug>/ in the same repo.
// Everything here is pure, so it is unit-tested. Nothing from the notes repo is ever executed:
// no raw HTML, no script, no iframe, no MDX.

const kebab = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** notes/2026-12-14-some-slug.md */
export const noteFileName = /^(\d{4}-\d{2}-\d{2})-([a-z0-9]+(?:-[a-z0-9]+)*)\.md$/;

const isoDate = z.iso.date();
/** Static routes under /notes win over a note with the same slug. */
const reservedSlugs = new Set(["opengraph-image"]);
const caseStudySlugs = caseStudies.map((study) => study.slug) as [string, ...string[]];

export const figureWidths = ["text", "wide", "full"] as const;
export const ogImageModes = ["auto", "hero", "title"] as const;

export type FigureWidth = (typeof figureWidths)[number];
export type OgImageMode = (typeof ogImageModes)[number];

// ---- Inputs ---------------------------------------------------------------------------------

/** One file in images/<slug>/, as the reader found it. `text` only for CSV and JSON. */
export type MediaFile = {
  name: string;
  size: number;
  /** The git blob sha: it versions the file's URL. */
  sha: string;
  width?: number;
  height?: number;
  text?: string;
};

export type NoteInput = { name: string; source: string; media?: MediaFile[] };

/** Reports something wrong that didn't stop the note: a dropped field, a broken block. */
export type Warn = (file: string, message: string) => void;

// ---- Frontmatter: the rules -----------------------------------------------------------------

/** These must be right, or the note is skipped (ADR 0033). */
const requiredSchema = z
  .object({
    title: z.string().trim().min(1).max(70),
    slug: z
      .string()
      .regex(kebab, "must be kebab-case")
      .refine((slug) => !reservedSlugs.has(slug), "is taken by a route under /notes"),
    summary: z.string().trim().min(1).max(160),
    status: z.enum(["draft", "published"]),
    publishedAt: isoDate.optional(),
  })
  .refine((fm) => fm.status === "draft" || fm.publishedAt, {
    message: "publishedAt is required when status is published",
    path: ["publishedAt"],
  });

const heroSchema = z.union([
  z.literal("none"),
  z.object({
    src: z.string().min(1),
    alt: z.string().trim().min(1, "alt is required when src is set").max(300),
    dark: z.string().min(1).optional(),
    caption: z.string().trim().max(300).optional(),
    width: z.enum(figureWidths).optional(),
  }),
]);

/** These are optional: a bad value drops only that field, with a warning. */
const optionalSchemas = {
  updatedAt: isoDate,
  tags: z.array(z.string()),
  project: z.enum(caseStudySlugs),
  canonical: z.url({ protocol: /^https$/ }),
  hero: heroSchema,
  ogImage: z.enum(ogImageModes),
} as const;

const knownFields = new Set([
  ...Object.keys(requiredSchema.shape),
  ...Object.keys(optionalSchemas),
]);

export type Frontmatter = z.infer<typeof requiredSchema> & {
  updatedAt?: string;
  tags: string[];
  project?: string;
  canonical?: string;
  ogImage: OgImageMode;
};

/** An image from the note's folder, ready to show. */
export type NoteImage = {
  name: string;
  sha: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
  /** The dark-theme partner, if the note has one. */
  dark?: { name: string; sha: string };
};

export type Block = { kind: "html"; html: string } | { kind: "figure"; image: NoteImage };

export type Note = Frontmatter & {
  /** The file name in the notes repo: 2026-12-14-some-slug.md */
  file: string;
  /** The body as written, for the Markdown copy (ADR 0021). */
  markdown: string;
  /** The body as the page shows it, block by block (ADR 0035). */
  blocks: Block[];
  /** The body as static HTML for feed readers: absolute URLs, no script or SVG. */
  feedHtml: string;
  /** The hero image, if the note has one that can be shown. */
  hero?: NoteImage & { span: FigureWidth };
  /** Every figure, in order, for the Markdown copy and MCP. */
  figures: NoteImage[];
  /** The files in images/<slug>/ (no contents), for the media route. */
  media: Omit<MediaFile, "text">[];
  readingMinutes: number;
};

export type ParseResult = { ok: true; note: Note } | { ok: false; file: string; error: string };

// ---- Frontmatter: the reader ----------------------------------------------------------------

/**
 * The frontmatter is a small subset of YAML: `key: value` lines, quoted or bare strings, lists
 * as `[a, b]` or as `- item` lines under the key, and one level of nested `key: value` lines
 * under a key (hero:). No YAML dependency; a line it can't read fails the note.
 */
export function splitFrontmatter(source: string): { data: Record<string, unknown>; body: string } {
  const text = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const match = /^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text);
  if (!match) throw new Error("no frontmatter block");
  return { data: readPairs(match[1].split("\n")), body: text.slice(match[0].length) };
}

/** `key: value` lines, with lists and one level of nesting. */
export function readPairs(lines: string[]): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  let openKey: string | null = null;
  for (const line of lines) {
    if (!line.trim() || line.trimStart().startsWith("#")) continue;
    const indented = /^\s/.test(line);
    const item = /^\s*-\s+(.*)$/.exec(line);
    if (item && openKey) {
      const current = data[openKey];
      if (current === null) data[openKey] = [];
      if (!Array.isArray(data[openKey])) throw new Error(`${openKey} mixes a list and keys`);
      (data[openKey] as unknown[]).push(scalar(item[1]));
      continue;
    }
    const pair = /^\s*([A-Za-z][\w-]*):(?:\s+(.*)|\s*)$/.exec(line);
    if (!pair) throw new Error(`can't read line: ${line.trim().slice(0, 40)}`);
    const [, key, raw = ""] = pair;
    if (indented && openKey) {
      const current = data[openKey];
      if (current === null) data[openKey] = {};
      const map = data[openKey];
      if (!map || typeof map !== "object" || Array.isArray(map))
        throw new Error(`${openKey} mixes a list and keys`);
      if (key in map) throw new Error(`${openKey}.${key} appears twice`);
      (map as Record<string, unknown>)[key] = value(raw);
      continue;
    }
    if (indented) throw new Error(`can't read line: ${line.trim().slice(0, 40)}`);
    if (key in data) throw new Error(`${key} appears twice`);
    openKey = null;
    if (raw.trim() === "") {
      // A list or a map follows; which one depends on the first line under it.
      data[key] = null;
      openKey = key;
    } else {
      data[key] = value(raw);
    }
  }
  // A key with nothing under it is an empty list, as before.
  for (const [key, entry] of Object.entries(data)) if (entry === null) data[key] = [];
  return data;
}

function value(raw: string): unknown {
  const trimmed = raw.trim();
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    const inner = trimmed.slice(1, -1).trim();
    return inner ? inner.split(",").map((part) => scalar(part.trim())) : [];
  }
  return scalar(raw);
}

function scalar(raw: string): string {
  // A quoted value keeps any "#" inside it; a comment can only follow the closing quote.
  const double = /^"((?:\\.|[^"\\])*)"(?:\s+#.*)?$/.exec(raw.trim());
  if (double) return double[1].replace(/\\(["\\])/g, "$1");
  const single = /^'((?:''|[^'])*)'(?:\s+#.*)?$/.exec(raw.trim());
  if (single) return single[1].replace(/''/g, "'");
  return raw.replace(/\s+#.*$/, "").trim();
}

const issueText = (error: z.ZodError) => {
  const issue = error.issues[0];
  return `${issue.path.join(".") || "value"}: ${issue.message}`;
};

/**
 * Checks the frontmatter field by field. A bad required field fails the note; a bad optional
 * field is dropped with a warning; an unknown field is reported and ignored (ADR 0035).
 */
export function readFrontmatter(
  data: Record<string, unknown>,
  warn: (message: string) => void,
): { ok: true; fm: Frontmatter; hero?: z.infer<typeof heroSchema> } | { ok: false; error: string } {
  const required = requiredSchema.safeParse(data);
  if (!required.success) return { ok: false, error: issueText(required.error) };
  for (const key of Object.keys(data))
    if (!knownFields.has(key)) warn(`unknown field ${key} is ignored`);

  const optional: Record<string, unknown> = {};
  for (const [key, schema] of Object.entries(optionalSchemas)) {
    if (!(key in data)) continue;
    const parsed = (schema as z.ZodType).safeParse(data[key]);
    if (parsed.success) optional[key] = parsed.data;
    else warn(`${key} is dropped: ${issueText(parsed.error)}`);
  }

  // Tags: unknown ones are dropped one by one, and at most three are kept.
  const tags = ((optional.tags as string[] | undefined) ?? []).filter((tag) => {
    const known = (noteTags as readonly string[]).includes(tag);
    if (!known) warn(`tag "${tag}" is dropped: not in notes-tags.ts`);
    return known;
  });
  if (tags.length > 3) warn(`tags after the third are dropped`);

  const fm: Frontmatter = {
    ...required.data,
    updatedAt: optional.updatedAt as string | undefined,
    tags: tags.slice(0, 3),
    project: optional.project as string | undefined,
    canonical: optional.canonical as string | undefined,
    ogImage: (optional.ogImage as OgImageMode | undefined) ?? "auto",
  };
  if (fm.updatedAt && fm.publishedAt && fm.updatedAt < fm.publishedAt) {
    warn("updatedAt is dropped: it is before publishedAt");
    fm.updatedAt = undefined;
  }
  return { ok: true, fm, hero: optional.hero as z.infer<typeof heroSchema> | undefined };
}

// ---- Markdown -------------------------------------------------------------------------------

export const escapeHtml = (text: string) =>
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
    // An image inside a paragraph shows its alt text. Figures (an image on its own line, from
    // the note's folder) are found before this renderer runs: see noteBlocks().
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

type TokenList = Token[] & { links?: Tokens.Generic["links"] };
const renderTokens = (tokens: Token[], links: TokenList["links"]) =>
  markdown.parser(Object.assign([...tokens], { links: links ?? {} }) as never);

// ---- Media ----------------------------------------------------------------------------------

/**
 * A path in a note, as a file name in its own folder. The body uses the repo path
 * (images/<slug>/name, so the note also previews on GitHub from the repo root); the frontmatter
 * may also give the bare name. Anything else (another folder, "..", a URL) is null.
 */
export function ownMediaName(slug: string, path: string, bareAllowed = false): string | null {
  const value = path.trim().replace(/^\.\//, "");
  const prefix = `${mediaFolder(slug)}/`;
  const name = value.startsWith(prefix) ? value.slice(prefix.length) : bareAllowed ? value : null;
  return name && mediaExtension(name) ? name : null;
}

class Media {
  constructor(
    readonly slug: string,
    private files: MediaFile[],
    private warn: (message: string) => void,
  ) {}

  find(name: string) {
    return this.files.find((file) => file.name === name);
  }

  /** An image ready to show, or null (with a warning) if it isn't usable. */
  image(path: string, alt: string, caption: string | undefined, dark?: string, bare = false) {
    const name = ownMediaName(this.slug, path, bare);
    if (!name || !isImageName(name)) {
      this.warn(`image ${path} is not in ${mediaFolder(this.slug)}/: shown as its alt text`);
      return null;
    }
    const file = this.find(name);
    if (!file) {
      this.warn(`image ${name} is missing or too big: shown as its alt text`);
      return null;
    }
    if (!file.width || !file.height) {
      this.warn(`image ${name} has no readable size: shown as its alt text`);
      return null;
    }
    if (!alt.trim()) {
      this.warn(`image ${name} has no alt text: left out`);
      return null;
    }
    const darkFile = this.darkPartner(name, dark, bare);
    const image: NoteImage = {
      name,
      sha: file.sha,
      width: file.width,
      height: file.height,
      alt: alt.trim(),
      ...(caption?.trim() ? { caption: caption.trim() } : {}),
      ...(darkFile ? { dark: { name: darkFile.name, sha: darkFile.sha } } : {}),
    };
    return image;
  }

  /** The named dark file, or <name>-dark.<ext> when there is one. */
  private darkPartner(name: string, dark: string | undefined, bare: boolean) {
    if (dark) {
      const darkName = ownMediaName(this.slug, dark, bare);
      const file = darkName && isImageName(darkName) ? this.find(darkName) : undefined;
      if (!file) this.warn(`dark image ${dark} is not in the note's folder: ignored`);
      return file;
    }
    return this.find(darkName(name));
  }
}

// ---- Body blocks ----------------------------------------------------------------------------

/** The one image in a paragraph that has nothing else in it, or null. */
function loneImage(token: Token): Tokens.Image | null {
  if (token.type !== "paragraph") return null;
  const parts = (token as Tokens.Paragraph).tokens.filter(
    (part) => !(part.type === "text" && !part.raw.trim()),
  );
  return parts.length === 1 && parts[0].type === "image" ? (parts[0] as Tokens.Image) : null;
}

/**
 * The body as blocks (ADR 0035). Plain Markdown is one HTML block, exactly as before; an image
 * on its own line from the note's folder becomes a figure. An image that can't be shown keeps
 * showing its alt text, with a warning; it never breaks the page.
 */
export function noteBlocks(
  slug: string,
  body: string,
  media: MediaFile[],
  warn: (message: string) => void,
): { blocks: Block[]; figures: NoteImage[] } {
  const files = new Media(slug, media, warn);
  const tokens = markdown.lexer(body) as TokenList;
  const blocks: Block[] = [];
  const figures: NoteImage[] = [];
  let pending: Token[] = [];
  const flush = () => {
    if (pending.length === 0) return;
    const html = renderTokens(pending, tokens.links);
    pending = [];
    if (!html.trim()) return;
    const last = blocks.at(-1);
    if (last?.kind === "html") last.html += html;
    else blocks.push({ kind: "html", html });
  };

  for (const token of tokens) {
    const image = loneImage(token);
    const found =
      image && ownMediaName(slug, image.href)
        ? files.image(image.href, image.text, image.title ?? undefined)
        : null;
    if (found) {
      flush();
      figures.push(found);
      blocks.push({ kind: "figure", image: found });
    } else {
      pending.push(token);
    }
  }
  flush();
  return { blocks, figures };
}

// ---- Feed and Markdown copies ---------------------------------------------------------------

/**
 * The body for feed readers (ADR 0035): the hero first, then figures with their captions and
 * absolute image URLs,
 * links made absolute. Never a script, an iframe or an SVG.
 */
export function feedBody(slug: string, blocks: Block[], hero?: NoteImage): string {
  const all: Block[] = hero ? [{ kind: "figure", image: hero }, ...blocks] : blocks;
  return all
    .map((block) => {
      if (block.kind === "html") return block.html.replace(/href="\//g, `href="${site.url}/`);
      const { image } = block;
      const caption = image.caption ? `<figcaption>${escapeHtml(image.caption)}</figcaption>` : "";
      return `<figure><img src="${absoluteMediaUrl(slug, image.name, image.sha)}" alt="${escapeHtml(image.alt)}" width="${image.width}" height="${image.height}">${caption}</figure>\n`;
    })
    .join("");
}

/** The Markdown as written, with the note's own media paths made absolute (ADR 0035). */
export function absoluteMarkdown(
  slug: string,
  body: string,
  media: { name: string; sha: string }[],
) {
  const folder = mediaFolder(slug).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return body.replace(
    new RegExp(`(?:\\./)?${folder}/([A-Za-z0-9][A-Za-z0-9_.-]*)`, "g"),
    (whole, name: string) => {
      const file = media.find((item) => item.name === name);
      return file && !name.includes("..") ? absoluteMediaUrl(slug, name, file.sha) : whole;
    },
  );
}

// ---- A whole note ---------------------------------------------------------------------------

export function parseNote(input: NoteInput, onWarn?: Warn): ParseResult;
export function parseNote(file: string, source: string, onWarn?: Warn): ParseResult;
export function parseNote(
  first: NoteInput | string,
  second?: string | Warn,
  third?: Warn,
): ParseResult {
  const input: NoteInput =
    typeof first === "string" ? { name: first, source: second as string } : first;
  const onWarn = (typeof first === "string" ? third : (second as Warn | undefined)) ?? (() => {});
  const file = input.name;
  const warn = (message: string) => onWarn(file, message);
  const name = noteFileName.exec(file);
  if (!name) return { ok: false, file, error: "file name is not YYYY-MM-DD-slug.md" };
  let split: ReturnType<typeof splitFrontmatter>;
  try {
    split = splitFrontmatter(input.source);
  } catch (error) {
    return { ok: false, file, error: (error as Error).message };
  }
  const read = readFrontmatter(split.data, warn);
  if (!read.ok) return { ok: false, file, error: read.error };
  const { fm } = read;
  if (fm.slug !== name[2]) return { ok: false, file, error: "slug does not match the file name" };

  const media = input.media ?? [];
  const files = new Media(fm.slug, media, warn);
  let hero: Note["hero"];
  if (read.hero && read.hero !== "none") {
    const image = files.image(
      read.hero.src,
      read.hero.alt,
      read.hero.caption,
      read.hero.dark,
      true,
    );
    if (image) hero = { ...image, span: read.hero.width ?? "wide" };
  }
  if (fm.ogImage === "hero" && !hero)
    warn("ogImage is hero but there is no hero: the title card is used");

  const body = split.body.trim();
  const { blocks, figures } = noteBlocks(fm.slug, body, media, warn);
  return {
    ok: true,
    note: {
      ...fm,
      file,
      markdown: body,
      blocks,
      feedHtml: feedBody(fm.slug, blocks, hero),
      ...(hero ? { hero } : {}),
      figures: hero ? [hero, ...figures] : figures,
      media: media.map((file) => ({
        name: file.name,
        size: file.size,
        sha: file.sha,
        width: file.width,
        height: file.height,
      })),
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
 * asked for, and keeps the first of any duplicate slug. Problems that don't stop a note go to
 * `onWarn`.
 */
export function collectNotes(
  files: NoteInput[],
  {
    drafts = false,
    onSkip,
    onWarn,
  }: { drafts?: boolean; onSkip?: (file: string, error: string) => void; onWarn?: Warn },
): Note[] {
  const seen = new Set<string>();
  const notes: Note[] = [];
  for (const result of files.map((file) => parseNote(file, onWarn))) {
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
