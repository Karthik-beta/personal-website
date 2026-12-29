"use client";

import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { DemoButton, Outcome } from "./parts";
import { useAutoplay } from "./use-autoplay";

const people = ["First person", "Second person", "You"];

type Call = "calling" | "missed" | "answered" | undefined;
type State = { calls: Call[]; text: string; button: string; then: Name; wait?: [Name, number] };
type Name = "ready" | "first" | "second" | "you" | "answered" | "nobody";

const states: Record<Name, State> = {
  ready: {
    calls: [],
    text: "Bellrope is an on-call pager. It messages people one after another until someone answers.",
    button: "Break something",
    then: "first",
  },
  first: {
    calls: ["calling"],
    text: "The website is down.",
    button: "Skip ahead",
    then: "you",
    wait: ["second", 1500],
  },
  second: {
    calls: ["missed", "calling"],
    text: "No answer. Trying the next person.",
    button: "Skip ahead",
    then: "you",
    wait: ["you", 1500],
  },
  you: {
    calls: ["missed", "missed", "calling"],
    text: "Your turn. Someone has to fix this.",
    button: "I’ve got it",
    then: "answered",
    wait: ["nobody", 9000],
  },
  answered: {
    calls: ["missed", "missed", "answered"],
    text: "You answered, so nobody else gets a message.",
    button: "Break it again",
    then: "first",
  },
  nobody: {
    calls: ["missed", "missed", "missed"],
    text: "Nobody answered. Bellrope says so clearly instead of staying quiet.",
    button: "Break it again",
    then: "first",
  },
};
const words = { calling: "Messaging now", missed: "No answer", answered: "Answered" };

export function PagerDemo() {
  const [name, setName] = useState<Name>("ready");
  const ref = useAutoplay([
    [800, 0],
    [5300, 0],
  ]);
  const { calls, text, button, then, wait } = states[name];

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setName(wait[0]), wait[1]);
    return () => clearTimeout(timer);
  }, [wait]);

  return (
    <div ref={ref}>
      <ul className="grid gap-4 py-2">
        {people.map((person, i) => {
          const call = calls[i];
          return (
            <li key={person} className="flex items-center gap-4">
              <span
                aria-hidden
                className={cn(
                  "size-6.5 rounded-full border-[1.5px]",
                  call === "calling"
                    ? "calling border-lit bg-lit"
                    : call === "answered"
                      ? "border-ink bg-ink"
                      : "border-unlit",
                )}
              />
              {person}
              <span className="ml-auto text-muted">{call && words[call]}</span>
            </li>
          );
        })}
      </ul>
      <Outcome>{text}</Outcome>
      <DemoButton onClick={() => setName(then)}>{button}</DemoButton>
    </div>
  );
}
