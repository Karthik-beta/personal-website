import { expect, test } from "bun:test";
import type { OpenSourceData } from "./index";
import { checkedAgo } from "./checked-ago";
import { homeTeaser, lights } from "./words";

const pr = (n: number, state: "merged" | "open", date: string) => ({
  title: `Change ${n}`,
  url: `https://github.com/x/y/pull/${n}`,
  state,
  date,
  opened: date,
});
const repo = (name: string, stars: number, pullRequests: ReturnType<typeof pr>[]) => ({
  repo: name,
  url: `https://github.com/${name}`,
  stars,
  avatar: null,
  pullRequests,
});
const data = {
  contributions: [
    repo("a/small", 10, [pr(3, "merged", "2026-12-03"), pr(1, "merged", "2026-12-01")]),
    repo("deepset-ai/haystack", 900, [pr(2, "merged", "2026-12-02")]),
    repo("b/waiting", 5000, [pr(4, "open", "2026-12-04")]),
  ],
} as unknown as OpenSourceData;

test("lights run oldest first and carry an anchor built from the repository and number", () => {
  expect(lights(data).map((light) => light.id)).toEqual([
    "pr-a-small-1",
    "pr-deepset-ai-haystack-2",
    "pr-a-small-3",
    "pr-b-waiting-4",
  ]);
});

test("the home teaser counts merged work only, and names projects that said yes", () => {
  const teaser = homeTeaser(data);
  expect(teaser.title).toStartWith("3 ");
  expect(teaser.sentence).toContain("Haystack and small");
  expect(teaser.sentence).not.toContain("b/waiting");
  expect(teaser.sentence).toContain("1 more is waiting");
  expect(teaser.latest?.title).toBe("Change 3");
});

test("the home teaser counts what was opened or merged in the last 7 days", () => {
  const on = (today: string) => homeTeaser({ ...data, today }).pace;
  expect(on("2026-12-04")).toBe("4 opened or merged in the last 7 days.");
  expect(on("2026-12-08")).toBe("3 opened or merged in the last 7 days.");
  expect(on("2026-12-10")).toBe("1 opened or merged in the last 7 days.");
  // A quiet week says nothing rather than "0".
  expect(on("2026-12-11")).toBeNull();
});

test("how long ago GitHub was checked", () => {
  const at = Date.parse("2026-12-29T12:00:00Z");
  const ago = (minutes: number) => checkedAgo(at, at + minutes * 60_000);
  expect(ago(0)).toBe("Checked with GitHub just now.");
  expect(ago(1)).toBe("Checked with GitHub 1 minute ago.");
  expect(ago(59)).toBe("Checked with GitHub 59 minutes ago.");
  expect(ago(60)).toBe("Checked with GitHub 1 hour ago.");
  expect(ago(60 * 50)).toBe("Checked with GitHub 2 days ago.");
  // A visitor's clock can be slow.
  expect(ago(-5)).toBe("Checked with GitHub just now.");
});
