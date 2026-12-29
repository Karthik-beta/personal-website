import { FactsRow } from "@/components/site/facts-row";
import { TrackView } from "@/components/site/track-view";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { home } from "@/content/home";
import { site } from "@/lib/site";
import deskPoster from "../../../assets/photo/about/desk-poster.jpg";
import desk from "../../../assets/photo/about/desk.jpg";
import helloPoster from "../../../assets/photo/about/hello-poster.jpg";
import morningPoster from "../../../assets/photo/about/morning-poster.jpg";
import morning from "../../../assets/photo/about/morning.jpg";
import sunrisePoster from "../../../assets/photo/about/sunrise-poster.jpg";
import sunrise from "../../../assets/photo/about/sunrise.jpg";
import { Daylight } from "./daylight";
import { helloImage } from "./hello-image";
import { Picture } from "./picture";

const { hello, story, pictures, company, next, details } = home.about;
const email = `mailto:${site.email}`;
const captionClasses = "mt-2 text-xs text-muted";

export function Hello() {
  return (
    <section
      data-at="dawn"
      data-track-placement="about_hello"
      className="grid md:grid-cols-[5fr_6fr]"
    >
      <Picture
        photo={helloImage.src}
        poster={helloPoster}
        alt={pictures.hello}
        from="50% 45%"
        sizes={helloImage.sizes}
        labels={pictures}
        preload
        className="aspect-[9/10] md:aspect-auto md:h-[calc(100svh-4rem)] md:max-h-[56rem]"
      />
      <div className="grid content-end justify-items-start gap-6 px-5 py-8 sm:px-8 md:py-14 lg:px-16">
        <h1 className="text-display font-medium tight-display lg:text-[clamp(4.5rem,8vw,8rem)] lg:leading-[0.92]">
          {hello.title}
        </h1>
        <p className="max-w-[29rem] text-lg">{hello.lead}</p>
        <ButtonLink href={email}>{hello.action}</ButtonLink>
      </div>
    </section>
  );
}

export function Story() {
  return (
    <section data-at="day" data-track-placement="about_story" className="py-14 lg:py-20">
      <Container className="grid items-center gap-8 md:grid-cols-2 md:gap-16">
        <figure className="md:w-[min(100%,53svh)]">
          <Picture
            photo={morning}
            poster={morningPoster}
            alt={pictures.morning}
            from="72% 13%"
            sizes="(min-width: 768px) 45vw, 100vw"
            labels={pictures}
            className="aspect-[1250/1984]"
          />
          <figcaption className={captionClasses}>
            {pictures.morningCaption}
            <TrackView event="section_view" params={{ placement: "about_story" }} />
          </figcaption>
        </figure>
        <div className="grid gap-5 text-lg lg:text-xl lg:leading-normal">
          {story.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Container>
    </section>
  );
}

export function Company() {
  return (
    <section
      data-at="night"
      data-track-placement="about_company"
      className="grid items-center gap-8 py-14 md:grid-cols-[1fr_2fr] lg:py-32"
    >
      <figure className="md:order-1">
        <Picture
          photo={desk}
          poster={deskPoster}
          alt={pictures.desk}
          from="62% 77%"
          sizes="(min-width: 768px) 67vw, 100vw"
          labels={pictures}
          className="aspect-[2000/1335]"
        />
        <figcaption className={`${captionClasses} px-5 md:px-0`}>{pictures.deskCaption}</figcaption>
      </figure>
      <div className="grid gap-4 px-5 sm:px-8 md:pr-0 lg:pl-[max(4rem,calc(50vw-38rem))]">
        <h2 className="text-2xl font-medium tight-heading">
          {company.title}
          <TrackView event="section_view" params={{ placement: "about_company" }} />
        </h2>
        {company.text.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </section>
  );
}

export function Facts() {
  return (
    <Container className="py-16 lg:py-24">
      <FactsRow items={[...home.facts, ...details]} />
    </Container>
  );
}

export function Next() {
  return (
    <section data-at="sunrise" data-track-placement="about_end" className="py-14 lg:py-32">
      <Container className="grid items-center gap-8 md:grid-cols-[5fr_7fr] md:gap-16">
        <Picture
          photo={sunrise}
          poster={sunrisePoster}
          alt={pictures.sunrise}
          from="18% 23%"
          sizes="(min-width: 768px) 40vw, 100vw"
          labels={pictures}
          className="aspect-[1500/1840]"
        />
        <div className="grid justify-items-start gap-6">
          <h2 className="text-3xl font-medium tight-heading">
            {next.title}
            <TrackView event="section_view" params={{ placement: "about_end" }} />
          </h2>
          <p className="max-w-[33rem]">{next.text}</p>
          <Daylight words={next.daylight} />
          <ButtonLink href={email}>{next.action}</ButtonLink>
        </div>
      </Container>
    </section>
  );
}
