import { InlineScript } from "@/components/site/inline-script";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { home } from "@/content/home";
import heroInline from "@/lib/motion/hero-inline.json";
import { site } from "@/lib/site";
import { Globe } from "./globe";

/** First screen: who, what, proof and how to get in touch, beside the Earth filling with light. */
export function Hero() {
  const { hero } = home;
  return (
    <section
      aria-labelledby="hero-title"
      data-track-placement="home_hero"
      className="relative overflow-hidden md:min-h-[calc(100svh-4rem)]"
    >
      <Globe />
      <InlineScript html={heroInline.code} />
      {/* Phones: the Earth sits above the words, so leave it a screen-width of room. */}
      <Container className="pointer-events-none relative flex min-h-[inherit] items-center pt-[calc(80vw+2.25rem)] pb-20 md:pt-8 md:pb-24">
        <div className="pointer-events-auto grid gap-6 md:max-w-[40vw] xl:max-w-[36rem]">
          <h1 id="hero-title" className="text-display font-medium tight-display">
            {hero.headline.map((line) => (
              <span key={line} className="block">
                {line}{" "}
              </span>
            ))}
          </h1>
          <p className="max-w-[29rem] text-muted">{hero.lead}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href={`mailto:${site.email}`}>{hero.action}</ButtonLink>
            <p className="text-sm">{hero.availability}</p>
          </div>
        </div>
      </Container>
    </section>
  );
}
