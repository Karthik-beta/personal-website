import { expect, test } from "bun:test";

// Next keeps the pages a visitor came from in the document, so a rule that searches it for a page's
// attributes finds theirs too. It also makes the browser recheck everything on every change.
test("a page's colours come from the root, never from a search of the document", async () => {
  const css = await Bun.file(new URL("globals.css", import.meta.url)).text();
  expect(css).toContain(":root[data-night]");
  expect(css.match(/:has\((?!\.note-chart).*/g)).toBeNull();
});

test("About's colours all change on one clock", async () => {
  const css = await Bun.file(new URL("globals.css", import.meta.url)).text();
  const hours = [...css.matchAll(/:root\[data-hour="\w+"\][^{]*\{([^}]*)\}/g)];
  const set = new Set(hours.flatMap(([, body]) => body.match(/--[\w-]+(?=:)/g) ?? []));
  const [, timing] = css.match(/:root\[data-hour\][^{]*\{\s*(transition-property:[^}]*)\}/) ?? [];
  expect(set.size).toBeGreaterThan(5);
  for (const token of set) {
    expect(timing).toMatch(new RegExp(`${token}[,;]`));
    // Unregistered, it would jump at the start instead of fading.
    expect(css).toContain(`@property ${token} {`);
  }
  expect(timing).not.toContain("delay");
});
