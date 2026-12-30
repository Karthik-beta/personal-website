import { TextLink } from "@/components/ui/text-link";
import { footnotes } from "@/content/hello";

/** Three lines of the resume, each with the note that backs it. */
export function Footnotes() {
  return (
    <ol className="grid max-w-[33rem] gap-5">
      {footnotes.map(({ claim, note, link }, i) => (
        <li key={claim} className="grid grid-cols-[auto_1fr] gap-x-3">
          <span
            aria-hidden
            className="grid size-7 place-items-center rounded-full bg-lit text-sm font-semibold text-on-lit"
          >
            {i + 1}
          </span>
          <div>
            <p className="font-medium">{claim}</p>
            <p className="text-sm text-muted">
              {note} <TextLink href={link.href}>{link.label}</TextLink>
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
