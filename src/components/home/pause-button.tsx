import { Pause, Play } from "lucide-react";
import { cn } from "@/lib/cn";

/** Small and faint on purpose: it has to be there (WCAG 2.2.2), not to be noticed. */
export function PauseButton({
  running,
  onClick,
  className,
}: {
  running: boolean;
  onClick: () => void;
  className?: string;
}) {
  const label = running ? "Pause the animation" : "Play the animation";
  const Icon = running ? Pause : Play;
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "grid size-7 cursor-pointer place-items-center text-muted opacity-70 hover:opacity-100 focus-visible:opacity-100",
        className,
      )}
    >
      <Icon aria-hidden size={14} strokeWidth={2} fill="currentColor" />
    </button>
  );
}
