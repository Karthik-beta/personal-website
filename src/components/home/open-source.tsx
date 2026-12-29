import Link from "next/link";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import { home } from "@/content/home";
import { cn } from "@/lib/cn";
import { formatDay, getOpenSource } from "@/lib/open-source";
import { homeTeaser, lights } from "@/lib/open-source/words";

/**
 * The way to /open-source: one light per contribution, coming on as the reader scrolls. Every
 * number, name and light comes from the live data, so it grows by itself.
 */
export async function OpenSource() {
  const data = await getOpenSource();
  const all = lights(data);
  const { title, sentence, latest } = homeTeaser(data);
  return (
    <section id="open-source" aria-labelledby="open-source-title" className="pb-20 lg:pb-32">
      <Container className="grid items-center gap-x-24 gap-y-10 md:grid-cols-2">
        <div className="grid justify-items-start gap-5">
          <h2 id="open-source-title" className="text-3xl font-medium tight-heading">
            {title}
          </h2>
          <p className="max-w-[30rem] text-muted">{sentence}</p>
          {latest && (
            <p className="max-w-[30rem]">
              {home.openSource.latest} {latest.title}{" "}
              <span className="text-muted">
                ({latest.project}, {formatDay(latest.date, data.today)})
              </span>
            </p>
          )}
          <TextLink href="/open-source" kind="action" data-track="open_source_open">
            {home.openSource.link}
          </TextLink>
        </div>
        {/* A shortcut for the mouse. Keyboards and screen readers get the link above, and every
            contribution by name on the page itself. */}
        <div aria-hidden className="lights-on flex flex-wrap gap-2 md:gap-3">
          {all.map((light, i) => (
            <Link
              key={light.id}
              href={`/open-source#${light.id}`}
              tabIndex={-1}
              prefetch={false}
              title={`${light.project}: ${light.title}`}
              style={{ "--i": i / all.length } as React.CSSProperties}
              className={cn(
                "size-7 rounded-full transition-[scale] duration-150 hover:scale-115 md:size-9",
                light.merged ? "bg-lit" : "border-2 border-lit",
              )}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}
