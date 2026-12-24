import Link from "next/link";
import { ThemedImage } from "@/components/site/themed-image";
import { buttonClasses } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import { home } from "@/content/home";
import { pictures } from "@/content/pictures";
import { site } from "@/lib/site";

const tileClasses =
  "group on-field relative h-60 overflow-hidden bg-field px-5 py-3.5 font-semibold text-on-field underline-offset-[0.2em] hover:underline sm:h-72 lg:h-100 lg:px-6 lg:py-4.5";

/** One product on the wall: its name, and its picture running off the tile. */
function Tile({ slug, name, children }: { slug: string; name: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={`#${slug}`} data-product={slug} className={`block ${tileClasses}`}>
        {name}
        {children}
      </Link>
    </li>
  );
}

function TileShot({ picture }: { picture: (typeof pictures)["aria" | "blinkql" | "jobMatcher"] }) {
  return (
    <span
      aria-hidden
      className="absolute top-12 left-5 block w-120 transition-transform duration-200 ease-enter group-hover:motion-safe:-translate-y-2 lg:top-16 lg:left-6 lg:w-170"
    >
      <ThemedImage
        picture={{ ...picture, alt: "" }}
        sizes="(min-width: 1024px) 680px, 480px"
        className="h-auto w-full rounded-tl-control"
      />
    </span>
  );
}

/** Who Karthik is in two sentences, how to get in touch, and all four products at once. */
export function Hero() {
  const { hero, products } = home;
  const [aria, blinkql, workclock, jobMatcher] = products.items;
  return (
    <section aria-labelledby="hero-headline">
      <Container className="grid items-end gap-x-14 gap-y-5 pt-6 pb-8 sm:pt-10 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:pb-11">
        <h1 id="hero-headline" className="max-w-[21ch] text-display headline">
          {hero.headline}
        </h1>
        <div className="grid gap-4">
          <p>{hero.intro}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <a href={`mailto:${site.email}`} className={buttonClasses("primary")}>
              {hero.actions.email}
            </a>
            <TextLink href={site.resume} kind="action" className="min-h-11">
              {hero.actions.resume}
            </TextLink>
            <TextLink href={site.links.github} kind="action" className="min-h-11">
              {hero.actions.github}
            </TextLink>
            <TextLink href={site.links.linkedin} kind="action" className="min-h-11">
              {hero.actions.linkedin}
            </TextLink>
          </div>
        </div>
      </Container>
      <ul className="grid grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr]">
        <Tile slug={aria.slug} name={aria.name}>
          <TileShot picture={pictures.aria} />
        </Tile>
        <Tile slug={blinkql.slug} name={blinkql.name}>
          <TileShot picture={pictures.blinkql} />
        </Tile>
        <Tile slug={workclock.slug} name={workclock.name}>
          <span className="mt-2 -mr-5 grid gap-1 text-xs font-normal sm:mt-6 lg:-mr-6">
            <span className="rounded-l-control bg-on-field px-3.5 py-1.5 text-xl headline text-field lg:px-4.5 lg:py-3.5 lg:text-3xl">
              {products.shift[0].hours}
            </span>
            <span>{products.shift[0].label}</span>
            <span className="mt-1 rounded-l-control border-2 border-r-0 border-dashed border-on-field px-3.5 py-1 text-xl headline lg:mt-4 lg:px-4.5 lg:py-3.5 lg:text-3xl">
              {products.shift[1].hours}
            </span>
            <span>{products.shift[1].label}</span>
          </span>
        </Tile>
        <Tile slug={jobMatcher.slug} name={jobMatcher.name}>
          <TileShot picture={pictures.jobMatcher} />
        </Tile>
      </ul>
    </section>
  );
}
