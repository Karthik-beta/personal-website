"use client";

import { createContext, use, useRef, useState } from "react";
import { RaceButton, RacePanes, useRace } from "@/components/site/race";
import { TextLink } from "@/components/ui/text-link";
import { decisionsPage, score, type Decision } from "@/content/decisions";
import { race } from "@/content/race";
import { cn } from "@/lib/cn";

// The /decisions page's one piece of state (ADR 0039): what the visitor picked. The answers are in
// the HTML from the start, hidden, so search engines and the no-JavaScript styles can show them.

/** Option index the visitor picked, or null when the answer was shown without a pick. */
type Answers = Record<string, 0 | 1 | null>;

const QuizContext = createContext<{
  answers: Answers;
  answer: (id: string, pick: 0 | 1) => void;
  showAll: () => void;
} | null>(null);

function useQuiz() {
  const quiz = use(QuizContext);
  if (!quiz) throw new Error("Quiz components need a QuizProvider");
  return quiz;
}

const { items } = decisionsPage;

export function QuizProvider({ children }: { children: React.ReactNode }) {
  const [answers, setAnswers] = useState<Answers>({});
  return (
    <QuizContext
      value={{
        answers,
        answer: (id, pick) => setAnswers((current) => ({ ...current, [id]: pick })),
        showAll: () =>
          setAnswers((current) => ({
            ...Object.fromEntries(items.map((item) => [item.id, null])),
            ...current,
          })),
      }}
    >
      {children}
    </QuizContext>
  );
}

export function ShowAll() {
  const { answers, showAll } = useQuiz();
  const allShown = items.every((item) => item.id in answers);
  return (
    <button
      type="button"
      aria-disabled={allShown || undefined}
      onClick={() => {
        showAll();
        document.getElementById("decisions")?.scrollIntoView();
      }}
      data-track="decisions_show_all"
      className="cursor-pointer underline decoration-1 underline-offset-[0.2em] hover:decoration-2"
    >
      {decisionsPage.showAll}
    </button>
  );
}

/** The closing heading: how often the visitor made the same call, once all four are answered. */
export function ScoreLine() {
  const { answers } = useQuiz();
  const picked = items.filter((item) => typeof answers[item.id] === "number");
  const same = picked.filter((item) => answers[item.id] === item.answer).length;
  return (
    <span aria-live="polite">
      {picked.length === items.length ? score(same) : decisionsPage.end.title}
    </span>
  );
}

/** One decision: the question and two options on the left, the product on the right. */
export function DecisionBand({
  decision,
  figure,
}: {
  decision: Decision;
  /** The picture. The race draws its own, because answering starts it. */
  figure?: React.ReactNode;
}) {
  const { id, product, about, question, options, answer: right, did, why, links } = decision;
  const { answers, answer } = useQuiz();
  const { state, run, settle } = useRace("blank");
  const reason = useRef<HTMLDivElement>(null);
  const isRace = decision.figure === "race";
  const answered = id in answers;
  const pick = answers[id];

  // "Show all four answers" shows the result; picking an answer runs the race.
  if (isRace && answered && pick === null && state.phase === "blank") settle();

  function choose(option: 0 | 1) {
    if (answered) return;
    answer(id, option);
    if (isRace) run();
    // Next frame, once it's no longer hidden, so a screen reader hears the answer.
    requestAnimationFrame(() => reason.current?.focus({ preventScroll: true }));
  }

  return (
    <section
      id={id}
      data-product={product}
      data-answered={answered || undefined}
      aria-labelledby={`${id}-question`}
      className="group/decision on-field overflow-hidden bg-field text-on-field"
    >
      <div className="grid gap-x-18 px-edge lg:min-h-150 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="grid content-start gap-4.5 pt-9 pb-7 lg:py-16">
          <p>{about}</p>
          <h2 id={`${id}-question`} className="text-2xl headline">
            {question}
          </h2>
          <div className="mt-1.5 flex flex-wrap gap-3">
            {options.map((label, index) => {
              const option = index as 0 | 1;
              return (
                <button
                  key={label}
                  type="button"
                  aria-disabled={answered || undefined}
                  onClick={() => choose(option)}
                  data-track={answered ? undefined : "decision_answer"}
                  data-track-placement={id}
                  className={cn(
                    "inline-flex min-h-13 items-center rounded-full border-2 px-6 py-3 text-left font-semibold",
                    "transition-[color,background-color,border-color] duration-120 ease-out",
                    !answered &&
                      "cursor-pointer border-on-field hover:bg-on-field hover:text-field-ink",
                    answered &&
                      (option === right
                        ? "cursor-default border-on-field bg-on-field text-field-ink"
                        : "cursor-default border-on-field/50"),
                  )}
                >
                  {label}
                  {pick === option && option !== right && decisionsPage.yourPick}
                </button>
              );
            })}
          </div>
          <div
            ref={reason}
            tabIndex={-1}
            data-reason=""
            className={cn("gap-3 outline-none", answered ? "grid" : "hidden")}
          >
            <h3 className="text-lg headline-sm">
              {pick === right ? `Same here. I ${did}.` : `I ${did}.`}
            </h3>
            <p>{why}</p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              {isRace && (
                <RaceButton
                  running={state.phase === "running"}
                  label={race.actions.again}
                  onClick={run}
                />
              )}
              {links.map((link) => (
                <TextLink key={link.href} href={link.href} kind="action" className="min-h-11">
                  {link.label}
                </TextLink>
              ))}
            </div>
          </div>
        </div>
        {isRace ? (
          <div className="self-center pb-9 lg:py-9">
            <RacePanes state={state} />
          </div>
        ) : (
          figure
        )}
      </div>
    </section>
  );
}
