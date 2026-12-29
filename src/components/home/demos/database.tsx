"use client";

import { useState } from "react";
import { DemoButton, Dot, Outcome } from "./parts";
import { useAutoplay } from "./use-autoplay";

const steps = [
  { text: "Everything is running.", button: "Delete the database" },
  {
    text: "It’s gone. But I had set up copies in a different cloud.",
    button: "Restore the copy",
  },
  {
    text: "It’s back. Restored isn’t the same as correct, so don’t stop here.",
    button: "Check the data",
  },
  { text: "Checked. Now it’s fixed.", button: "Start over" },
];
const tones = ["on", "off", "quiet", "on"] as const;

export function DatabaseDemo() {
  const [step, setStep] = useState(0);
  const ref = useAutoplay([
    [900, 0],
    [3100, 0],
    [5300, 0],
  ]);
  return (
    <div ref={ref}>
      <div aria-hidden className="grid grid-cols-14 gap-2">
        {Array.from({ length: 56 }, (_, i) => (
          // Lost in no order, brought back in one.
          <Dot
            key={i}
            tone={tones[step]}
            delay={step === 1 ? ((i * 37) % 56) * 9 : ((i % 14) + Math.floor(i / 14)) * 28}
          />
        ))}
      </div>
      <Outcome>{steps[step].text}</Outcome>
      <DemoButton onClick={() => setStep((step + 1) % steps.length)}>
        {steps[step].button}
      </DemoButton>
    </div>
  );
}
