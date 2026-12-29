import { expect, test } from "bun:test";
import type { OpenSourceData } from "./index";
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
