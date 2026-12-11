import { maxMediaBytes, mediaExtension, mediaTypes } from "./media";
import type { Note } from "./parse";

// Who may see which media file (ADR 0035). Pure apart from the sources it is given, so it is
// unit-tested with fakes. The rules:
// - A name that isn't an allowed file name, or a slug that isn't a slug, is refused before any
//   source is asked.
// - Outside draft mode, only files in the folder listing of a *published* note, from the cached
//   notes list (tag "notes"), are served. The URL alone never decides; drafts and unmerged notes
//   are not found.
// - In draft mode with a preview branch, that branch's notes (drafts included) decide instead.
// - Only a file found in a listing is ever read, so a made-up URL costs no GitHub call once the
//   notes list is cached.

type ListedNote = Pick<Note, "slug" | "status" | "media">;

export type MediaSources = {
  /** Published notes, from the cache. */
  published: () => Promise<ListedNote[]>;
  /** Every note on a branch, for draft previews only. Not cached. */
  draft: (ref: string) => Promise<ListedNote[]>;
  /** A listed file's bytes. */
  read: (file: { slug: string; name: string; sha: string }, ref?: string) => Promise<Uint8Array>;
};

export type MediaAnswer =
  | { found: false }
  | { found: true; bytes: Uint8Array; sha: string; contentType: string; ext: string };

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export async function findMedia(
  { slug, name, draftRef }: { slug: string; name: string; draftRef?: string },
  sources: MediaSources,
): Promise<MediaAnswer> {
  const ext = mediaExtension(name);
  if (!slugPattern.test(slug) || !ext) return { found: false };
  const notes = draftRef ? await sources.draft(draftRef) : await sources.published();
  const note = notes.find(
    (item) => item.slug === slug && (draftRef !== undefined || item.status === "published"),
  );
  const file = note?.media.find((item) => item.name === name);
  if (!file || file.size > maxMediaBytes) return { found: false };
  const bytes = await sources.read({ slug, name, sha: file.sha }, draftRef);
  if (bytes.length > maxMediaBytes) return { found: false };
  return { found: true, bytes, sha: file.sha, contentType: mediaTypes[ext], ext };
}
