import { cn } from "@/lib/cn";

export function DemoButton({ className, ...props }: React.ComponentProps<"button">) {
  return (
    <button
      data-track="demo_use"
      type="button"
      className={cn(
        "min-h-11 cursor-pointer rounded-control border-[1.5px] border-ink px-4.5 text-sm font-medium hover:bg-band",
        className,
      )}
      {...props}
    />
  );
}

/** What just happened. Two lines are kept free, so the button under it doesn't move. */
export function Outcome({ children }: { children: React.ReactNode }) {
  return (
    <p aria-live="polite" className="my-4 min-h-[3.2em]">
      {children}
    </p>
  );
}

type Tone = "on" | "off" | "quiet" | "failed";

const tones: Record<Tone, string> = {
  on: "border-ink bg-ink",
  off: "border-unlit",
  quiet: "border-unlit bg-unlit",
  failed: "border-ink bg-lit",
};

export function Dot({ tone, delay = 0 }: { tone: Tone; delay?: number }) {
  return (
    <span
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        "aspect-square rounded-full border-[1.5px] transition-colors duration-200",
        tones[tone],
      )}
    />
  );
}
