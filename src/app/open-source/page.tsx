import type { Metadata } from "next";
import { Suspense } from "react";
import { MarginGrid } from "@/components/home/margin-grid";
import { LightBoard } from "@/components/open-source/light-board";
import { Contributions, Credits, OwnProjectEntry } from "@/components/open-source/sections";
import { Timesheet } from "@/components/open-source/timesheet";
import { JsonLd } from "@/components/site/json-ld";
import { NightPage } from "@/components/site/night-page";
import { TrackView } from "@/components/site/track-view";
import { Container } from "@/components/ui/container";
import { openSource } from "@/content/open-source";
import { activitySummary, getOpenSource, lastActivity, timesheetWeeks } from "@/lib/open-source";
import {
  contributionTotals,
  creditTotals,
  fetchedAt,
  lights,
  projectName,
  reviewTime,
  stars,
} from "@/lib/open-source/words";
import { site } from "@/lib/site";
import { openSourceStructuredData } from "@/lib/structured-data";

const { description } = openSource;

export const metadata: Metadata = {
  title: "Open source: TypeScript, Rust, Python",
  description,
  alternates: { canonical: "/open-source" },
  // openGraph and twitter replace the layout's objects rather than merging, so repeat the shared fields.
  openGraph: {
    type: "website",
    locale: "en_GB",
    siteName: site.name,
    url: "/open-source",
    title: `Open source: TypeScript, Rust, Python | ${site.name}`,
    description,
  },
  twitter: {
    card: "summary_large_image",
    creator: site.x,
    title: `Open source: TypeScript, Rust, Python | ${site.name}`,
    description,
  },
};

export default async function OpenSourcePage() {
  const data = await getOpenSource();
  const at = fetchedAt(data.fetchedAt);
  const credits = data.credits ?? { advisories: [], coAuthored: [] };
  const credited = creditTotals(data);
  const all = lights(data);
  const merged = all.filter((light) => light.merged);
  const board = data.contributions
    .filter((repo) => repo.pullRequests.length > 0)
    .map((repo) => {
      const when = new Map(repo.pullRequests.map((pr) => [pr.url, reviewTime(pr, data.today)]));
      return {
        name: projectName(repo.repo),
        stars: stars(repo.stars),
        lights: all.flatMap((light) => {
          const words = when.get(light.url);
          return words ? [{ ...light, when: words }] : [];
        }),
      };
    })
    .toSorted((a, b) => b.lights.length - a.lights.length);

  return (
    <main id="content" className="pt-8 pb-16 lg:pt-12 lg:pb-24">
      <NightPage />
      <JsonLd data={openSourceStructuredData({ description, updated: lastActivity(data) })} />
      <Container className="grid gap-12 md:gap-16">
        <header className="grid gap-4">
          <h1 className="max-w-[15em] text-3xl font-medium tight-heading">
            {openSource.title(merged.length)}
          </h1>
          <p className="max-w-[60ch] text-lg text-muted">{openSource.lead}</p>
        </header>
        <Suspense>
          <LightBoard projects={board} latest={merged.at(-1)?.id ?? ""} />
        </Suspense>

        {[
          { id: "libraries", title: "Libraries", projects: openSource.libraries },
          { id: "apps", title: "Apps", projects: openSource.apps },
        ].map(({ id, title, projects }) => (
          <section key={id} aria-labelledby={id} className="grid gap-6">
            <MarginGrid>
              <h2 id={id} className="text-2xl font-medium tight-heading">
                {title}
              </h2>
            </MarginGrid>
            <div className="grid gap-10">
              {projects.map((project) => (
                <OwnProjectEntry key={project.name} project={project} data={data} />
              ))}
            </div>
          </section>
        ))}

        <section aria-labelledby="contributions" className="grid gap-6 lay-out-late">
          <MarginGrid>
            <div className="grid max-w-[65ch] gap-2">
              <h2 id="contributions" className="text-2xl font-medium tight-heading">
                Contributions to other projects
                <TrackView
                  event="section_view"
                  params={{ placement: "open_source_contributions" }}
                />
              </h2>
              <p className="text-muted">
                Pull requests I&rsquo;ve opened (round) and issues I&rsquo;ve filed (square) on
                other people&rsquo;s projects, newest first, with their status on GitHub.
              </p>
              <p>{contributionTotals(data)}</p>
            </div>
          </MarginGrid>
          <Contributions data={data} />
        </section>

        {credited && (
          <section aria-labelledby="credits" className="grid gap-6 lay-out-late">
            <MarginGrid>
              <div className="grid max-w-[65ch] gap-2">
                <h2 id="credits" className="text-2xl font-medium tight-heading">
                  Credits
                </h2>
                <p className="text-muted">
                  Where other projects name me: security advisories that credit me, and other
                  people&rsquo;s pull requests that list me as a co-author.
                </p>
                <p>{credited}</p>
              </div>
            </MarginGrid>
            <Credits {...credits} today={data.today} />
          </section>
        )}

        <section aria-labelledby="activity" className="grid gap-6 lay-out-late">
          <MarginGrid>
            <h2 id="activity" className="text-2xl font-medium tight-heading">
              Activity
              <TrackView event="section_view" params={{ placement: "open_source_end" }} />
            </h2>
          </MarginGrid>
          <MarginGrid>
            <div className="grid gap-4">
              {/* -ml-1 takes back the grid's 4 px edge spacing, so the labels line up. */}
              <div className="-ml-1">
                <Timesheet weeks={timesheetWeeks(data)} today={data.today} />
              </div>
              <p className="max-w-[65ch]">{activitySummary(data)}</p>
            </div>
          </MarginGrid>
        </section>

        <MarginGrid className="border-t border-rule pt-6">
          <p className="text-xs text-muted">
            Updated from GitHub at{" "}
            <time dateTime={data.fetchedAt}>
              {at.hour}:{at.minute} on {at.day} {at.month}
            </time>{" "}
            (Bengaluru time).
          </p>
        </MarginGrid>
      </Container>
    </main>
  );
}
