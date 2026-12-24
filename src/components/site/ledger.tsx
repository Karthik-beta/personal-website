/**
 * Rows of "when, what, more about it" between hairlines: experience and notes on the home page,
 * notes on /notes. Three columns on wide screens, stacked on phones.
 */
export function Ledger({ children }: { children: React.ReactNode }) {
  return <ul className="grid border-b border-rule">{children}</ul>;
}

export function LedgerRow({
  label,
  title,
  children,
}: {
  label: React.ReactNode;
  title: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <li className="grid gap-x-8 gap-y-1.5 border-t border-rule py-5 md:grid-cols-[11rem_minmax(0,4fr)_minmax(0,6fr)]">
      <div className="text-xs text-muted tabular-nums md:pt-1">{label}</div>
      {title}
      <div className="grid content-start gap-2">{children}</div>
    </li>
  );
}
