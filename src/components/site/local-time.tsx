"use client";

import { useId, useState, useSyncExternalStore } from "react";
import { workclockLink, workingHoursSummary } from "@/content/working-hours";
import { bengaluruTime } from "@/lib/bengaluru-time";
import { cn } from "@/lib/cn";
import { workLine, type Periods } from "@/lib/work-state";
import { InlineScript } from "./inline-script";

const FALLBACK = "Based in Bengaluru, India";
const visitorTimeFormat = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});
const visitorDayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long" });
const bengaluruUtcOffsetMinutes = 5 * 60 + 30;

function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ");
}

function visitorTime(date: Date) {
  const here = `It’s ${visitorTimeFormat.format(date)} on ${visitorDayFormat.format(date)} where you are`;
  const gap = bengaluruUtcOffsetMinutes + date.getTimezoneOffset();
  if (gap === 0) return `${here} too`;
  return `${here}, ${duration(Math.abs(gap))} ${gap > 0 ? "behind" : "ahead of"} Bengaluru`;
}

type Where = "bengaluru" | "visitor";
const formats: Record<Where, (date: Date) => string> = {
  bengaluru: bengaluruTime,
  visitor: visitorTime,
};

// Same output as bengaluruTime(), for the first paint before React hydrates. Keep the two in sync.
const scriptFormat = `function(d){var z="Asia/Kolkata";return "It\\u2019s "+new Intl.DateTimeFormat("en-GB",{timeZone:z,hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(d)+" on "+new Intl.DateTimeFormat("en-GB",{timeZone:z,weekday:"long"}).format(d)+" in Bengaluru"}`;

function subscribe(onChange: () => void) {
  const timer = window.setInterval(onChange, 30_000);
  return () => window.clearInterval(timer);
}

const zones: Record<Where, string | undefined> = { bengaluru: "Asia/Kolkata", visitor: undefined };

/** "It's 14:20 on Tuesday in Bengaluru", or the visitor's own time once tapped. Shows a static
 *  fallback until the browser knows the time. With `periods` (ADR 0034), a line under it says
 *  whether Karthik is at work now, in the same zone as the clock. */
export function LocalTime({ className, periods }: { className?: string; periods?: Periods }) {
  const id = useId();
  const [where, setWhere] = useState<Where>("bengaluru");
  const [announced, setAnnounced] = useState("");
  const text = useSyncExternalStore(
    subscribe,
    () => formats[where](new Date()),
    () => null,
  );
  const line = useSyncExternalStore(
    subscribe,
    () => (periods ? workLine(periods, Date.now(), zones[where]) : null),
    () => null,
  );

  function toggle() {
    const next = where === "bengaluru" ? "visitor" : "bengaluru";
    setWhere(next);
    const nextLine = periods ? workLine(periods, Date.now(), zones[next]) : null;
    setAnnounced([formats[next](new Date()), nextLine].filter(Boolean).join(". "));
  }

  return (
    <>
      <button
        type="button"
        id={id}
        aria-describedby={`${id}-hint`}
        onClick={toggle}
        data-track="clock_toggle"
        suppressHydrationWarning
        className={cn(
          "inline-block cursor-pointer rounded-band bg-band px-2.5 py-1.5 text-left text-xs text-ink tabular-nums transition-colors duration-120 ease-out hover:text-accent",
          className,
        )}
      >
        {text ?? FALLBACK}
      </button>
      {/* A sibling, not a child: the inline script below replaces the button's text. */}
      <span id={`${id}-hint`} className="sr-only">
        {where === "bengaluru" ? "Press to see your own time" : "Press to see Bengaluru time"}
      </span>
      {/* Only a change the visitor asked for is announced: the 30-second updates are silent. */}
      <span className="sr-only" aria-live="polite">
        {announced}
      </span>
      <InlineScript
        html={`(function(){var n=document.getElementById(${JSON.stringify(id)});if(n)n.textContent=(${scriptFormat})(new Date())})()`}
      />
      {periods && (
        <div className="mt-2 grid gap-0.5 text-xs">
          <p id={`${id}-work`} suppressHydrationWarning>
            {line ?? workingHoursSummary}
          </p>
          <p>
            <a
              href={workclockLink.href}
              target="_blank"
              rel="noopener noreferrer"
              data-track="workclock_open"
              data-track-placement="hero_clock"
              className="text-muted underline decoration-1 underline-offset-[0.2em] hover:text-accent hover:decoration-2"
            >
              {workclockLink.label}
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </p>
          {/* First paint, before React: the same workLine() as above, from its own source. */}
          <InlineScript
            html={`(function(){var n=document.getElementById(${JSON.stringify(`${id}-work`)});if(!n)return;var l=(${workLine.toString()})(${JSON.stringify(periods)},Date.now(),"Asia/Kolkata");if(l)n.textContent=l})()`}
          />
        </div>
      )}
    </>
  );
}
