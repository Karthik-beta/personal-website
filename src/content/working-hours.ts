import type { ScheduleOptions } from "workclock";

// Karthik's working hours (approved 2026-12-10), as a workclock schedule in Bengaluru time
// (ADR 0034). Change them here only. Holidays are the central government's gazetted dates for
// Republic Day, Independence Day, Gandhi Jayanti and Diwali; add the next year's before it starts.
export const workingHours = {
  timeZone: "Asia/Kolkata",
  rules: [
    { type: "workday", start: "09:30", end: "18:30", days: ["mon", "tue", "wed", "thu", "fri"] },
    { type: "break", start: "13:00", end: "14:00", days: ["mon", "tue", "wed", "thu", "fri"] },
    {
      type: "holidays",
      dates: [
        // 2027 (Independence Day and Gandhi Jayanti fall on a weekend that year).
        "2027-01-26",
        "2027-08-15",
        "2027-10-02",
        "2027-10-29",
      ],
    },
  ],
} as const satisfies ScheduleOptions;

/** Shown before the browser knows the time, and without JavaScript. */
export const workingHoursSummary = "Usually at my desk Monday to Friday, 09:30 to 18:30";

export const workclockLink = {
  label: "Computed with workclock",
  href: "https://workclock.karthik.nz/",
} as const;
