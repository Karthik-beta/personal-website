import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DraftBar } from "@/components/notes/draft-bar";
import { NoteArticle } from "@/components/notes/note-article";
import { getDraftNotes, getNote, getNotes, neighbours } from "@/lib/notes";
import { isSafeRef } from "@/lib/notes/github";
import { site } from "@/lib/site";

// New notes appear without a build (ADR 0033): published notes are prerendered, and a note
// merged later is rendered on its first visit and then cached until the webhook clears "notes".

// Cache Components needs at least one param. With no notes (no token at build time), this slug
// can't be a real note (slugs are kebab-case), so it renders the not-found page.
const placeholder = "_";

export async function generateStaticParams() {
  const notes = await getNotes();
  return notes.length > 0 ? notes.map((note) => ({ slug: note.slug })) : [{ slug: placeholder }];
}

export async function generateMetadata({ params }: PageProps<"/notes/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const { isEnabled } = await draftMode();
  if (isEnabled) return { title: "Draft preview", robots: { index: false, follow: false } };
  const note = await getNote(slug);
  if (!note) return { title: "Page not found" };
  const url = `/notes/${note.slug}`;
  const shared = { title: `${note.title} | ${site.name}`, description: note.summary };
  return {
    // A note's title already says what it is about, so it needs no separate search title
    // (ADR 0032 added one for case studies, whose names alone said nothing).
    title: note.title,
    description: note.summary,
    alternates: { canonical: note.canonical ?? url },
    // openGraph and twitter replace the layout's objects rather than merging, so repeat the shared fields.
    openGraph: {
      type: "article",
      locale: "en_GB",
      siteName: site.name,
      url,
      ...shared,
      publishedTime: note.publishedAt,
      modifiedTime: note.updatedAt ?? note.publishedAt,
      authors: [site.url],
      tags: note.tags,
    },
    twitter: { card: "summary_large_image", creator: site.x, ...shared },
  };
}

export default async function NotePage({ params, searchParams }: PageProps<"/notes/[slug]">) {
  const { slug } = await params;
  const { isEnabled: preview } = await draftMode();
  if (preview) {
    return (
      <Suspense>
        <DraftNote slug={slug} searchParams={searchParams} />
      </Suspense>
    );
  }
  const notes = await getNotes();
  const note = notes.find((item) => item.slug === slug);
  if (!note) notFound();
  return <NoteArticle note={note} {...neighbours(notes, slug)} />;
}

/** Draft mode only: the note as it is on ?ref=<branch> (or main), drafts included. */
async function DraftNote({
  slug,
  searchParams,
}: {
  slug: string;
  searchParams: PageProps<"/notes/[slug]">["searchParams"];
}) {
  const { ref } = await searchParams;
  const branch = typeof ref === "string" && isSafeRef(ref) ? ref : "main";
  const note = (await getDraftNotes(branch)).find((item) => item.slug === slug);
  if (!note) notFound();
  return (
    <>
      <DraftBar branch={branch === "main" ? undefined : branch} />
      <NoteArticle note={note} draft previewRef={branch} />
    </>
  );
}
