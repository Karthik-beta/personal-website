// Reads the notes repo through GitHub's REST API (ADR 0033). Server only: the token is read here
// and nowhere else, never logged and never sent to the browser. Errors carry a status, never
// GitHub's own text, so nothing from GitHub can reach a visitor.

import { noteFileName } from "./parse";

export const defaultNotesRepo = "Karthik-beta/notes";
const folder = "notes";

export class NotesSourceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotesSourceError";
  }
}

/** owner/name from NOTES_REPO, or the default. */
export function notesRepo(value = process.env.NOTES_REPO): string {
  const repo = value?.trim() || defaultNotesRepo;
  if (!/^[\w.-]+\/[\w.-]+$/.test(repo)) throw new NotesSourceError("NOTES_REPO is not owner/name");
  return repo;
}

/** A branch name that is safe to put in a URL (draft previews pass it in ?ref=). */
export function isSafeRef(ref: string): boolean {
  return /^[\w][\w./-]{0,199}$/.test(ref) && !ref.includes("..") && !ref.endsWith(".lock");
}

type Options = { token: string; repo: string; ref: string };

async function github(path: string, { token }: Options, accept: string) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: accept,
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "karthik.nz notes",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok)
    throw new NotesSourceError(`GitHub answered ${res.status} for ${path.split("?")[0]}`);
  return res;
}

/** Every note file in notes/ at `ref`, with its text. */
export async function fetchNoteFiles(
  options: Options,
): Promise<{ name: string; source: string }[]> {
  const { repo, ref } = options;
  if (!isSafeRef(ref)) throw new NotesSourceError("unsafe ref");
  const query = `?ref=${encodeURIComponent(ref)}`;
  const listing = await github(
    `/repos/${repo}/contents/${folder}${query}`,
    options,
    "application/vnd.github+json",
  );
  const entries = (await listing.json()) as { name: string; path: string; type: string }[];
  if (!Array.isArray(entries)) throw new NotesSourceError("notes/ is not a folder");
  const files = entries.filter((entry) => entry.type === "file" && noteFileName.test(entry.name));
  return Promise.all(
    files.map(async (entry) => {
      const res = await github(
        `/repos/${repo}/contents/${folder}/${encodeURIComponent(entry.name)}${query}`,
        options,
        "application/vnd.github.raw+json",
      );
      return { name: entry.name, source: await res.text() };
    }),
  );
}
