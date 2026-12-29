"use client";

import Link, { useLinkStatus } from "next/link";
import { createPortal } from "react-dom";

/** A link to a note. If the note isn't here yet when it is pressed, its page opens at once with
 *  what the list already knows (`opening`), and the text follows. */
export function NoteLink({
  title,
  opening,
  ...link
}: Omit<React.ComponentProps<typeof Link>, "children" | "title"> & {
  title: string;
  opening: React.ReactNode;
}) {
  return (
    <Link prefetch data-track="note_open" {...link}>
      {title}
      <Opening title={title}>{opening}</Opening>
    </Link>
  );
}

function Opening({ title, children }: { title: string; children: React.ReactNode }) {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return createPortal(
    <>
      <p role="status" className="sr-only">
        Opening {title}
      </p>
      {/* Under the header, so the menu still works. A note that arrives within 100 ms never shows it. */}
      <div
        aria-hidden
        inert
        data-note-opening
        className="fixed inset-0 z-30 animate-[opening_120ms_100ms_both] overflow-hidden bg-paper pt-[calc(4rem+1px)]"
      >
        {children}
      </div>
    </>,
    document.body,
  );
}
