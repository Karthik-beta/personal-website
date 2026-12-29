import { Download } from "lucide-react";
import type { Metadata } from "next";
import { ResumeSheet } from "@/components/resume/resume-sheet";
import { AskAi } from "@/components/site/ask-ai";
import { JsonLd } from "@/components/site/json-ld";
import { TextLink } from "@/components/ui/text-link";
import { TrackView } from "@/components/site/track-view";
import { ButtonLink, buttonClasses } from "@/components/ui/button";
import { askAi } from "@/content/ask-ai";
import { resume, resumeDescription as description, resumeTitle } from "@/content/resume";
import { site } from "@/lib/site";
import { resumeStructuredData } from "@/lib/structured-data";

export const metadata: Metadata = {
  title: resumeTitle,
  description,
  alternates: { canonical: "/resume" },
  // openGraph and twitter replace the layout's objects rather than merging, so repeat the shared fields.
  openGraph: {
    type: "profile",
    locale: "en_GB",
    siteName: site.name,
    url: "/resume",
    title: `${resumeTitle} | ${site.name}`,
    description,
  },
  twitter: {
    card: "summary_large_image",
    creator: site.x,
    title: `${resumeTitle} | ${site.name}`,
    description,
  },
};

const updated = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
}).format(new Date(resume.updated));

export default function ResumePage() {
  return (
    <main
      id="content"
      data-track-placement="resume"
      className="pt-8 pb-16 lg:pt-12 lg:pb-24 print:p-0"
    >
      <JsonLd data={resumeStructuredData({ description, updated: resume.updated })} />
      {/* The site's container (aligned with the header), holding the --notes column width. */}
      <div className="mx-auto w-full max-w-[84rem] px-5 [--notes:20rem] sm:px-8 lg:px-16 print:max-w-none print:px-0">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 lg:mr-(--notes) print:hidden">
          <p className="text-xs text-muted">
            Updated <time dateTime={resume.updated}>{updated}</time>
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            {[
              { label: "LinkedIn", href: site.links.linkedin },
              { label: "GitHub", href: site.links.github },
              { label: "X", href: site.links.x },
            ].map((link) => (
              <TextLink key={link.label} href={link.href} className="text-sm">
                {link.label}
              </TextLink>
            ))}
            <a
              href={site.resumePdf}
              download={site.resumePdfName}
              data-track="resume_download"
              className={buttonClasses("quiet")}
            >
              <Download aria-hidden size={18} strokeWidth={1.75} />
              Download PDF
            </a>
            <ButtonLink href={`mailto:${site.email}`}>Email me</ButtonLink>
          </div>
        </div>
        <div className="mb-6 text-sm lg:mr-(--notes) print:hidden">
          <AskAi copy={askAi.resume} />
        </div>
        <ResumeSheet resume={resume} />
        <TrackView event="section_view" params={{ placement: "resume_end" }} />
      </div>
    </main>
  );
}
