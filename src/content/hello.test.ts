import { expect, test } from "bun:test";
import { threadRuns } from "./hello";

function median(runs: number[]) {
  const sorted = runs.toSorted((a, b) => a - b);
  return (sorted[4] + sorted[5]) / 2;
}

test("the runs on the speed page match their published medians", () => {
  for (const { kept, rejected, medians } of threadRuns.flatMap(({ queries }) => queries)) {
    expect([kept.length, rejected.length]).toEqual([10, 10]);
    // The published runs are rounded to 1 ms, the medians were taken before rounding.
    expect(Math.abs(median(kept) - medians[0])).toBeLessThan(1);
    expect(Math.abs(median(rejected) - medians[1])).toBeLessThan(1);
  }
});
