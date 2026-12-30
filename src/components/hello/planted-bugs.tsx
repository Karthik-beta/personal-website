"use client";

import { useState } from "react";
import { TextLink } from "@/components/ui/text-link";
import { hello, plantedBugs, type PlantedBug } from "@/content/hello";
import { cn } from "@/lib/cn";

const { board } = hello.bugs;

const between = (from: number, to: number) =>
  plantedBugs
    .filter(({ run }) => run && run >= from && run < to)
    .toSorted((a, b) => a.run! - b.run!);

const rows = [
  { label: "Under 10 runs", bugs: between(1, 10) },
  { label: "10 to 99", bugs: between(10, 100) },
  { label: "100 to 999", bugs: between(100, 1000) },
  { label: "1,000 or more", bugs: between(1000, Infinity) },
  { label: "Not in 10,000", bugs: plantedBugs.filter(({ run }) => !run) },
];

const result = ({ run }: PlantedBug) =>
  run ? `Caught on run ${run.toLocaleString("en-US")}` : "Never caught";

function Line({ sign, label, code }: { sign: string; label: string; code: string }) {
  return (
    <span className={cn("grid grid-cols-[1.5em_1fr]", sign === "−" && "text-muted")}>
      <span aria-hidden>{sign}</span>
      <span>
        <span className="sr-only">{label}: </span>
        {code}
      </span>
    </span>
  );
}

/** 21 lights, one for each planted bug, by how long it survived. The dark one was never caught. */
export function PlantedBugs() {
  // The stranger: a bug anyone understands, with a change that fits on one line.
  const [bug, setBug] = useState(plantedBugs[13]);

  return (
    <section aria-labelledby="board">
      <h2 id="board" className="text-2xl font-medium tight-heading">
        {board.title}
      </h2>
      <p className="mt-3 max-w-[38rem]">{board.text}</p>
      <div className="mt-8 grid gap-x-16 gap-y-8 lg:grid-cols-[auto_1fr]">
        <ul className="grid content-between gap-y-2">
          {rows.map(({ label, bugs }) => (
            <li
              key={label}
              className="grid items-center border-t border-rule pt-2 sm:grid-cols-[8.5rem_1fr]"
            >
              <span className="text-sm">{label}</span>
              <ul className="-ml-2 flex flex-wrap sm:ml-0">
                {bugs.map((item) => (
                  <li key={item.text}>
                    <button
                      type="button"
                      data-track="demo_use"
                      aria-pressed={bug === item}
                      aria-label={`${item.text} ${result(item)}`}
                      onClick={() => setBug(item)}
                      className="group grid size-11 cursor-pointer place-items-center rounded-full"
                    >
                      <span
                        className={cn(
                          "size-7 rounded-full border-2 outline-offset-3 outline-ink transition-transform duration-200 group-hover:scale-115 group-aria-pressed:outline-2",
                          item.run ? "border-lit bg-lit" : "border-rule-strong",
                        )}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <div className="flex min-h-[25rem] min-w-0 flex-col gap-4 rounded-media bg-surface p-5 sm:p-8">
          <div aria-live="polite" className="grid gap-2">
            <h3 className="text-2xl font-medium tight-heading">{result(bug)}</h3>
            <p className="text-lg">{bug.text}</p>
          </div>
          {bug.pull && (
            <p>
              I made this one for real.{" "}
              <TextLink href={`https://github.com/Karthik-beta/bellrope/pull/${bug.pull}`}>
                See the fix
              </TextLink>
            </p>
          )}
          <div className="mt-auto grid gap-2">
            <p className="text-sm">
              {board.change}
              <span className="block [overflow-wrap:anywhere] text-muted">{bug.file}</span>
            </p>
            <pre className="grid gap-2 rounded-band bg-band px-3 py-3 font-mono text-xs [overflow-wrap:anywhere] whitespace-pre-wrap">
              {bug.removed && <Line sign="−" label="Removed" code={bug.removed} />}
              {bug.added && <Line sign="+" label="Added" code={bug.added} />}
            </pre>
          </div>
        </div>
      </div>
      <p className="mt-6 text-sm text-muted">
        {board.source} <TextLink href={board.link.href}>{board.link.label}</TextLink>
      </p>
    </section>
  );
}
