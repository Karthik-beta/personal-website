import { Schedule } from "workclock";
import { lead, step, type OvernightShiftData } from "./overnight-shift-shared";

// The numbers behind the overnight-shift demo (ADR 0035), counted with workclock on the server.
// The page gets one number per start time, so no WebAssembly reaches the browser.

const hhmm = /^([01]\d|2[0-3]):([0-5]\d)$/;
const minutesOf = (time: string) => {
  const [, h, m] = hhmm.exec(time)!;
  return Number(h) * 60 + Number(m);
};

/** Reads the demo's options, falling back to a 22:00 to 06:00 shift and an 8-hour job. */
export function overnightShiftOptions(options: Record<string, string>) {
  const shiftStart = hhmm.test(options.start ?? "") ? options.start : "22:00";
  const shiftEnd = hhmm.test(options.end ?? "") ? options.end : "06:00";
  const length = Number(options.length);
  return {
    shiftStart,
    shiftEnd,
    length: Number.isInteger(length) && length >= 1 && length <= 12 ? length : 8,
  };
}

export function overnightShiftData(options: Record<string, string>): OvernightShiftData {
  const { shiftStart, shiftEnd, length } = overnightShiftOptions(options);
  const startMin = minutesOf(shiftStart);
  const shiftLength = (minutesOf(shiftEnd) - startMin + 24 * 60) % (24 * 60) || 24 * 60;
  // A Monday, in UTC: the shift runs Monday to Friday, so Monday night's shift is a full one.
  const monday = Date.UTC(2026, 11, 14);
  const timelineStart = monday + (startMin - lead) * 60_000;
  const schedule = new Schedule({
    timeZone: "UTC",
    rules: [
      {
        type: "workday",
        start: shiftStart,
        end: shiftEnd,
        days: ["mon", "tue", "wed", "thu", "fri"],
      },
    ],
  });
  try {
    const starts: number[] = [];
    const counted: number[] = [];
    // From six hours before the shift to the end of the shift.
    for (let at = 0; at <= lead + shiftLength; at += step) {
      const from = timelineStart + at * 60_000;
      const to = from + length * 3_600_000;
      starts.push(at);
      counted.push(Math.round(schedule.between(new Date(from), new Date(to)) / 60_000));
    }
    return { shiftStart, shiftEnd, length, starts, counted, initial: lead / step };
  } finally {
    schedule.free();
  }
}
