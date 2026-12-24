import { Race } from "@/components/site/race";
import { Stage, StageDiagrams, StageShot } from "@/components/site/stage";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import { ariaFlow } from "@/content/case-studies";
import { home, type Choice, type Product } from "@/content/home";
import { pictures } from "@/content/pictures";
import { Film } from "./film";

function ProductStage({ slug }: { slug: Product["slug"] }) {
  switch (slug) {
    case "aria":
      return (
        <Stage>
          <div className="pt-5 pl-5 sm:pt-10 sm:pl-10 lg:pt-14 lg:pl-14">
            <Film
              id={ariaFlow.id}
              light={ariaFlow.light}
              dark={ariaFlow.dark}
              label={ariaFlow.label}
              play={home.products.playFilm}
            />
          </div>
        </Stage>
      );
    case "blinkql":
      return (
        <Stage bleed="left">
          <div className="py-7 pr-5 pl-edge sm:pr-10 lg:py-14 lg:pr-14">
            <Race />
          </div>
        </Stage>
      );
    case "workclock":
      return <StageDiagrams pictures={[pictures.overnightShift, pictures.weekStrip]} />;
    case "job-matcher":
      return <StageShot picture={pictures.jobMatcherMatches} bleed="left" />;
    default:
      return null;
  }
}

function ChoiceEntry({ title, text, quotation }: Choice) {
  return (
    <li className="grid content-start gap-2">
      <h4 className="text-lg headline-sm">{title}</h4>
      {text && <p>{text}</p>}
      {quotation && (
        <figure className="grid gap-2">
          <blockquote>“{quotation.text}”</blockquote>
          <figcaption className="text-xs text-muted">
            {quotation.name}, {quotation.role}.{" "}
            <TextLink href={quotation.href}>Read it on LinkedIn</TextLink>
          </figcaption>
        </figure>
      )}
    </li>
  );
}

/** Four products, each on its own colour: what it is, what it looks like, and three choices. */
export function Products() {
  const { products } = home;
  return (
    <section id="work" aria-labelledby="work-title">
      <h2 id="work-title" className="sr-only">
        {products.title}
      </h2>
      {products.items.map((product) => (
        <article
          key={product.slug}
          id={product.slug}
          data-product={product.slug}
          aria-labelledby={`${product.slug}-title`}
          className="grid grid-cols-[minmax(0,1fr)] gap-7 bg-tint py-13 lg:gap-11 lg:py-22"
        >
          <Container className="grid items-end gap-x-14 gap-y-3 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
            <h3 id={`${product.slug}-title`} className="text-product headline">
              {product.name}
            </h3>
            <p className="max-w-[48ch] text-lg">{product.summary}</p>
          </Container>
          <ProductStage slug={product.slug} />
          <Container className="grid gap-6">
            <ul className="grid gap-x-11 gap-y-8 md:grid-cols-3">
              {product.choices.map((choice) => (
                <ChoiceEntry key={choice.title} {...choice} />
              ))}
            </ul>
            <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
              {product.links.map((link) => {
                const event = link.href.startsWith("/work/")
                  ? "case_study_open"
                  : link.href.startsWith("/notes/")
                    ? "note_open"
                    : undefined;
                return (
                  <li key={link.href}>
                    <TextLink
                      href={link.href}
                      kind="action"
                      className="min-h-11"
                      data-track={event}
                      data-track-placement={event && "home_work"}
                    >
                      {link.label}
                    </TextLink>
                  </li>
                );
              })}
            </ul>
          </Container>
        </article>
      ))}
    </section>
  );
}
