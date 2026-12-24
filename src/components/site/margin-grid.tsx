import { cn } from "@/lib/cn";

/**
 * Two columns: an 11rem margin for a date or a label, and the content.
 * On phones the margin label sits above its content.
 */
export function MarginGrid({
  margin,
  className,
  children,
}: {
  margin?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("grid gap-x-8 gap-y-2 md:grid-cols-[11rem_minmax(0,1fr)]", className)}>
      <div className="text-xs text-muted tabular-nums md:pt-1">{margin}</div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
