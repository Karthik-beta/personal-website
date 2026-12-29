import { expect, test } from "bun:test";
import { bengaluruTime } from "./bengaluru-time";

test("matches the calendar's own answer all through the year", () => {
  const zone = { timeZone: "Asia/Kolkata" } as const;
  const time = new Intl.DateTimeFormat("en-GB", { ...zone, timeStyle: "short" });
  const day = new Intl.DateTimeFormat("en-GB", { ...zone, weekday: "long" });
  for (let t = Date.UTC(2027, 0, 1); t < Date.UTC(2028, 0, 1); t += 7.3 * 3_600_000) {
    const date = new Date(t);
    expect(bengaluruTime(date)).toBe(
      `It’s ${time.format(date)} on ${day.format(date)} in Bengaluru`,
    );
  }
});

test("runs on its own, as the script in the page does", () => {
  const alone = new Function(`return (${bengaluruTime.toString()})`)() as typeof bengaluruTime;
  expect(alone(new Date(0))).toBe("It’s 05:30 on Thursday in Bengaluru");
});
