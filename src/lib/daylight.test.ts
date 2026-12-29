import { describe, expect, test } from "bun:test";
import { home } from "@/content/home";
import { daylightMessage } from "./daylight";

// 29 December 2026. Offsets are minutes ahead of UTC.
const utc = (time: string) => Date.parse(`2026-12-29T${time}:00Z`);
const message = (now: number, offset: number) =>
  daylightMessage(home.about.next.daylight, now, offset);
const london = 0;
const newYork = -5 * 60;
const losAngeles = -8 * 60;
const india = 5 * 60 + 30;

describe("closing message", () => {
  test("daytime for both", () => {
    expect(message(utc("09:05"), london)).toEqual({
      time: "It’s 9:05 am where you are and 2:35 pm here.",
      ask: "Daytime for both of us, so say hello.",
    });
  });
  test("day for the visitor, night in Bengaluru", () => {
    expect(message(utc("15:05"), newYork)).toEqual({
      time: "It’s 10:05 am where you are and 8:35 pm here.",
      ask: "The daylight is yours right now. Send me something to wake up to.",
    });
  });
  test("night for the visitor, day in Bengaluru", () => {
    expect(message(utc("04:05"), newYork)).toEqual({
      time: "It’s 11:05 pm where you are and 9:35 am here.",
      ask: "The daylight is mine right now. Leave me a note before you switch off.",
    });
  });
  test("night for both", () => {
    expect(message(utc("13:30"), losAngeles)).toEqual({
      time: "It’s 5:30 am where you are and 7:00 pm here.",
      ask: "Night for both of us, but it’s always daytime for someone. Write to me anyway.",
    });
  });
  test("a visitor in the same time zone gets one time, not two", () => {
    expect(message(utc("11:55"), india)).toEqual({
      time: "It’s 5:25 pm for both of us.",
      ask: "Daytime for both of us, so say hello.",
    });
  });
  test("day starts at 6 am and ends at 6 pm", () => {
    const ask = (time: string) => message(utc(time), india).ask.split(" ")[0];
    expect([ask("00:29"), ask("00:30"), ask("12:29"), ask("12:30")]).toEqual([
      "Night",
      "Daytime",
      "Daytime",
      "Night",
    ]);
  });
  test("midnight and noon read as 12", () => {
    expect(message(utc("00:00"), london).time).toContain("12:00 am where you are");
    expect(message(utc("12:00"), london).time).toContain("12:00 pm where you are");
  });
});
