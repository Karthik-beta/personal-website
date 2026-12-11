// Shared by the overnight-shift demo's server data and its client island: no imports.

export type OvernightShiftData = {
  /** Shift start and end, "HH:MM". */
  shiftStart: string;
  shiftEnd: string;
  /** Hours the job runs. */
  length: number;
  /** Minutes from the timeline's start (shift start minus 6 h) for each slider step. */
  starts: number[];
  /** Minutes of the job inside the shift, for each start. */
  counted: number[];
  /** Where the slider starts. */
  initial: number;
};

export const step = 15;
/** The timeline starts this long before the shift. */
export const lead = 6 * 60;
