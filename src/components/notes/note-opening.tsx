import { ArrowLeft } from "lucide-react";
import { MarginGrid } from "@/components/home/margin-grid";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import type { Note } from "@/lib/notes";
import { skeleton } from "@/lib/skeleton";
import { NoteHero } from "./note-body";
import { NoteHeader } from "./note-header";

const waiting = { backgroundImage: `url("${skeleton}")`, backgroundSize: "100% 100%" };

/** A note's page before its text arrives: everything the list already knows, each part where the
 *  finished page has it, and quiet bars for the text. */
export function NoteOpening({ note }: { note: Note }) {
  return (
    <div className="pt-8 lg:pt-12" data-accent={note.accent}>
      <Container className="grid gap-10 md:gap-12">
        <MarginGrid>
          <TextLink
            href="/notes"
            kind="action"
            icon={<ArrowLeft aria-hidden size={18} strokeWidth={1.75} />}
          >
            All notes
          </TextLink>
        </MarginGrid>
        {note.layout === "visual" && <NoteHero note={note} waiting={waiting} />}
        <NoteHeader note={note} as="p" />
        {note.layout === "standard" && <NoteHero note={note} waiting={waiting} />}
        <MarginGrid className="border-t border-note-rule pt-8">
          <div className="grid max-w-[65ch] gap-4">
            {["w-full", "w-11/12", "w-full", "w-2/3"].map((width, i) => (
              <div key={i} className={`h-4 ${width}`} style={waiting} />
            ))}
          </div>
        </MarginGrid>
      </Container>
    </div>
  );
}
