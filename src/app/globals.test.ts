import { expect, test } from "bun:test";

// Next keeps the pages a visitor came from in the document, hidden with an inline display: none.
test("a page left behind never sets the colours of the page on screen", async () => {
  const css = await Bun.file(new URL("globals.css", import.meta.url)).text();
  const rules = css.match(/:has\(main.*/g) ?? [];
  expect(rules.length).toBeGreaterThan(0);
  expect(rules.filter((rule) => !rule.includes(':not([style*="display: none"])'))).toEqual([]);
});

test("About's colours all change on one clock", async () => {
  const css = await Bun.file(new URL("globals.css", import.meta.url)).text();
  const hours = [...css.matchAll(/main\[data-hour="\w+"\][^{]*\{([^}]*)\}/g)];
  const set = new Set(hours.flatMap(([, body]) => body.match(/--[\w-]+(?=:)/g) ?? []));
  const [, timing] = css.match(/main\[data-hour\][^{]*\{\s*(transition-property:[^}]*)\}/) ?? [];
  expect(set.size).toBeGreaterThan(5);
  for (const token of set) {
    expect(timing).toMatch(new RegExp(`${token}[,;]`));
    // Unregistered, it would jump at the start instead of fading.
    expect(css).toContain(`@property ${token} {`);
  }
  expect(timing).not.toContain("delay");
});
