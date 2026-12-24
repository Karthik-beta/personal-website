import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Clip } from "@/components/site/clip";
import { Figure, FigurePlaceholder } from "@/components/site/figure";
import { JsonLd } from "@/components/site/json-ld";
import { MetaList } from "@/components/site/meta-list";
import { StageDiagrams, StageShot } from "@/components/site/stage";
import { TrackView } from "@/components/site/track-view";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import { caseStudies, getCaseStudy, type CaseSection, type Slug } from "@/content/case-studies";
import { ogSize, renderOgImage } from "@/lib/og";
import { readingLabel, readingMinutes } from "@/lib/reading-time";
import { site } from "@/lib/site";
import { caseStudyStructuredData } from "@/lib/structured-data";

// Each case study has its own static route folder (src/app/work/<slug>/), so an unknown
// /work/… URL matches no route and returns a real 404.

export function caseStudyMetadata(slug: Slug): Metadata {
  const study = getCaseStudy(slug);
  const url = `/work/${study.slug}`;
  // openGraph and twitter replace the layout's objects rather than merging, so repeat the shared fields.
  return {
    title: study.searchTitle,
    description: study.summary,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      locale: "en_GB",
      siteName: site.name,
      url,
      title: `${study.title} | ${site.name}`,
      description: study.summary,
    },
    twitter: {
      card: "summary_large_image",
      creator: site.x,
      title: `${study.title} | ${site.name}`,
      description: study.summary,
    },
  };
}

export const caseStudyOgSize = ogSize;

/** Describes what the preview image shows: the project title and its summary. */
export function caseStudyOgAlt(slug: Slug) {
  const study = getCaseStudy(slug);
  return `${study.title}, a case study by ${site.name}. ${study.summary}`;
}

export function caseStudyOgImage(slug: Slug) {
  const study = getCaseStudy(slug);
  return renderOgImage({ title: study.title, summary: study.summary, footer: "Case study" });
}

/** The heading on the left, the words and pictures on the right. */
const sectionGrid =
  "grid gap-x-14 gap-y-4 border-t border-rule pt-8 md:grid-cols-[minmax(0,3fr)_minmax(0,9fr)]";

function Section({ id, title, section }: { id: string; title: string; section: CaseSection }) {
  return (
    <section aria-labelledby={id} className={sectionGrid}>
      <h2 id={id} className="text-2xl headline">
        {title}
      </h2>
      <div className="grid max-w-[70ch] gap-4">
        {section.paragraphs?.map((text) => (
          <p key={text}>{text}</p>
        ))}
        {section.points && (
          <ul className="grid list-disc gap-3 pl-5 marker:text-muted">
            {section.points.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        )}
        {section.figures && (
          <div className="mt-2 grid gap-8">
            {section.figures.map((figure, index) =>
              figure.kind === "placeholder" ? (
                <FigurePlaceholder key={index} label={figure.label} />
              ) : figure.kind === "video" ? (
                <Clip key={index} {...figure} />
              ) : (
                <Figure
                  key={index}
                  src={figure.src}
                  darkSrc={figure.darkSrc}
                  alt={figure.alt}
                  caption={figure.caption}
                  unoptimized={figure.unoptimized}
                />
              ),
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export function CaseStudyPage({ slug }: { slug: Slug }) {
  const study = getCaseStudy(slug);
  const index = caseStudies.indexOf(study);
  const onward = caseStudies
    .slice(1)
    .map((_, i) => caseStudies[(index + 1 + i) % caseStudies.length]);
  const minutes = readingMinutes(study);

  return (
    <main id="content" data-product={study.slug} className="pb-8">
      <JsonLd data={caseStudyStructuredData(study)} />
      <header className="grid grid-cols-[minmax(0,1fr)] gap-8 bg-tint pt-6 pb-10 lg:gap-12 lg:pt-10 lg:pb-16">
        <Container className="grid items-start gap-x-14 gap-y-7 md:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
          <TextLink
            href="/#work"
            kind="action"
            className="justify-self-start text-sm md:col-span-full"
            icon={<ArrowLeft aria-hidden size={18} strokeWidth={1.75} />}
          >
            All products
          </TextLink>
          <div className="grid gap-4">
            <h1 className="text-product headline">{study.title}</h1>
            <p className="max-w-[48ch] text-lg">{study.summary}</p>
          </div>
          <div className="grid gap-3">
            <MetaList
              items={[
                { label: "Role", value: study.role },
                { label: "When", value: study.when.label },
                { label: "Stack", value: study.stack.join(", ") },
                {
                  label: "Links",
                  value: (
                    <ul className="flex flex-wrap gap-x-5 gap-y-1">
                      {study.links.map((link) => (
                        <li key={link.href}>
                          <TextLink href={link.href}>{link.label}</TextLink>
                        </li>
                      ))}
                    </ul>
                  ),
                },
              ]}
            />
            <p className="text-xs text-muted">{readingLabel(minutes)}</p>
          </div>
        </Container>
        {study.cover && (
          <figure className="grid gap-3">
            {study.cover.diagram ? (
              <StageDiagrams pictures={[study.cover.picture]} />
            ) : (
              <StageShot picture={study.cover.picture} />
            )}
            <figcaption className="px-edge text-xs text-muted">{study.cover.caption}</figcaption>
          </figure>
        )}
      </header>

      <Container className="grid gap-12 pt-12 lg:gap-16 lg:pt-20">
        <Section id="problem" title="The problem" section={study.problem} />
        <Section id="what-i-did" title="What I did" section={study.work} />
        <Section id="outcome" title="Outcome" section={study.outcome} />

        <section aria-labelledby="keep-reading" className={sectionGrid}>
          <h2 id="keep-reading" className="text-2xl headline">
            Keep reading
            <TrackView
              event="case_study_read"
              params={{ case_study: study.slug, reading_minutes: minutes }}
            />
          </h2>
          <div className="grid gap-6">
            <ul className="grid gap-px sm:grid-cols-2">
              {onward.map((other) => (
                <li key={other.slug} data-product={other.slug} className="grid bg-tint">
                  <Link
                    href={`/work/${other.slug}`}
                    data-track="case_study_open"
                    data-track-placement="case_study_onward"
                    className="group grid content-start gap-2 border-l-8 border-field p-5 -outline-offset-4"
                  >
                    <span className="flex flex-wrap items-baseline justify-between gap-x-6">
                      <span className="text-lg headline-sm decoration-1 underline-offset-[0.2em] group-hover:underline">
                        {other.title}
                      </span>
                      <span className="text-xs text-muted tabular-nums">
                        {readingLabel(readingMinutes(other))}
                      </span>
                    </span>
                    <span className="text-sm">{other.summary}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-x-6 gap-y-3 text-sm">
              <TextLink href="/decisions" kind="action">
                Answer four product decisions
              </TextLink>
              <TextLink href="/resume" kind="action">
                Read the resume
              </TextLink>
              <TextLink href="/#contact" kind="action">
                Get in touch
              </TextLink>
            </div>
          </div>
        </section>
      </Container>
    </main>
  );
}
