import { afterEach, expect, test } from "bun:test";
import { startTagManager } from "./tag-manager";
import { track } from "./track";

const names = ["window", "document", "setTimeout"];
const globals = globalThis as Record<string, unknown>;
const saved = names.map((name) => globals[name]);
afterEach(() => names.forEach((name, i) => (globals[name] = saved[i])));

/** Runs startTagManager on a stand-in page at this address. */
function open(search: string) {
  let loaded = () => {};
  let later = () => {};
  let delay = 0;
  const added: { src?: string }[] = [];
  const page: Record<string, unknown> = {
    location: { search },
    addEventListener: (_: string, listener: () => void) => (loaded = listener),
  };
  Object.assign(globals, {
    window: page,
    document: {
      readyState: "interactive",
      createElement: () => ({}),
      head: { appendChild: (node: object) => added.push(node) },
    },
    setTimeout: (f: () => void, ms: number) => ((later = f), (delay = ms), 1),
  });
  startTagManager("GTM-TEST");
  return { page, added, loaded: () => loaded(), later: () => later(), delay: () => delay };
}

test("tags load only after the page has settled, and earlier clicks are kept", () => {
  const { page, added, loaded, later, delay } = open("");
  track("email_click", { placement: "hero" });
  expect(added).toEqual([]);

  loaded();
  expect(added).toEqual([]);
  expect(delay()).toBeGreaterThan(0);

  later();
  expect(added[0].src).toBe("https://www.googletagmanager.com/gtm.js?id=GTM-TEST");
  // The start event comes first, so Google Analytics is set up before the click is sent.
  const queue = page.dataLayer as { event: string }[];
  expect(queue.map((item) => item.event)).toEqual(["gtm.js", "email_click"]);
});

test("people from an X ad are counted as soon as the page has loaded", () => {
  const { added, loaded, delay } = open("?utm_source=x&twclid=abc");
  expect(added).toEqual([]);
  loaded();
  expect(delay()).toBe(0);
});
