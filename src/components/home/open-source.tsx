import { TrackView } from "@/components/site/track-view";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import { home } from "@/content/home";
import { formatDay, getOpenSource } from "@/lib/open-source";
import { homeTeaser, lights, reviewTime } from "@/lib/open-source/words";
import { CheckedAgo, LiveLights } from "./live-lights";

/**
 * The way to /open-source: one light per contribution, coming on as the reader scrolls, with the
 * recent ones taking turns. Every number, name and light comes from the live data, so it grows by
 * itself.
 */
export async function OpenSource() {
  const data = await getOpenSource();
  const { title, sentence, pace, latest } = homeTeaser(data);
  const when = new Map(
    data.contributions.flatMap((repo) =>
      repo.pullRequests.map((pr) => [pr.url, reviewTime(pr, data.today)]),
    ),
  );
  const all = lights(data).map(({ url, date, ...light }) => ({
    ...light,
    day: formatDay(date, data.today),
    when: when.get(url) ?? "",
  }));
  return (
    <section
      id="open-source"
      aria-labelledby="open-source-title"
      data-track-placement="home_open_source"
      className="pb-20 lg:pb-32"
    >
      <Container className="grid items-center gap-x-24 gap-y-10 md:grid-cols-2">
        <div className="grid justify-items-start gap-5">
          <h2 id="open-source-title" className="text-3xl font-medium tight-heading">
            {title}
            <TrackView event="section_view" params={{ placement: "home_open_source" }} />
          </h2>
          <p className="max-w-[30rem] text-muted">{sentence}</p>
          <div className="grid max-w-[30rem] gap-1">
            {pace && <p>{pace}</p>}
            <p className="text-sm text-muted">
              <CheckedAgo at={data.fetchedAt} fallback={home.openSource.live} />
            </p>
          </div>
          <TextLink href="/open-source" kind="action" data-track="open_source_open">
            {home.openSource.link}
          </TextLink>
        </div>
        <LiveLights
          lights={all}
          latest={Math.max(
            0,
            all.findIndex((light) => light.id === latest?.id),
          )}
        />
      </Container>
    </section>
  );
}
