"use client";

import { useId, useState } from "react";
import { lead, step, type OvernightShiftData } from "./overnight-shift-shared";

// The overnight-shift demo (ADR 0035): drag the start of a job and see how much of it falls in
// a night shift. The counts were made with workclock on the server; this island only picks one.
// No motion beyond the browser's own slider, so there is nothing to turn off for reduced motion.

const pad = (n: number) => String(n).padStart(2, "0");
const minutesOf = (time: string) => Number(time.slice(0, 2)) * 60 + Number(time.slice(3));

function duration(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (minutes === 0) return "0 h";
  return [hours && `${hours} h`, rest && `${rest} min`].filter(Boolean).join(" ");
}

export function OvernightShift({ data }: { data: OvernightShiftData }) {
  const id = useId();
  const [index, setIndex] = useState(data.initial);
  const shiftStart = minutesOf(data.shiftStart);
  const shiftLength = (minutesOf(data.shiftEnd) - shiftStart + 1440) % 1440 || 1440;
  const jobLength = data.length * 60;
  const span = lead + shiftLength + jobLength;
  const at = data.starts[index];
  const counted = data.counted[index];

  /** "Mon 22:00" for a point on the timeline (minutes from its start). */
  const clock = (offset: number) => {
    const total = shiftStart - lead + offset;
    const day = Math.floor(total / 1440);
    const minutes = ((total % 1440) + 1440) % 1440;
    return `${["Mon", "Tue", "Wed"][day] ?? "Mon"} ${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
  };
  const percent = (minutes: number) => `${(minutes / span) * 100}%`;
  const overlapStart = Math.max(at, lead);
  const overlapEnd = Math.min(at + jobLength, lead + shiftLength);

  return (
    <div className="grid gap-4 rounded-band border border-rule bg-surface p-4 sm:p-5">
      <div className="grid gap-1">
        <label htmlFor={`${id}-start`} className="text-sm font-semibold">
          A job of {data.length} hours starts at {clock(at)}
        </label>
        <input
          id={`${id}-start`}
          type="range"
          min={0}
          max={data.starts.length - 1}
          step={1}
          value={index}
          onChange={(event) => setIndex(Number(event.target.value))}
          aria-valuetext={clock(at)}
          className="w-full accent-note-accent"
        />
      </div>

      <div aria-hidden className="grid gap-1">
        <div className="relative h-12 overflow-hidden rounded-control border border-rule bg-paper">
          <div
            className="absolute inset-y-0 bg-band"
            style={{ left: percent(lead), width: percent(shiftLength) }}
          />
          <div
            className="absolute inset-y-3 rounded-mark border-2 border-note-accent"
            style={{ left: percent(at), width: percent(jobLength) }}
          />
          {overlapEnd > overlapStart && (
            <div
              className="absolute inset-y-3 bg-note-accent"
              style={{ left: percent(overlapStart), width: percent(overlapEnd - overlapStart) }}
            />
          )}
        </div>
        <div className="relative h-5 text-xs text-muted tabular-nums">
          <span className="absolute left-0">{clock(0).slice(4)}</span>
          <span className="absolute -translate-x-1/2" style={{ left: percent(lead) }}>
            {data.shiftStart}
          </span>
          <span className="absolute -translate-x-1/2" style={{ left: percent(lead + shiftLength) }}>
            {data.shiftEnd}
          </span>
          <span className="absolute right-0">{clock(span).slice(4)}</span>
        </div>
      </div>

      <p className="text-sm" aria-live="polite">
        {clock(at)} to {clock(at + jobLength)}:{" "}
        <strong className="font-semibold">{duration(counted)}</strong> of {data.length} h inside the{" "}
        {data.shiftStart} to {data.shiftEnd} shift.
      </p>
      <p className="text-xs text-muted">
        Shaded: the shift, Monday night. Counted with workclock in {step}-minute steps.
      </p>
    </div>
  );
}
