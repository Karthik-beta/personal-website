import { ProjectEntry } from "@/components/site/project-entry";
import { TrackView } from "@/components/site/track-view";
import { Container } from "@/components/ui/container";
import { caseStudyAt } from "@/content/case-studies";
import { home } from "@/content/home";
import { readingLabel, readingMinutes } from "@/lib/reading-time";
import { Films } from "./films";
import { MarginGrid } from "./margin-grid";

export function Work() {
  const { work } = home;
  return (
    <section id="work" aria-labelledby="work-title" className="pb-16 lg:pb-24">
      <Container className="grid gap-10 md:gap-14">
        <h2 id="work-title" className="text-2xl font-medium tight-heading">
          {work.title}
          <TrackView event="section_view" params={{ placement: "about_work" }} />
        </h2>
        <Films />
        <div className="grid">
          <MarginGrid className="pb-6">
            <p className="max-w-[65ch] text-muted">{work.intro}</p>
          </MarginGrid>
          {work.projects.map(({ years, ...project }) => {
            const study = caseStudyAt(project.href);
            const minutes = study && readingMinutes(study);
            return (
              <MarginGrid
                key={project.title}
                margin={
                  <span className="grid">
                    <span>{years}</span>
                    {minutes && <span>{readingLabel(minutes)}</span>}
                  </span>
                }
                className="border-t border-rule py-6"
              >
                <ProjectEntry
                  {...project}
                  readingMinutes={minutes}
                  placement="home_work"
                  framed={false}
                />
              </MarginGrid>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
