import { NoteRow } from "@/components/notes/note-list";
import { Ledger, LedgerRow } from "@/components/site/ledger";
import { Container } from "@/components/ui/container";
import { TextLink } from "@/components/ui/text-link";
import { home } from "@/content/home";
import { getNotes } from "@/lib/notes";
import { getOpenSource } from "@/lib/open-source";
import { homeTeaser } from "@/lib/open-source/words";

/** The latest three notes, and one sentence on open source built from the live data. */
export async function NotesAndCode() {
  const [notes, data] = await Promise.all([getNotes(), getOpenSource()]);
  return (
    <section aria-labelledby="notes-title" id="open-source" className="pt-16 lg:pt-26">
      <Container className="grid gap-6">
        <h2 id="notes-title" className="text-2xl headline">
          {home.notes.title}
        </h2>
        <Ledger>
          {notes.slice(0, 3).map((note) => (
            <NoteRow key={note.slug} note={note} placement="home" headingLevel={3} />
          ))}
          <LedgerRow
            label={null}
            title={<h3 className="text-lg headline-sm">{home.openSource.title}</h3>}
          >
            <p>{homeTeaser(data)}</p>
            <p>
              <TextLink href="/open-source">{home.openSource.link}</TextLink>
            </p>
          </LedgerRow>
        </Ledger>
      </Container>
    </section>
  );
}
