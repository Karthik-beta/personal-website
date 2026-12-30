import { createHash } from "node:crypto";
import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import { fetchBlob, fetchRepoTree, noteFilesIn, notesRepo, type RepoFile } from "./github";
import { imageSize, isImageName, maxMediaBytes, maxMediaFiles, mediaExtension } from "./media";
import { findMedia } from "./media-access";
import { collectNotes, noteFileName, type MediaFile, type Note, type NoteInput } from "./parse";

export type { Note } from "./parse";

/** The cache tag the webhook clears (ADR 0033). */
export const notesTag = "notes";

/** Where notes are read from: the repo through GitHub, or a local folder laid out the same way. */
type Source = {
  tree: RepoFile[];
  read: (file: Pick<RepoFile, "path" | "sha">) => Promise<Uint8Array>;
};

// NOTES_LOCAL_DIR reads a local folder instead, for trying the design on a local build; it is
// ignored on Vercel. The folder is laid out like the repo (notes/ and images/<slug>/), or holds
// note files directly.
const localDir = () => (process.env.VERCEL ? undefined : process.env.NOTES_LOCAL_DIR);

async function localSource(dir: string): Promise<Source> {
  const nested = await stat(path.join(dir, "notes")).then(
    (info) => info.isDirectory(),
    () => false,
  );
  const notesDir = nested ? path.join(dir, "notes") : dir;
  const tree: RepoFile[] = [];
  const add = async (repoPath: string, filePath: string) => {
    const bytes = await readFile(filePath);
    const sha = createHash("sha1").update(bytes).digest("hex");
    tree.push({ path: repoPath, size: bytes.length, sha });
  };
  for (const name of await readdir(notesDir)) {
    if (noteFileName.test(name)) await add(`notes/${name}`, path.join(notesDir, name));
  }
  const imagesDir = path.join(dir, "images");
  const folders = await readdir(imagesDir).catch(() => [] as string[]);
  for (const folder of folders) {
    const names = await readdir(path.join(imagesDir, folder)).catch(() => [] as string[]);
    for (const name of names)
      await add(`images/${folder}/${name}`, path.join(imagesDir, folder, name));
  }
  return {
    tree,
    read: async (file) => {
      const filePath = file.path.startsWith("notes/")
        ? path.join(notesDir, file.path.slice("notes/".length))
        : path.join(dir, file.path);
      return new Uint8Array(await readFile(filePath));
    },
  };
}

function githubOptions(ref: string) {
  // The same server-only token as the open-source page (Karthik, 2026-12-10); it must be able
  // to read the notes repo.
  const token = process.env.GITHUB_TOKEN;
  return token ? { token, repo: notesRepo(), ref } : null;
}

// Without a token there is nothing to read (local builds, previews): an empty list, so the build
// passes.
async function openSource(ref: string): Promise<Source | null> {
  const dir = localDir();
  if (dir) return localSource(dir);
  const options = githubOptions(ref);
  if (!options) return null;
  return { tree: await fetchRepoTree(options), read: (file) => fetchBlob(options, file.sha) };
}

const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);

/**
 * The media of one note: its folder's allowed files, at most 20, each at most 1 MB (ADR 0035).
 * Images the note names (and their dark partners) are read for their size; CSV and JSON files
 * are read for charts. Nothing else is fetched.
 */
async function noteMedia(source: Source, file: string, slug: string, note: string) {
  const prefix = `images/${slug}/`;
  const found = source.tree.filter((entry) => {
    const name = entry.path.slice(prefix.length);
    return entry.path.startsWith(prefix) && !name.includes("/") && mediaExtension(name) !== null;
  });
  const usable = found.filter((entry) => {
    if (entry.size <= maxMediaBytes) return true;
    logWarn(file, `${entry.path} is over 1 MB: left out`);
    return false;
  });
  if (usable.length > maxMediaFiles)
    logWarn(file, `images/${slug}/ has more than ${maxMediaFiles} files: only the first are used`);
  return Promise.all(
    usable.slice(0, maxMediaFiles).map(async (entry): Promise<MediaFile> => {
      const name = entry.path.slice(prefix.length);
      const media: MediaFile = { name, size: entry.size, sha: entry.sha };
      const named = note.includes(name) || note.includes(name.replace(/-dark(\.\w+)$/, "$1"));
      if (isImageName(name) && named) {
        const size = imageSize(name, await source.read(entry));
        if (size) Object.assign(media, size);
      } else if (/\.(csv|json)$/i.test(name) && named) {
        media.text = text(await source.read(entry));
      }
      return media;
    }),
  );
}

async function readFiles(ref: string): Promise<NoteInput[]> {
  const source = await openSource(ref);
  if (!source) return [];
  return Promise.all(
    noteFilesIn(source.tree).map(async (entry) => {
      const name = entry.path.slice("notes/".length);
      const noteText = text(await source.read(entry));
      const slug = noteFileName.exec(name)![2];
      return { name, source: noteText, media: await noteMedia(source, name, slug, noteText) };
    }),
  );
}

const logSkip = (file: string, error: string) => console.warn(`[notes] skipped ${file}: ${error}`);

// Each warning once per server instance (so about once per build), in the server log only.
const warned = new Set<string>();
function logWarn(file: string, message: string) {
  const key = `${file}: ${message}`;
  if (warned.has(key)) return;
  warned.add(key);
  console.warn(`[notes] ${key}`);
}

// The last good list in this server instance, served if GitHub fails.
let lastGood: Note[] | null = null;

/**
 * How long a good list is kept. The webhook clears the "notes" tag on every push, so freshness
 * doesn't depend on these times. A long expire means a page nobody has opened for a while is
 * still served from the cache (and refreshed behind it), instead of making that visitor wait for
 * a cold server render and two GitHub calls. `stale` is how long a browser keeps a note it fetched
 * ahead: at five minutes, reading one note was enough for the next one to need fetching again.
 */
const notesLife = { stale: 3600, revalidate: 86_400, expire: 30 * 86_400 };

/** Published notes on main, newest first. */
export async function getNotes(): Promise<Note[]> {
  "use cache";
  cacheTag(notesTag);
  try {
    const notes = collectNotes(await readFiles("main"), { onSkip: logSkip, onWarn: logWarn });
    lastGood = notes;
    cacheLife(notesLife);
    return notes;
  } catch (error) {
    // Never GitHub's text, only our own message.
    console.error(`[notes] could not read the notes repo: ${(error as Error).message}`);
    // An empty list would be cached, and every note would answer 404. An error isn't cached: pages
    // that exist stay as they are, and a build stops instead of going live without its notes.
    if (!lastGood) throw error;
    cacheLife("minutes");
    return lastGood;
  }
}

/**
 * The notes to prerender. Cache Components needs at least one: with none (no token at build time),
 * a slug that can't be a real note (they are kebab-case), which renders the not-found page.
 */
export async function noteParams() {
  const notes = await getNotes();
  return notes.length > 0 ? notes.map((note) => ({ slug: note.slug })) : [{ slug: "_" }];
}

export async function getNote(slug: string): Promise<Note | undefined> {
  return (await getNotes()).find((note) => note.slug === slug);
}

/**
 * Every note at `ref`, drafts included. Only for draft mode, which skips the cache anyway, so this
 * is never cached and never feeds the sitemap, the feed, the Markdown copies or MCP.
 */
export async function getDraftNotes(ref: string): Promise<Note[]> {
  return collectNotes(await readFiles(ref), { drafts: true, onSkip: logSkip, onWarn: logWarn });
}

/** The previous (older) and next (newer) published notes around `slug`. */
export function neighbours(notes: Note[], slug: string) {
  const index = notes.findIndex((note) => note.slug === slug);
  if (index === -1) return { older: undefined, newer: undefined };
  return { older: notes[index + 1], newer: notes[index - 1] };
}

/** The date a note last changed. */
export const noteUpdated = (note: Note) => note.updatedAt ?? note.publishedAt ?? "";

/** The latest date anything on /notes changed, for the sitemap and structured data. */
export const notesUpdated = (notes: Note[]) => notes.map(noteUpdated).sort().at(-1);

/** "10 Dec 2026" */
export function formatNoteDate(date: string, month: "short" | "long" = "short") {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month,
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

/**
 * A media file, if this visitor may see it (media-access.ts): published notes from the cached
 * list, or the preview branch's notes in draft mode. Bytes of published files are cached under
 * the "notes" tag, keyed by the file's sha; draft previews skip the cache.
 */
export function getMediaFile(slug: string, name: string, draftRef?: string) {
  return findMedia(
    { slug, name, draftRef },
    {
      published: getNotes,
      draft: getDraftNotes,
      read: (file, ref) => {
        const repoFile = { path: `images/${file.slug}/${file.name}`, sha: file.sha };
        return ref ? readMedia(repoFile, ref) : cachedMedia(repoFile.path, file.sha);
      },
    },
  );
}

async function readMedia(file: { path: string; sha: string }, ref: string) {
  const dir = localDir();
  if (dir) return (await localSource(dir)).read(file);
  const options = githubOptions(ref);
  if (!options) throw new Error("no token");
  return fetchBlob(options, file.sha);
}

async function cachedMedia(filePath: string, sha: string): Promise<Uint8Array> {
  "use cache";
  cacheTag(notesTag);
  cacheLife(notesLife);
  return readMedia({ path: filePath, sha }, "main");
}
