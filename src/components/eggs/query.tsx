"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { eggs } from "@/content/eggs";
import { runSql, type Result, type Tables } from "@/lib/eggs/sql";
import type { EggProps } from "./eggs";
import { EggDialog } from "./egg-dialog";

const words = eggs.query;

/** Typing SELECT anywhere opens this: the site's projects and contributions, as tables. */
export default function Query({ onClose, typed }: EggProps) {
  const [tables, setTables] = useState<Tables>();
  const [answer, setAnswer] = useState<Result | string>();
  const box = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const input = box.current;
    if (input) {
      input.value = typed.current.length > 6 ? typed.current : "SELECT ";
      input.focus();
      input.setSelectionRange(input.value.length, input.value.length);
    }
    const stop = new AbortController();
    fetch("/query.json", { signal: stop.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject()))
      .then(setTables)
      .catch(() => stop.signal.aborted || setAnswer(words.failed));
    return () => stop.abort();
  }, [typed]);

  function run(sql: string) {
    if (!tables) return;
    try {
      setAnswer(runSql(sql, tables));
    } catch (error) {
      setAnswer((error as Error).message);
    }
  }

  return (
    <EggDialog
      onClose={onClose}
      aria-labelledby="egg-query"
      className="m-auto w-[min(60rem,calc(100vw-2.5rem))] backdrop:bg-paper/70"
    >
      <h2 id="egg-query" className="text-2xl font-medium tight-heading">
        {words.title}
      </h2>
      <p className="mt-2 text-sm text-muted">{words.intro}</p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          run(box.current!.value);
        }}
        className="mt-5 grid gap-3"
      >
        <textarea
          ref={box}
          aria-label={words.label}
          rows={3}
          spellCheck={false}
          autoCapitalize="off"
          onKeyDown={(event) => {
            if (event.key !== "Enter" || event.shiftKey) return;
            event.preventDefault();
            event.currentTarget.form!.requestSubmit();
          }}
          className="w-full resize-y rounded-control border border-rule-strong bg-paper px-4 py-3 text-sm"
        />
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={!tables}>
            {words.run}
          </Button>
          <Button variant="quiet" onClick={onClose}>
            {words.close}
          </Button>
        </div>
      </form>
      <ul className="mt-5 grid gap-1 text-sm">
        {words.examples.map((example) => (
          <li key={example}>
            <button
              type="button"
              disabled={!tables}
              onClick={() => {
                box.current!.value = example;
                run(example);
              }}
              className="min-h-6 cursor-pointer text-left text-accent underline decoration-1 underline-offset-[0.2em] hover:decoration-2"
            >
              {example}
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-5 border-t border-rule pt-5">
        <p role="status" className="text-sm text-muted">
          {typeof answer === "string" ? answer : answer && words.rows(answer.rows.length)}
        </p>
        {typeof answer === "object" && answer.rows.length > 0 && (
          <div tabIndex={0} role="group" aria-label={words.title} className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr>
                  {answer.columns.map((name, i) => (
                    <th key={i} scope="col" className="border-b border-rule-strong py-2 pr-6">
                      {name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {answer.rows.map((row, i) => (
                  <tr key={i} className="align-top">
                    {answer.columns.map((name, j) => (
                      <td key={j} className="border-b border-rule py-2 pr-6">
                        {name === "url" ? (
                          <TextLink href={String(row[name])}>
                            {String(row[name]).replace("https://", "")}
                          </TextLink>
                        ) : (
                          words.empty(row[name])
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="mt-5 text-sm">
        <TextLink href="https://blinkql.karthik.nz">{words.more}</TextLink>
      </p>
    </EggDialog>
  );
}
