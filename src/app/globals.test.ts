import { expect, test } from "bun:test";

// Next keeps the pages a visitor came from in the document, hidden with an inline display: none.
test("a page left behind never sets the colours of the page on screen", async () => {
  const css = await Bun.file(new URL("globals.css", import.meta.url)).text();
  const rules = css.match(/:has\(main.*/g) ?? [];
  expect(rules.length).toBeGreaterThan(0);
  expect(rules.filter((rule) => !rule.includes(':not([style*="display: none"])'))).toEqual([]);
});
