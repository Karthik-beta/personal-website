import type { MetadataRoute } from "next";
import { caseStudies } from "@/content/case-studies";
import { decisionsPage } from "@/content/decisions";
import { resume } from "@/content/resume";
import { getNotes, noteUpdated, notesUpdated } from "@/lib/notes";
import { getOpenSource, lastActivity } from "@/lib/open-source";
import { site } from "@/lib/site";

// Google ignores changefreq and priority, but uses lastModified when it is accurate, so these are
// real content dates (site.updated, the decisions page's, the resume's and each study's `updated`, the open-source
// page's latest activity, each note's updatedAt or publishedAt), never the build date.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [openSource, notes] = await Promise.all([getOpenSource(), getNotes()]);
  return [
    { url: site.url, lastModified: site.updated },
    { url: `${site.url}/decisions`, lastModified: decisionsPage.updated },
    { url: `${site.url}/resume`, lastModified: resume.updated },
    { url: `${site.url}/open-source`, lastModified: lastActivity(openSource) },
    ...caseStudies.map((study) => ({
      url: `${site.url}/work/${study.slug}`,
      lastModified: study.updated,
    })),
    // Notes (ADR 0033) come from the cached notes list, so the sitemap refreshes with the "notes"
    // tag. Drafts never get here, and notes first published elsewhere point there instead.
    { url: `${site.url}/notes`, lastModified: notesUpdated(notes) ?? site.updated },
    ...notes
      .filter((note) => !note.canonical)
      .map((note) => ({ url: `${site.url}/notes/${note.slug}`, lastModified: noteUpdated(note) })),
  ];
}
