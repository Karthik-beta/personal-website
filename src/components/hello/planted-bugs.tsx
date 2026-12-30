"use client";

import { useState } from "react";
import { plantedBugs } from "@/content/hello";
import { cn } from "@/lib/cn";

/** 21 lights, one for each planted bug: press one to read it. The dark one is the bug the tests miss. */
export function PlantedBugs() {
  const [chosen, setChosen] = useState<number>();
  const bug = chosen === undefined ? undefined : plantedBugs[chosen];

  return (
    <div>
      <ul className="grid max-w-[27rem] grid-cols-7 justify-items-center">
        {plantedBugs.map(({ text, missed }, i) => (
          <li key={text}>
            <button
              type="button"
              data-track="demo_use"
              aria-pressed={chosen === i}
              aria-label={`Bug ${i + 1}, ${missed ? "missed" : "caught"}`}
              onClick={() => setChosen(i)}
              className="group grid size-11 cursor-pointer place-items-center rounded-full"
            >
              <span
                className={cn(
                  "size-7 rounded-full border-2 transition-transform duration-200 group-hover:scale-115 group-aria-pressed:scale-140",
                  missed ? "border-rule-strong" : "border-lit bg-lit",
                )}
              />
            </button>
          </li>
        ))}
      </ul>
      <p aria-live="polite" className="mt-3 min-h-[6.4em] max-w-[27rem]">
        {bug ? (
          <>
            <strong className="font-semibold">{bug.missed ? "Missed." : "Caught."}</strong>{" "}
            {bug.text}
          </>
        ) : (
          "Each light is a bug my tests catch. Tap one to read it. Then tap the dark one."
        )}
      </p>
    </div>
  );
}
