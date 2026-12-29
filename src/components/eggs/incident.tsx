"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
import { eggs } from "@/content/eggs";
import { breakPage, type Report } from "@/lib/eggs/break-page";
import type { EggProps } from "./eggs";
import { EggDialog } from "./egg-dialog";

const words = eggs.break;
const seconds = (ms: number) => `${(ms / 1000).toFixed(1)} seconds`;

/** "Don't press this": the page falls apart, finds the fault and mends itself. */
export default function Incident({ onClose }: EggProps) {
  const [log, setLog] = useState<{ at: number; text: string }[]>([]);
  const [report, setReport] = useState<Report>();
  const done = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const stop = breakPage((text, at) => setLog((lines) => [...lines, { at, text }]), setReport);
    return () => {
      stop();
      setLog([]);
    };
  }, []);
  useEffect(() => {
    if (report) done.current?.focus();
  }, [report]);

  return (
    <EggDialog
      onClose={onClose}
      aria-labelledby="egg-break"
      className="top-auto right-5 bottom-5 left-auto m-0 w-[min(27rem,calc(100vw-2.5rem))] backdrop:bg-transparent"
    >
      <h2 id="egg-break" className="text-xl font-medium tight-title">
        {report ? words.report.title : words.title}
      </h2>
      {report ? (
        <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-sm">
          {[
            [words.report.down, seconds(report.down)],
            [words.report.cause, words.report.causeText],
            [words.report.pieces, `${report.pieces} of ${report.pieces}`],
            [words.report.server, report.server],
            [words.report.lost, words.report.lostText],
          ].map(([name, value]) => (
            <div key={name} className="contents">
              <dt className="text-muted">{name}</dt>
              <dd className="font-medium tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <ol role="log" className="mt-4 grid min-h-[13.5rem] content-start gap-1 text-sm">
          {log.map((line) => (
            <li key={line.text} className="grid grid-cols-[3rem_1fr]">
              <span className="text-muted tabular-nums">{(line.at / 1000).toFixed(1)}s</span>
              {line.text}
            </li>
          ))}
        </ol>
      )}
      <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        {report ? (
          <>
            <Button ref={done} onClick={onClose}>
              {words.report.close}
            </Button>
            <TextLink href="/#proof-title" kind="action" className="text-sm" onClick={onClose}>
              {words.report.more}
            </TextLink>
          </>
        ) : (
          <Button variant="quiet" onClick={onClose}>
            {words.stop}
          </Button>
        )}
      </div>
    </EggDialog>
  );
}
