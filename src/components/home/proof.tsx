import { TrackView } from "@/components/site/track-view";
import { Container } from "@/components/ui/container";
import { home } from "@/content/home";
import { DatabaseDemo } from "./demos/database";
import { HoursDemo } from "./demos/hours";
import { PagerDemo } from "./demos/pager";
import { RaceDemo } from "./demos/race";

const demos = [
  { id: "pager", ...home.proof.pager, Demo: PagerDemo },
  { id: "database", ...home.proof.database, Demo: DatabaseDemo },
  { id: "hours", ...home.proof.hours, Demo: HoursDemo },
  { id: "race", ...home.proof.race, Demo: RaceDemo },
];

/** Four things that go wrong in real software, each shown by a small demo. */
export function Proof() {
  return (
    <section aria-labelledby="proof-title" className="py-12 lg:py-20">
      <Container className="grid gap-14 lg:gap-20">
        <h2 id="proof-title" className="max-w-[16em] text-3xl font-medium tight-heading">
          {home.proof.title.map((line) => (
            <span key={line} className="block">
              {line}{" "}
            </span>
          ))}
          <TrackView event="section_view" params={{ placement: "home_demos" }} />
        </h2>
        <div className="grid gap-x-16 gap-y-16 md:grid-cols-2 lg:gap-x-32 lg:gap-y-24">
          {demos.map(({ id, title, text, Demo }) => (
            <article key={id} data-track-placement={`demo_${id}`}>
              <h3 className="text-xl font-medium tight-title lg:text-[2rem] lg:leading-tight">
                {title}
              </h3>
              <p className="mt-2 mb-7 max-w-[27rem] text-muted">{text}</p>
              <div className="max-w-[29rem]">
                <Demo />
              </div>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
