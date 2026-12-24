import { Ledger, LedgerRow } from "@/components/site/ledger";
import { Container } from "@/components/ui/container";
import { home } from "@/content/home";

/** Newest first, in one line each: the resume has the detail. */
export function Experience() {
  const { experience } = home;
  return (
    <section aria-labelledby="experience-title" id="experience" className="pt-16 lg:pt-26">
      <Container className="grid gap-6">
        <h2 id="experience-title" className="text-2xl headline">
          {experience.title}
        </h2>
        <Ledger>
          {experience.jobs.map(({ from, to, title, text }) => (
            <LedgerRow
              key={title}
              label={
                <>
                  <time dateTime={from[0]}>{from[1]}</time> –{" "}
                  <time dateTime={to[0]} className="whitespace-nowrap">
                    {to[1]}
                  </time>
                </>
              }
              title={<h3 className="text-lg headline-sm">{title}</h3>}
            >
              <p>{text}</p>
            </LedgerRow>
          ))}
        </Ledger>
      </Container>
    </section>
  );
}
