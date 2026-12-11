import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { cacheLife, cacheTag } from "next/cache";
import { fetchNoteFiles, notesRepo } from "./github";
import { collectNotes, noteFileName, type Note } from "./parse";

export type { Note } from "./parse";

/** The cache tag the webhook clears (ADR 0033). */
export const notesTag = "notes";

// Without a token there is nothing to read (local builds, previews): an empty list, so the build
// passes. NOTES_LOCAL_DIR reads a local folder of notes instead, for trying the design on a local
// build; it is ignored on Vercel.
async function readFiles(ref: string) {
  const localDir = process.env.VERCEL ? undefined : process.env.NOTES_LOCAL_DIR;
  if (localDir) {
    const names = (await readdir(localDir)).filter((name) => noteFileName.test(name));
    return Promise.all(
      names.map(async (name) => ({
        name,
        source: await readFile(path.join(localDir, name), "utf8"),
      })),
    );
  }
  // The same server-only token as the open-source page (Karthik, 2026-12-10); it must be able
  // to read the notes repo.
  const token = process.env.GITHUB_TOKEN;
  if (!token) return [];
  return fetchNoteFiles({ token, repo: notesRepo(), ref });
}

const logSkip = (file: string, error: string) => console.warn(`[notes] skipped ${file}: ${error}`);

// The last good list in this server instance, served if GitHub fails.
let lastGood: Note[] | null = null;

/**
 * How long a good list is kept. The webhook clears the "notes" tag on every push, so freshness
 * doesn't depend on these times. A long expire means a page nobody has opened for a while is
 * still served from the cache (and refreshed behind it), instead of making that visitor wait for
 * a cold server render and two GitHub calls.
 */
const notesLife = { stale: 300, revalidate: 86_400, expire: 30 * 86_400 };

/** Published notes on main, newest first. */
export async function getNotes(): Promise<Note[]> {
  "use cache";
  cacheTag(notesTag);
  try {
    const notes = collectNotes(await readFiles("main"), { onSkip: logSkip });
    lastGood = notes;
    cacheLife(notesLife);
    return notes;
  } catch (error) {
    // Never GitHub's text, only our own message. Cached briefly, so the next try comes soon.
    console.error(`[notes] could not read the notes repo: ${(error as Error).message}`);
    cacheLife("minutes");
    return lastGood ?? [];
  }
}

export async function getNote(slug: string): Promise<Note | undefined> {
  return (await getNotes()).find((note) => note.slug === slug);
}

/**
 * Every note at `ref`, drafts included. Only for draft mode, which skips the cache anyway, so this
 * is never cached and never feeds the sitemap, the feed, the Markdown copies or MCP.
 */
export async function getDraftNotes(ref: string): Promise<Note[]> {
  return collectNotes(await readFiles(ref), { drafts: true, onSkip: logSkip });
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
