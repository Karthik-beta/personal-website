import photo from "../../assets/photo/karthik-parameshwara-square.jpg";
import type { CaseStudy } from "@/content/case-studies";
import { decisionsPage } from "@/content/decisions";
import { openSource } from "@/content/open-source";
import type { Note } from "@/lib/notes/parse";
import { site } from "@/lib/site";

// schema.org JSON-LD for search engines (docs/design/11-performance-and-seo.md). Confirmed facts
// only, and only facts a reader can also see on the page (Google's structured-data guidelines).

const personId = `${site.url}/#person`;
const websiteId = `${site.url}/#website`;

const person = {
  "@type": "Person",
  "@id": personId,
  name: site.name,
  givenName: "Karthik",
  familyName: "Parameshwara",
  // The name on LinkedIn and the resume, so search engines can tie those profiles to this site.
  alternateName: "Karthik P",
  url: site.url,
  image: `${site.url}${photo.src}`,
  jobTitle: "Full-stack software engineer",
  description: site.description,
  address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
  alumniOf: { "@type": "CollegeOrUniversity", name: "MVJ College of Engineering" },
  knowsAbout: [
    "TypeScript",
    "Node.js",
    "NestJS",
    "Next.js",
    "React",
    "PostgreSQL",
    "Docker",
    "Python",
    "Rust",
  ],
  // Profiles elsewhere that are also Karthik's, including the writing profiles not linked on the page.
  sameAs: [
    site.links.github,
    site.links.linkedin,
    site.links.x,
    site.links.devto,
    site.links.hashnode,
  ],
};

// Google wants full date-times with a time zone (a bare date is flagged as invalid). The source
// dates are days, so send the start of that day in Bengaluru.
const dateTime = (date: string) => `${date}T00:00:00+05:30`;

// Everywhere else refers to the person by @id instead of repeating the details.
const personRef = { "@type": "Person", "@id": personId, name: site.name, url: site.url };

/** Home: the site's name, and a profile page whose subject is Karthik. */
export function homeStructuredData() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": websiteId,
        url: site.url,
        name: site.name,
        alternateName: "karthik.nz",
        inLanguage: "en-GB",
        publisher: { "@id": personId },
      },
      {
        "@type": "ProfilePage",
        url: site.url,
        name: site.title,
        isPartOf: { "@id": websiteId },
        inLanguage: "en-GB",
        dateCreated: dateTime(site.published),
        dateModified: dateTime(site.updated),
        mainEntity: person,
      },
    ],
  };
}

/** Case study: an article written by Karthik, plus breadcrumbs back to the home page. */
export function caseStudyStructuredData(study: CaseStudy) {
  const url = `${site.url}/work/${study.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        "@id": `${url}#article`,
        url,
        mainEntityOfPage: url,
        headline: study.title,
        description: study.summary,
        image: `${url}/opengraph-image`,
        datePublished: dateTime(study.published),
        dateModified: dateTime(study.updated),
        inLanguage: "en-GB",
        author: personRef,
        publisher: personRef,
        isPartOf: { "@id": websiteId },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: site.url },
          { "@type": "ListItem", position: 2, name: study.title, item: url },
        ],
      },
    ],
  };
}

/** Decisions: a page by Karthik about four decisions in Karthik's own products. */
export function decisionsStructuredData() {
  const url = `${site.url}/decisions`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: decisionsPage.title,
        description: decisionsPage.description,
        datePublished: dateTime(decisionsPage.published),
        dateModified: dateTime(decisionsPage.updated),
        inLanguage: "en-GB",
        author: personRef,
        isPartOf: { "@id": websiteId },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: site.url },
          { "@type": "ListItem", position: 2, name: "Product decisions", item: url },
        ],
      },
    ],
  };
}

/** Open source: a page listing Karthik's libraries as source code, plus breadcrumbs. */
export function openSourceStructuredData({
  description,
  updated,
}: {
  description: string;
  updated: string;
}) {
  const url = `${site.url}/open-source`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: `Open source | ${site.name}`,
        description,
        dateModified: dateTime(updated),
        inLanguage: "en-GB",
        author: personRef,
        isPartOf: { "@id": websiteId },
        hasPart: openSource.libraries.map((library) => ({
          "@type": "SoftwareSourceCode",
          name: library.name,
          description: library.summary,
          codeRepository: library.repo,
          programmingLanguage: library.languages,
          url: library.docs,
          author: personRef,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: site.url },
          { "@type": "ListItem", position: 2, name: "Open source", item: url },
        ],
      },
    ],
  };
}

/** Resume: a page about Karthik, plus breadcrumbs back to the home page. */
export function resumeStructuredData({
  description,
  updated,
}: {
  description: string;
  updated: string;
}) {
  const url = `${site.url}/resume`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `Resume | ${site.name}`,
        description,
        dateModified: dateTime(updated),
        inLanguage: "en-GB",
        about: personRef,
        author: personRef,
        isPartOf: { "@id": websiteId },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: site.url },
          { "@type": "ListItem", position: 2, name: "Resume", item: url },
        ],
      },
    ],
  };
}

const notesUrl = `${site.url}/notes`;
const blogId = `${notesUrl}#blog`;

/** Notes: a blog written by Karthik, listing each published note, plus breadcrumbs. */
export function notesStructuredData({
  description,
  notes,
  updated,
}: {
  description: string;
  notes: Note[];
  updated?: string;
}) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": blogId,
        url: notesUrl,
        name: `Notes | ${site.name}`,
        description,
        ...(updated && { dateModified: dateTime(updated) }),
        inLanguage: "en-GB",
        author: personRef,
        publisher: personRef,
        isPartOf: { "@id": websiteId },
        blogPost: notes.map((note) => ({ "@id": `${notesUrl}/${note.slug}#article` })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: site.url },
          { "@type": "ListItem", position: 2, name: "Notes", item: notesUrl },
        ],
      },
    ],
  };
}

/** A note: a blog post by Karthik, part of the notes blog, plus breadcrumbs. */
export function noteStructuredData(note: Note) {
  const url = `${notesUrl}/${note.slug}`;
  const published = note.publishedAt ?? note.file.slice(0, 10);
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        url,
        mainEntityOfPage: note.canonical ?? url,
        headline: note.title,
        description: note.summary,
        image: `${url}/opengraph-image`,
        datePublished: dateTime(published),
        dateModified: dateTime(note.updatedAt ?? published),
        ...(note.tags.length > 0 && { keywords: note.tags.join(", ") }),
        inLanguage: "en-GB",
        author: personRef,
        publisher: personRef,
        isPartOf: { "@id": blogId },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: site.name, item: site.url },
          { "@type": "ListItem", position: 2, name: "Notes", item: notesUrl },
          { "@type": "ListItem", position: 3, name: note.title, item: url },
        ],
      },
    ],
  };
}
