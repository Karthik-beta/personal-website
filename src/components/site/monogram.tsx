import { cn } from "@/lib/cn";
import { monogramGrid, monogramLetter, monogramLight, monogramRadius } from "./monogram-paths";

/**
 * Karthik's mark: a K whose raised arm is a light (ADR 0042), as in the favicon. It keeps its night
 * colours in both themes, so on a night page the square disappears. Decorative.
 */
export function Monogram({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      data-theme="dark"
      viewBox={`0 0 ${monogramGrid} ${monogramGrid}`}
      className={cn("size-7 shrink-0", className)}
    >
      <rect width={monogramGrid} height={monogramGrid} rx={monogramRadius} className="fill-paper" />
      <path d={monogramLetter} className="fill-ink" />
      <circle {...monogramLight} className="fill-lit" />
    </svg>
  );
}
