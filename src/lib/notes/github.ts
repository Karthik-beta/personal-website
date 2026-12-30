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

async function github(
  path: string,
  { token }: Options,
  accept: string,
  cache: RequestCache = "no-store",
) {
  const res = await fetch(`https://api.github.com${path}`, {
    headers: {
      Accept: accept,
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "karthik.nz notes",
    },
    cache,
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok)
    throw new NotesSourceError(`GitHub answered ${res.status} for ${path.split("?")[0]}`);
  return res;
}

type TreeEntry = { path: string; type: string; size?: number; sha: string };

/** A file as the repo lists it: its path, size and blob sha. */
export type RepoFile = { path: string; size: number; sha: string };

/**
 * Every file under notes/ and images/ at `ref`, from one call to the trees API (ADR 0035): the
 * sizes let the reader refuse big files before fetching them, and the shas version media URLs.
 */
export async function fetchRepoTree(options: Options): Promise<RepoFile[]> {
  const { repo, ref } = options;
  if (!isSafeRef(ref)) throw new NotesSourceError("unsafe ref");
  const res = await github(
    `/repos/${repo}/git/trees/${encodeURIComponent(ref)}?recursive=1`,
    options,
    "application/vnd.github+json",
  );
  const body = (await res.json()) as { tree?: TreeEntry[]; truncated?: boolean };
  if (!Array.isArray(body.tree)) throw new NotesSourceError("the tree has no entries");
  if (body.truncated) console.warn("[notes] the repo tree is truncated: some files are missing");
  return body.tree
    .filter(
      (entry) =>
        entry.type === "blob" &&
        (entry.path.startsWith(`${folder}/`) || entry.path.startsWith("images/")),
    )
    .map((entry) => ({ path: entry.path, size: entry.size ?? 0, sha: entry.sha }));
}

/**
 * One file's bytes, by its blob sha. A sha always means the same bytes, so Next keeps the answer for
 * good, across servers and deploys: "use cache" alone lives in one server's memory, and every new
 * server downloading every file used up GitHub's hourly limit.
 */
export async function fetchBlob(options: Options, sha: string): Promise<Uint8Array> {
  if (!/^[0-9a-f]{40}$/.test(sha)) throw new NotesSourceError("bad blob sha");
  const res = await github(
    `/repos/${options.repo}/git/blobs/${sha}`,
    options,
    "application/vnd.github.raw+json",
    "force-cache",
  );
  return new Uint8Array(await res.arrayBuffer());
}

/** The note files in notes/ (not nested), by name. */
export const noteFilesIn = (tree: RepoFile[]) =>
  tree.filter((file) => {
    const name = file.path.slice(folder.length + 1);
    return file.path.startsWith(`${folder}/`) && noteFileName.test(name);
  });

export { type Options as GitHubOptions };
