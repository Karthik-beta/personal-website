import { expect, test } from "bun:test";
import { yourPlace } from "./you";

const near = (place: [number, number], [la, lo]: [number, number]) =>
  Math.hypot(place[0] - la, place[1] - lo) < 4;

test("a time zone becomes the nearest light on land, old names included", () => {
  expect(near(yourPlace("America/New_York", -300), [41, -74])).toBe(true);
  expect(near(yourPlace("Asia/Calcutta", 330), [23, 88])).toBe(true);
  expect(near(yourPlace("Australia/Sydney", 660), [-34, 151])).toBe(true);
});

test("a zone with no place still finds land, from its offset", () => {
  for (const offset of [-660, -480, 0, 330, 720]) {
    const [la, lo] = yourPlace("UTC", offset);
    expect(Number.isFinite(la) && Number.isFinite(lo)).toBe(true);
  }
});
