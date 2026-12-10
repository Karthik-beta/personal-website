import { describe, expect, test } from "bun:test";
import { workLine } from "./work-state";
import { startOfBengaluruDay, workingPeriods } from "./working-hours";

// Karthik's real schedule (src/content/working-hours.ts): Mon–Fri 09:30–18:30, break 13:00–14:00,
// gazetted holidays. 10 December 2026 is a Thursday.
const ist = (local: string) => Date.parse(`${local}:00+05:30`);
const line = (local: string) => {
  const now = ist(local);
  return workLine(workingPeriods(now), now, "Asia/Kolkata");
};

describe("working-hours line", () => {
  test("during the morning", () => {
    expect(line("2026-12-10T10:00")).toBe("At my desk now, until 13:00");
  });
  test("a minute before the end of the day", () => {
    expect(line("2026-12-10T18:29")).toBe("At my desk now, until 18:30");
  });
  test("at the end of the day", () => {
    expect(line("2026-12-10T18:30")).toBe("Back at my desk tomorrow at 09:30");
  });
  test("a minute before the break, and during it", () => {
    expect(line("2026-12-10T12:59")).toBe("At my desk now, until 13:00");
    expect(line("2026-12-10T13:30")).toBe("Back at my desk at 14:00");
    expect(line("2026-12-10T14:00")).toBe("At my desk now, until 18:30");
  });
  test("Friday evening and the weekend", () => {
    expect(line("2026-12-11T19:00")).toBe("Back at my desk Monday at 09:30");
    expect(line("2026-12-12T10:00")).toBe("Back at my desk Monday at 09:30");
    expect(line("2026-12-13T23:59")).toBe("Back at my desk tomorrow at 09:30");
  });
  test("a holiday (Republic Day, Tuesday 26 January 2027)", () => {
    expect(line("2027-01-25T19:00")).toBe("Back at my desk Wednesday at 09:30");
    expect(line("2027-01-26T10:00")).toBe("Back at my desk tomorrow at 09:30");
  });
  test("across midnight", () => {
    expect(line("2026-12-10T23:59")).toBe("Back at my desk tomorrow at 09:30");
    expect(line("2026-12-11T00:01")).toBe("Back at my desk at 09:30");
  });
  test("more than a week away uses the date", () => {
    const now = ist("2026-12-10T19:00");
    const later: [number, number][] = [[ist("2026-12-21T09:30"), ist("2026-12-21T13:00")]];
    expect(workLine(later, now, "Asia/Kolkata")).toBe("Back at my desk on 21 December at 09:30");
  });
  test("past the known periods it says nothing", () => {
    expect(workLine([], ist("2026-12-10T10:00"), "Asia/Kolkata")).toBeNull();
  });
  test("in the visitor's zone, times are theirs and say so", () => {
    const now = ist("2026-12-12T10:00");
    const local = new Intl.DateTimeFormat("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(ist("2026-12-14T09:30"));
    expect(workLine(workingPeriods(now), now, undefined)).toEndWith(`at ${local} your time`);
  });
});

test("its source runs on its own, as the first-paint script runs it", () => {
  const standalone = new Function(`return (${workLine.toString()})`)() as typeof workLine;
  const now = ist("2026-12-10T13:30");
  const periods = workingPeriods(now);
  expect(standalone(periods, now, "Asia/Kolkata")).toBe(workLine(periods, now, "Asia/Kolkata"));
});

describe("periods", () => {
  test("start at the beginning of the Bengaluru day and cover 14 days", () => {
    const now = ist("2026-12-10T10:00");
    expect(startOfBengaluruDay(now)).toBe(ist("2026-12-10T00:00"));
    const periods = workingPeriods(now);
    expect(periods[0]).toEqual([ist("2026-12-10T09:30"), ist("2026-12-10T13:00")]);
    // 10 working days in two weeks, two periods each.
    expect(periods).toHaveLength(20);
  });
});
