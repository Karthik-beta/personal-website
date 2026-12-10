/** Shown on every page rendered in draft mode, so a preview is never mistaken for the live site. */
export function DraftBar({ branch }: { branch?: string }) {
  return (
    <div role="status" className="border-b border-rule bg-band">
      <div className="mx-auto flex w-full max-w-[64rem] flex-wrap items-baseline justify-between gap-x-6 gap-y-1 px-4 py-2 text-sm sm:px-6 lg:px-8">
        <p>
          <strong className="font-semibold">Draft preview</strong>
          <span className="text-muted">
            {branch ? ` of the ${branch} branch. ` : " of main, drafts included. "}
            Search engines and other visitors don&rsquo;t see this.
          </span>
        </p>
        {/* A plain link, so Next never prefetches it: following it turns preview off. */}
        <a
          href="/api/notes/preview/exit"
          className="font-semibold text-accent underline decoration-1 underline-offset-[0.2em] hover:text-accent-hover hover:decoration-2"
        >
          Exit preview
        </a>
      </div>
    </div>
  );
}
