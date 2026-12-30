import { TextLink } from "@/components/ui/text-link";
import { hello, threadRuns } from "@/content/hello";
import { cn } from "@/lib/cn";

const left = (ms: number, seconds: number) => ({ left: `${ms / (seconds * 10)}%` });
const mark = "size-2.5 rounded-full border-[1.5px] border-ink sm:size-3.5";
const { chart } = hello.speed;

function Lane({ runs, seconds, lit }: { runs: number[]; seconds: number; lit?: boolean }) {
  return (
    <div className="relative h-4 sm:h-5">
      {runs.map((ms, i) => (
        <span
          key={i}
          style={left(ms, seconds)}
          className={cn("absolute top-1/2 -translate-1/2", mark, lit && "bg-lit")}
        />
      ))}
    </div>
  );
}

const Cross = () => (
  <svg viewBox="0 0 12 12" aria-hidden className="size-3 stroke-ink stroke-2">
    <path d="M1 1 11 11M11 1 1 11" />
  </svg>
);

/** All the runs behind the ad's claim, one mark each. */
export function ThreadRuns() {
  return (
    <section aria-labelledby="runs">
      <div className="flex flex-wrap items-baseline justify-between gap-x-10 gap-y-3">
        <h2 id="runs" className="text-2xl font-medium tight-heading">
          {chart.title}
        </h2>
        <ul className="flex flex-wrap gap-x-6 gap-y-1 text-sm">
          <li className="flex items-center gap-2">
            <span className={cn(mark, "bg-lit")} /> {chart.kept}
          </li>
          <li className="flex items-center gap-2">
            <span className={mark} /> {chart.rejected}
          </li>
        </ul>
      </div>
      {threadRuns.map(({ title, text, seconds, ticks, queries }) => (
        <div
          key={title}
          className="mt-8 grid gap-x-16 gap-y-6 border-t border-rule pt-6 lg:grid-cols-[19rem_1fr]"
        >
          <div className="max-w-[33rem]">
            <h3 className="text-xl font-medium tight-heading">{title}</h3>
            <p className="mt-2">{text}</p>
          </div>
          <div className="relative pb-7">
            <div aria-hidden className="absolute inset-0 text-xs text-muted tabular-nums">
              {ticks.map((second) => (
                <span
                  key={second}
                  style={left(second * 1000, seconds)}
                  className="absolute inset-y-0 flex items-end border-l border-rule pl-1.5 leading-none whitespace-nowrap"
                >
                  {second} s
                </span>
              ))}
            </div>
            <ul className="relative grid gap-5">
              {queries.map(({ name, medians, kept, rejected, crashed }) => (
                <li key={name}>
                  <p className="flex flex-wrap justify-between gap-x-4 text-sm">
                    <span className="bg-paper pr-2 font-medium">{name}</span>
                    <span className="ml-auto flex items-center gap-1.5 bg-paper pl-2 text-muted tabular-nums">
                      {crashed && (
                        <span className="mr-2 flex items-center gap-1.5 text-ink">
                          <Cross /> {chart.crashed}
                        </span>
                      )}
                      <span className="sr-only">Median: one thread</span>
                      {medians[0].toLocaleString("en-US")}
                      <span aria-hidden>to</span>
                      <span className="sr-only">, 8 threads</span>
                      {medians[1].toLocaleString("en-US")} ms
                    </span>
                  </p>
                  <div aria-hidden className="mt-1">
                    <Lane runs={kept} seconds={seconds} lit />
                    <Lane runs={rejected} seconds={seconds} />
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ))}
      <p className="mt-6 text-sm text-muted lg:pl-92">
        {chart.method} <TextLink href={chart.link.href}>{chart.link.label}</TextLink>
      </p>
    </section>
  );
}
