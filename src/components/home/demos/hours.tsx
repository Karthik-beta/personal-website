"use client";

import { useState } from "react";
import { DemoButton, Outcome } from "./parts";
import { useAutoplay } from "./use-autoplay";

const answers = ["Friday, 10 pm", "Saturday, 10 am", "Monday, 1 pm"];
const right = 2;

export function HoursDemo() {
  const [picked, setPicked] = useState<number | null>(null);
  const ref = useAutoplay([
    [2600, 1],
    [5400, right],
  ]);
  return (
    <div ref={ref}>
      <p className="mb-4">
        A customer writes on Friday at 6 pm. You promised a reply within 4 working hours, and you
        work 9 to 5, Monday to Friday. When is it due?
      </p>
      <div className="flex flex-wrap gap-2.5">
        {answers.map((answer, i) => (
          <DemoButton
            key={answer}
            aria-pressed={picked === i}
            onClick={() => setPicked(i)}
            className={
              picked !== i
                ? undefined
                : i === right
                  ? "bg-ink text-paper hover:bg-ink"
                  : "border-dashed"
            }
          >
            {answer}
          </DemoButton>
        ))}
      </div>
      <Outcome>
        {picked === null
          ? ""
          : picked === right
            ? "Right. Now add night shifts, holidays and every time zone. I built workclock to get that right."
            : "Not quite. The clock only starts on Monday at 9. This is why I built workclock."}
      </Outcome>
    </div>
  );
}
