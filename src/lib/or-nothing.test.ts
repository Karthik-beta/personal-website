import { expect, test } from "bun:test";
import { Glob } from "bun";
import { orNothing } from "./or-nothing";

test("a part whose code can't be downloaded loads as an empty one", async () => {
  const part = await orNothing<{ default: unknown }>(
    Promise.reject(new Error("Failed to load chunk")),
  );
  expect(typeof part.default).toBe("function");
  const real = { default: () => null };
  expect(await orNothing(Promise.resolve(real))).toBe(real);
});

test("no part loaded later can take the page down with it", async () => {
  for await (const file of new Glob("**/*.tsx").scan(
    new URL("..", import.meta.url).pathname.slice(1),
  )) {
    const code = await Bun.file(
      new URL(`../${file.replaceAll("\\", "/")}`, import.meta.url),
    ).text();
    for (const [call] of code.matchAll(/\b(?:lazy|dynamic)\(\(\) =>[\s\S]*?import\(/g)) {
      expect(`${file}: ${call}`).toContain("orNothing(");
    }
  }
});

test("InlineScript is a client component, so a page opened by a link gets inert text", async () => {
  const code = await Bun.file(
    new URL("../components/site/inline-script.tsx", import.meta.url),
  ).text();
  expect(code).toStartWith('"use client";');
});
