import type { Metadata } from "next";
import { DecisionBand, QuizProvider, ScoreLine, ShowAll } from "@/components/decisions/quiz";
import { JsonLd } from "@/components/site/json-ld";
import { ThemedImage, type Picture } from "@/components/site/themed-image";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import { decisionsPage, type DecisionFigure } from "@/content/decisions";
import { pictures } from "@/content/pictures";
import { site } from "@/lib/site";
import { decisionsStructuredData } from "@/lib/structured-data";

const { title: headline, description } = decisionsPage;

export const metadata: Metadata = {
  title: "Product decisions",
  description,
  alternates: { canonical: "/decisions" },
  // openGraph and twitter replace the layout's objects rather than merging, so repeat the shared fields.
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: site.name,
    url: "/decisions",
    title: headline,
    description,
  },
  twitter: { card: "summary_large_image", creator: site.x, title: headline, description },
};

/** A screenshot running off the band's lower edge and the screen's right side. */
function Shot({ picture }: { picture: Picture }) {
  return (
    <div className="relative -mr-edge h-64 overflow-hidden sm:h-80 lg:mt-16 lg:h-auto">
      <ThemedImage
        picture={picture}
        sizes="(min-width: 1024px) 900px, 620px"
        className="h-auto w-155 max-w-none rounded-tl-control lg:absolute lg:inset-0 lg:w-full lg:min-w-225"
      />
    </div>
  );
}

/** The one line that changes when code moves to workclock. The new line waits for the answer. */
function ImportLines() {
  const { old, new: replacement } = decisionsPage.importLines;
  return (
    <div className="mb-9 grid gap-3.5 self-center rounded-control bg-on-field p-5 font-mono text-sm font-medium wrap-anywhere text-field-ink sm:text-lg lg:my-9 lg:p-10">
      <p className="group-data-answered/decision:line-through group-data-answered/decision:opacity-70">
        {old}
      </p>
      <p data-reason-line="" className="invisible group-data-answered/decision:visible">
        {replacement}
      </p>
    </div>
  );
}

const figures: Record<Exclude<DecisionFigure, "race">, React.ReactNode> = {
  blinkql: <Shot picture={pictures.blinkql} />,
  import: <ImportLines />,
  "job-matcher": <Shot picture={pictures.jobMatcher} />,
};

export default function DecisionsPage() {
  const { items, lead, end } = decisionsPage;
  return (
    <main id="content" className="pb-8">
      <JsonLd data={decisionsStructuredData()} />
      <noscript>
        {/* Without JavaScript the buttons can't answer, so the answers are simply there. */}
        <style>{`[data-reason]{display:grid!important}[data-reason-line]{visibility:visible!important}`}</style>
      </noscript>
      <QuizProvider>
        <Container className="grid gap-5 pt-6 pb-8 sm:pt-10 lg:pb-11">
          <h1 className="max-w-[22ch] text-display headline">{headline}</h1>
          <p className="max-w-[62ch]">
            {lead} <ShowAll />
          </p>
        </Container>
        <div id="decisions">
          {items.map((decision) => (
            <DecisionBand
              key={decision.id}
              decision={decision}
              figure={decision.figure === "race" ? undefined : figures[decision.figure]}
            />
          ))}
        </div>
        <Container className="grid gap-4.5 pt-14 lg:pt-24">
          <h2 className="max-w-[26ch] text-3xl headline">
            <ScoreLine />
          </h2>
          <p>{end.lead}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <ButtonLink href="/#work">{end.products}</ButtonLink>
            <TextLink href={`mailto:${site.email}`} kind="action" className="min-h-11">
              {end.email}
            </TextLink>
            <TextLink href={site.resume} kind="action" className="min-h-11">
              {end.resume}
            </TextLink>
          </div>
        </Container>
      </QuizProvider>
    </main>
  );
}
