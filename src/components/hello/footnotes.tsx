import { TextLink } from "@/components/ui/text-link";
import { footnotes, hello } from "@/content/hello";
import { entryNotes, resume } from "@/content/resume";

const entries = resume.sections.flatMap((section) =>
  section.kind === "entries" ? section.entries : [],
);

const cuts = footnotes.map(({ bullets: ids, facts }) => {
  const entry = entries.find(({ bullets }) => ids.every((id) => bullets.some((b) => b.id === id)));
  if (!entry) throw new Error(`The resume has no entry with ${ids.join(", ")}`);
  return {
    name: entry.head.left,
    role: entry.sub?.left,
    when: (entry.sub ?? entry.head).right,
    lines: entry.bullets.filter(({ id }) => ids.includes(id)),
    notes: entryNotes(entry).filter(({ fact }) => facts.includes(fact)),
  };
});

const Mark = ({ children }: { children: number }) => (
  <span className="inline-grid size-7 shrink-0 place-items-center rounded-full bg-lit text-sm font-semibold text-on-lit">
    <span className="sr-only">Note </span>
    {children}
  </span>
);

/** A cut from the resume, on its paper, with the notes that back each line beside it. */
export function Footnotes() {
  return (
    <section aria-labelledby="sheet">
      <h2 id="sheet" className="text-2xl font-medium tight-heading">
        {hello.footnotes.sheet}
      </h2>
      <ol role="list" className="mt-6 grid gap-8 lg:gap-0">
        {cuts.map(({ name, role, when, lines, notes }, i) => (
          <li key={name} className="group grid gap-4 lg:grid-cols-[1fr_22rem] lg:gap-0">
            {/* -mb-px: fractional heights would let the page show between two pieces of the paper. */}
            <div
              data-theme="light"
              className="rounded-band bg-surface p-5 text-ink sm:p-8 lg:-mb-px lg:rounded-none lg:px-12 lg:group-first:rounded-t-band lg:group-first:pt-12 lg:group-last:rounded-b-band lg:group-last:pb-12"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-6">
                <h3 className="font-semibold">
                  {name}
                  {role && <span className="font-normal">, {role}</span>}
                </h3>
                <p className="text-sm text-muted">{when}</p>
              </div>
              {lines.map(({ id, text }) => (
                <p key={id} className="mt-3 text-lg">
                  {text}
                </p>
              ))}
            </div>
            <div className="relative flex gap-3 max-lg:px-5 sm:max-lg:px-8 lg:py-8 lg:pl-10 lg:group-first:pt-12 lg:group-last:pb-12">
              <span
                aria-hidden
                className="absolute top-12 left-0 hidden h-px w-10 bg-rule-strong lg:block lg:group-first:top-16"
              />
              <Mark>{i + 1}</Mark>
              <div className="grid content-start gap-4">
                {notes.map(({ fact, text, links }) => (
                  <div key={fact}>
                    <p>{text}</p>
                    <ul className="mt-1 flex flex-wrap gap-x-4 gap-y-1">
                      {links.map(({ label, href }) => (
                        <li key={href}>
                          <TextLink href={href}>{label}</TextLink>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
