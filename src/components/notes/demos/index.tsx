import { isNoteDemo } from "@/lib/notes/demos";
import { OvernightShift } from "./lazy";
import { overnightShiftData } from "./overnight-shift-data";

// The demos a note may embed (ADR 0035), by name. Each island's JavaScript is sent only with a
// note that renders it. An unknown name gets a plain line instead, never a broken page.
export function NoteDemo({ name, options }: { name: string; options: Record<string, string> }) {
  if (isNoteDemo(name)) {
    switch (name) {
      case "overnight-shift":
        return <OvernightShift data={overnightShiftData(options)} />;
    }
  }
  return (
    <p className="rounded-band border border-dashed border-rule-strong p-4 text-sm text-muted">
      This demo isn’t available.
    </p>
  );
}
