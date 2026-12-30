import { caseStudies, type CaseSection, type CaseStudy } from "@/content/case-studies";
import { home, type Chapter, type ChapterBlock } from "@/content/home";
import { openSource, type OwnProject } from "@/content/open-source";
import { notesPage } from "@/content/notes";
import {
  entryNotes,
  resume,
  resumeDescription,
  type ResumeRow,
  type ResumeSection,
} from "@/content/resume";
import { formatNoteDate, getNotes, type Note } from "@/lib/notes";
import { feedPath } from "@/lib/notes/feed";
import { absoluteMediaUrl } from "@/lib/notes/media";
import { absoluteMarkdown } from "@/lib/notes/parse";
import {
  activitySummary,
  formatDay,
  getOpenSource,
  libraryVersion,
  type OpenSourceData,
} from "@/lib/open-source";
import type { Report } from "@/lib/open-source/fetch";
import {
  advisoryLine,
  contributionTotals,
  creditTotals,
  projectCounts,
  reportStatus,
  reportStatusText,
  fetchedAt,
  homeTeaser,
  installLinks,
  lights,
  projectName,
  reviewTime,
  stars,
  versionText,
} from "@/lib/open-source/words";
import { readingLabel, readingMinutes } from "@/lib/reading-time";
import { site } from "@/lib/site";

// Markdown versions of the pages, for AI assistants and agents (docs/design/14-agent-access.md).
// Every line is built from the content the page renders, so it can only say what the page says;
// scripts/check-agent-docs.ts proves that against a production build.

export type AgentDoc = {
  /** The HTML page this mirrors: "/resume". */
  path: string;
  title: string;
  /** One line, for llms.txt. */
  summary: string;
  /** Where search engines should look instead, when not this site (a note first published elsewhere). */
  canonical?: string;
  markdown: () => Promise<string>;
};

const absolute = (href: string) => (href.startsWith("/") ? `${site.url}${href}` : href);
const link = (label: string, href: string) =>
  `[${label.replace(/[[\]]/g, "\\$&")}](${absolute(href)})`;
const links = (items: { label: string; href: string }[]) =>
  items.map((item) => link(item.label, item.href)).join(" · ");
const md = (...blocks: (string | false | null | undefined)[]) =>
  `${blocks.filter(Boolean).join("\n\n")}\n`;

const range = (chapter: Chapter) => `${chapter.from[1]} – ${chapter.to ? chapter.to[1] : "now"}`;

function chapterBlock(block: ChapterBlock) {
  if (typeof block === "string") return block;
  if ("quote" in block) return `> ${block.quote}`;
  const { paragraphs, name, role, href } = block.recommendation;
  return [
    ...paragraphs.map((paragraph, i) => `> “${paragraph}${i === paragraphs.length - 1 ? "”" : ""}`),
    `> ${name}, ${role}. ${link("Read it on LinkedIn", href)}`,
  ].join("\n>\n");
}

const factLines = (facts: { label: string; value: string }[]) =>
  facts.map((fact) => `- **${fact.label}:** ${fact.value}`).join("\n");

async function homeMarkdown() {
  const { hero, showcase, proof, contact } = home;
  const { title, sentence, pace, latest } = homeTeaser(await getOpenSource());
  return md(
    `# ${hero.headline.join(" ")}`,
    hero.lead,
    link(hero.action, `mailto:${site.email}`),
    hero.availability,
    `## ${showcase.title}`,
    ...showcase.projects.map((project) =>
      md(
        `### ${project.name}`,
        project.text,
        link(project.link.label, project.link.href),
      ).trimEnd(),
    ),
    `## ${proof.title.join(" ")}`,
    ...[proof.pager, proof.database, proof.hours, proof.race].map((item) =>
      md(`### ${item.title}`, item.text).trimEnd(),
    ),
    `## ${title}`,
    sentence,
    pace,
    home.openSource.live,
    latest?.title,
    link(home.openSource.link, "/open-source"),
    `## ${contact.title}`,
    contact.lead,
    contact.role,
    link(site.email, `mailto:${site.email}`),
    links([
      { label: contact.actions.resume, href: site.resume },
      { label: contact.actions.github, href: site.links.github },
      { label: contact.actions.linkedin, href: site.links.linkedin },
      { label: contact.actions.x, href: site.links.x },
    ]),
  );
}

async function aboutMarkdown() {
  const { about, chapters, work } = home;
  const { hello, company, next } = about;
  return md(
    `# ${hello.title}`,
    hello.lead,
    ...about.story,
    `## ${company.title}`,
    ...company.text,
    factLines([...home.facts, ...about.details]),
    `## ${chapters.title}`,
    ...chapters.items.map((chapter) =>
      md(
        `### ${chapter.title}`,
        [chapter.role, range(chapter)].filter(Boolean).join(" · "),
        ...chapter.blocks.map(chapterBlock),
      ).trimEnd(),
    ),
    `## ${work.title}`,
    ...work.films.map(({ name, text, link: { href, label } }) =>
      md(`### ${name}`, text, link(label, href)).trimEnd(),
    ),
    work.intro,
    ...work.projects.map((project) =>
      md(
        `### ${project.href ? link(project.title, project.href) : project.title}`,
        project.years,
        project.summary,
        project.stack.join(", "),
        links(project.links),
      ).trimEnd(),
    ),
    `## ${next.title}`,
    next.text,
    next.daylight.unknown,
    link(site.email, `mailto:${site.email}`),
  );
}

/** A project's link as the PDF prints it ("blinkql.karthik.nz"), made clickable. */
const projectHref = (text: string) =>
  text.startsWith("karthik.nz/") ? text.slice("karthik.nz".length) : `https://${text}`;

const row = ({ left, right, note }: ResumeRow) =>
  `${note ? `${left} | ${link(note, projectHref(note))}` : left} · ${right}`;

function resumeSection(section: ResumeSection) {
  const heading = `## ${section.title}`;
  if (section.kind === "text") return md(heading, section.text).trimEnd();
  if (section.kind === "lines") {
    return md(
      heading,
      section.lines.map((line) => `- **${line.label}** ${line.text}`).join("\n"),
    ).trimEnd();
  }
  return md(
    heading,
    ...section.entries.map((entry) =>
      md(
        `### ${row(entry.head)}`,
        entry.sub && row(entry.sub),
        ...entry.lines,
        entry.bullets.map((bullet) => `- ${bullet.text}`).join("\n"),
        entryNotes(entry)
          .map(
            (note) =>
              `- **Evidence:** ${note.text}${note.links.map((l) => ` ${link(l.label, l.href)}`).join("")}`,
          )
          .join("\n"),
      ).trimEnd(),
    ),
  ).trimEnd();
}

const resumeUpdated = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(resume.updated));

async function resumeMarkdown() {
  return md(
    `# ${resume.name}`,
    resume.contact
      .map((line) =>
        line.map((item) => (item.href ? link(item.text, item.href) : item.text)).join(" · "),
      )
      .join("\n\n"),
    `Updated ${resumeUpdated} · ${link("Download PDF", site.resumePdf)}`,
    ...resume.sections.map(resumeSection),
  );
}

function creditsMarkdown(data: Awaited<ReturnType<typeof getOpenSource>>) {
  const credited = creditTotals(data);
  if (!credited || !data.credits) return [];
  const { advisories, coAuthored } = data.credits;
  return [
    "## Credits",
    "Where other projects name me: security advisories that credit me, and other people’s pull requests that list me as a co-author.",
    credited,
    advisories.length > 0 &&
      md(
        "### Security advisories",
        advisories
          .map(
            (a) =>
              `- ${link(a.summary, a.url)} · ${formatDay(a.published, data.today)} · ${projectName(a.repo)}, ${a.id}. ${advisoryLine(a)}`,
          )
          .join("\n"),
      ).trimEnd(),
    coAuthored.length > 0 &&
      md(
        "### Co-authored",
        coAuthored
          .map(
            (pr) =>
              `- ${link(pr.title, pr.url)} · ${formatDay(pr.merged, data.today)} · Co-author on ${pr.author}’s pull request to ${projectName(pr.repo)}`,
          )
          .join("\n"),
      ).trimEnd(),
  ].filter((part): part is string => Boolean(part));
}

/** As the page shows it: the first part of the status links to the fix. */
const fixStatus = (report: Report, today: string, href: string) => {
  const { lead, rest } = reportStatus(report, today);
  return `${link(lead, href)} ${rest}`;
};

function ownProject(project: OwnProject, data: OpenSourceData) {
  const release = data.releases.find((item) => item.name === project.name);
  const install = installLinks(project);
  return md(
    `### ${project.name}`,
    release && `Released ${formatDay(release.released, data.today)}`,
    project.summary,
    [
      `- **Version:** ${versionText(project, release)}`,
      ...(install.length > 0 ? [`- **Install from:** ${links(install)}`] : []),
      `- **Links:** ${links([...project.links, { label: "Source", href: project.repo }])}`,
    ].join("\n"),
  ).trimEnd();
}

async function openSourceMarkdown() {
  const data = await getOpenSource();
  const at = fetchedAt(data.fetchedAt);
  return md(
    `# ${openSource.title(lights(data).filter((light) => light.merged).length)}`,
    openSource.lead,
    "## Libraries",
    ...openSource.libraries.map((project) => ownProject(project, data)),
    "## Apps",
    ...openSource.apps.map((project) => ownProject(project, data)),
    "## Contributions to other projects",
    "Pull requests I’ve opened (round) and issues I’ve filed (square) on other people’s projects, newest first, with their status on GitHub.",
    contributionTotals(data),
    ...data.contributions.map((repo) => {
      const reports = repo.reports ?? [];
      const rows = [
        ...repo.pullRequests.map((pr) => ({
          date: pr.date,
          line: [
            `- ${link(pr.title, pr.url)} · ${formatDay(pr.date, data.today)} · ${reviewTime(pr, data.today)}`,
            pr.report &&
              ` · Fixes ${link("my report", pr.report.url)} from ${formatDay(pr.report.filed, data.today)}`,
          ]
            .filter(Boolean)
            .join(""),
        })),
        ...reports.map((report) => ({
          date: report.filed,
          line:
            `- Report: ${link(report.title, report.url)} · ${formatDay(report.filed, data.today)} · ` +
            (report.fix
              ? fixStatus(report, data.today, report.fix.url)
              : reportStatusText(report, data.today)),
        })),
      ].toSorted((a, b) => b.date.localeCompare(a.date));
      return md(
        `### ${[link(repo.repo, repo.url), stars(repo.stars)].filter(Boolean).join(" · ")}`,
        projectCounts(repo.pullRequests, reports),
        rows.map((row) => row.line).join("\n"),
      ).trimEnd();
    }),
    ...creditsMarkdown(data),
    "## Activity",
    activitySummary(data),
    `Updated from GitHub at ${at.hour}:${at.minute} on ${at.day} ${at.month} (Bengaluru time).`,
  );
}

function caseSection(title: string, section: CaseSection) {
  return md(
    `## ${title}`,
    ...(section.paragraphs ?? []),
    section.points?.map((point) => `- ${point}`).join("\n"),
    ...(section.figures ?? []).map((figure) =>
      figure.kind === "placeholder" ? undefined : `_${figure.caption}_`,
    ),
  ).trimEnd();
}

async function caseStudyMarkdown(study: CaseStudy) {
  const version = await libraryVersion(study.slug);
  return md(
    `# ${study.title}`,
    study.summary,
    [
      `- **Role:** ${study.role}`,
      `- **When:** ${study.when.label}`,
      `- ${readingLabel(readingMinutes(study))}`,
      ...(version ? [`- **Version:** ${version}`] : []),
      `- **Stack:** ${study.stack.join(", ")}`,
      `- **Links:** ${links(study.links)}`,
    ].join("\n"),
    caseSection("The problem", study.problem),
    caseSection("What I did", study.work),
    caseSection("Outcome", study.outcome),
  );
}

/** The note's facts as the page shows them: dates, reading time, tags, related work. */
function noteFacts(note: Note) {
  const study = note.project ? caseStudies.find((item) => item.slug === note.project) : undefined;
  return [
    note.publishedAt && `- ${formatNoteDate(note.publishedAt)}`,
    note.updatedAt && `- Updated ${formatNoteDate(note.updatedAt)}`,
    `- ${readingLabel(note.readingMinutes)}`,
    note.tags.length > 0 && `- ${note.tags.join(" · ")}`,
    study && `- From the work on ${link(study.title, `/work/${study.slug}`)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

async function notesMarkdown() {
  const notes = await getNotes();
  return md(
    `# ${notesPage.title}`,
    notesPage.lead,
    link(notesPage.feedLabel, feedPath),
    notes.length === 0 && notesPage.empty,
    ...notes.map((note) =>
      md(
        `## ${link(note.title, `/notes/${note.slug}`)}`,
        [note.publishedAt && formatNoteDate(note.publishedAt), readingLabel(note.readingMinutes)]
          .filter(Boolean)
          .join(" · "),
        note.summary,
        note.tags.length > 0 && note.tags.join(" · "),
      ).trimEnd(),
    ),
  );
}

/** Every image the note shows (hero first), with its alt text, for agents that can't see them. */
function noteFigures(note: Note) {
  if (note.figures.length === 0) return false;
  return md(
    "## Figures",
    note.figures
      .map((image) => `- ![${image.alt}](${absoluteMediaUrl(note.slug, image.name, image.sha)})`)
      .join("\n"),
  ).trimEnd();
}

/**
 * A published note: its facts, then its body as written in the notes repo, with its own media
 * paths made absolute, and a list of its figures (ADR 0035).
 */
export function noteDoc(note: Note): AgentDoc {
  return {
    path: `/notes/${note.slug}`,
    title: note.title,
    summary: note.summary,
    canonical: note.canonical,
    markdown: async () =>
      md(
        `# ${note.title}`,
        note.summary,
        noteFacts(note),
        absoluteMarkdown(note.slug, note.markdown, note.media),
        noteFigures(note),
      ),
  };
}

export const agentDocs: AgentDoc[] = [
  { path: "/", title: "Home", summary: site.description, markdown: homeMarkdown },
  {
    path: "/about",
    title: home.about.title,
    summary: home.about.description,
    markdown: aboutMarkdown,
  },
  { path: "/resume", title: "Resume", summary: resumeDescription, markdown: resumeMarkdown },
  {
    path: "/open-source",
    title: "Open source",
    summary: openSource.description,
    markdown: openSourceMarkdown,
  },
  ...caseStudies.map((study) => ({
    path: `/work/${study.slug}`,
    title: study.title,
    summary: study.summary,
    markdown: () => caseStudyMarkdown(study),
  })),
  {
    path: "/notes",
    title: notesPage.title,
    summary: notesPage.description,
    markdown: notesMarkdown,
  },
];

/**
 * Every page with a Markdown version: the fixed pages above, plus each published note (ADR 0033),
 * read from the cached notes list so they refresh with the "notes" tag. Drafts never appear.
 */
export async function allAgentDocs(): Promise<AgentDoc[]> {
  return [...agentDocs, ...(await getNotes()).map(noteDoc)];
}

/** "/" is /index.md; every other page is its path plus ".md". */
export const markdownPath = (doc: AgentDoc) => `${doc.path === "/" ? "/index" : doc.path}.md`;

/** The doc for a Markdown route's segments: ["index"], ["resume"], ["work", "aria"]. */
export const findAgentDoc = async (segments: string[]) => {
  const wanted = (doc: AgentDoc) => markdownPath(doc) === `/${segments.join("/")}.md`;
  // Only a note needs the notes list, so the other pages don't depend on GitHub.
  return agentDocs.find(wanted) ?? (await allAgentDocs()).find(wanted);
};

export const markdownHeaders = (doc: AgentDoc) => ({
  "Content-Type": "text/markdown; charset=utf-8",
  Vary: "Accept",
  // Serialised, so a canonical with non-ASCII characters is still a valid header value.
  Link: `<${doc.canonical ? new URL(doc.canonical).href : `${site.url}${doc.path}`}>; rel="canonical"`,
});

/** llms.txt (llmstxt.org): who this is, then one link per page's Markdown version. */
export async function llmsTxt() {
  const docs = await allAgentDocs();
  return md(
    `# ${site.name}`,
    `> ${site.description}`,
    "## Pages",
    docs.map((doc) => `- ${link(doc.title, markdownPath(doc))}: ${doc.summary}`).join("\n"),
    "## Contact",
    [
      `- ${link("Resume (PDF)", site.resumePdf)}`,
      `- ${link("Email", `mailto:${site.email}`)}`,
      `- ${link("GitHub", site.links.github)}`,
      `- ${link("LinkedIn", site.links.linkedin)}`,
      `- ${link("X", site.links.x)}`,
    ].join("\n"),
    "## MCP",
    `- ${link("MCP server", "/mcp")}: read-only tools and resources with the same content, over Streamable HTTP`,
  );
}

/** Who Karthik is in a few lines, from the home page's facts: the MCP server's get_profile. */
export function profileMarkdown() {
  return md(
    `# ${site.name}`,
    site.description,
    factLines(home.facts),
    "## Links",
    [
      `- ${link("Website", "/")}`,
      `- ${link("Resume", site.resume)}`,
      `- ${link("Resume (PDF)", site.resumePdf)}`,
      `- ${link(site.email, `mailto:${site.email}`)}`,
      `- ${link("GitHub", site.links.github)}`,
      `- ${link("LinkedIn", site.links.linkedin)}`,
      `- ${link("X", site.links.x)}`,
    ].join("\n"),
  );
}

/** Every page's Markdown in one file. */
export async function llmsFullTxt() {
  const docs = await allAgentDocs();
  const pages = await Promise.all(docs.map((doc) => doc.markdown()));
  return md(
    `# ${site.name}`,
    `> ${site.description}`,
    ...pages.map(
      (markdown, i) => `---\n\nSource: ${site.url}${docs[i].path}\n\n${markdown.trimEnd()}`,
    ),
  );
}
