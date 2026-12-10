import { Rss } from "lucide-react";
import type { Metadata } from "next";
import { draftMode } from "next/headers";
import { MarginGrid } from "@/components/home/margin-grid";
import { DraftBar } from "@/components/notes/draft-bar";
import { NoteList } from "@/components/notes/note-list";
import { JsonLd } from "@/components/site/json-ld";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import { notesPage } from "@/content/notes";
import { getDraftNotes, getNotes, notesUpdated } from "@/lib/notes";
import { site } from "@/lib/site";
import { notesStructuredData } from "@/lib/structured-data";

const { title, description } = notesPage;

export async function generateMetadata(): Promise<Metadata> {
  const { isEnabled } = await draftMode();
  return {
    title,
    description,
    alternates: {
      canonical: "/notes",
      types: {
        "application/rss+xml": [{ url: "/notes/feed.xml", title: `${title} | ${site.name}` }],
      },
    },
    ...(isEnabled && { robots: { index: false, follow: false } }),
    // openGraph and twitter replace the layout's objects rather than merging, so repeat the shared fields.
    openGraph: {
      type: "website",
      locale: "en_GB",
      siteName: site.name,
      url: "/notes",
      title: `${title} | ${site.name}`,
      description,
    },
    twitter: {
      card: "summary_large_image",
      creator: site.x,
      title: `${title} | ${site.name}`,
      description,
    },
  };
}

export default async function NotesPage() {
  // Draft mode (ADR 0033) lists main with its drafts, fresh from the repo.
  const { isEnabled: preview } = await draftMode();
  const notes = preview ? await getDraftNotes("main") : await getNotes();

  return (
    <>
      {preview && <DraftBar />}
      <main id="content" className="pt-8 pb-16 lg:pt-12 lg:pb-24">
        {!preview && (
          <JsonLd
            data={notesStructuredData({ description, notes, updated: notesUpdated(notes) })}
          />
        )}
        <Container className="grid gap-12 md:gap-16">
          <MarginGrid>
            <header className="grid max-w-[65ch] gap-4">
              <h1 className="text-3xl font-semibold stretch-heading">{title}</h1>
              <p className="text-lg">{notesPage.lead}</p>
              <p className="text-sm">
                <TextLink
                  href="/notes/feed.xml"
                  kind="action"
                  data-track="rss_open"
                  icon={<Rss aria-hidden size={16} strokeWidth={1.75} />}
                >
                  {notesPage.feedLabel}
                </TextLink>
              </p>
            </header>
          </MarginGrid>

          {notes.length > 0 ? (
            <NoteList notes={notes} placement="notes_list" />
          ) : (
            <MarginGrid className="border-t border-rule pt-6">
              <p className="max-w-[65ch] text-muted">{notesPage.empty}</p>
            </MarginGrid>
          )}
        </Container>
      </main>
    </>
  );
}
