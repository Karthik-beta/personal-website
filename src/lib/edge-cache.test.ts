import { afterEach, expect, test } from "bun:test";
import { asks, filesIn, fillEdgeCache } from "./edge-cache";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const parts = (path: string): (string | undefined)[] =>
  asks(path).map((h) => h["Next-Router-Segment-Prefetch"]);

test("asks for the same parts of a page as the browser does", () => {
  expect(parts("/")).toEqual([undefined, "/_tree", "/__PAGE__"]);
  expect(parts("/work/aria")).toEqual([undefined, "/_tree", "/work/aria/__PAGE__"]);
  expect(parts("/notes")).toEqual([undefined, "/_tree", "/notes/__PAGE__"]);
  expect(parts("/notes/a-note")).toEqual([undefined, "/_tree", "/notes/$d$slug/__PAGE__"]);
  // A file, not a page: no link fetches parts of it.
  expect(parts("/notes/feed.xml")).toEqual([undefined]);
});

test("finds each file of a page once", () => {
  const html = `<script src="/_next/static/chunks/a-1.js"></script>
    <link href="/_next/static/chunks/b~2.css"><script>"/_next/static/chunks/a-1.js"</script>`;
  expect(filesIn(html)).toEqual(["/_next/static/chunks/a-1.js", "/_next/static/chunks/b~2.css"]);
});

test("fetches pages and files, and reports how many and which ones failed", async () => {
  const seen: string[] = [];
  globalThis.fetch = (async (url: string) => {
    const { pathname } = new URL(url);
    seen.push(pathname);
    if (pathname === "/broken") throw new Error("network");
    return new Response('<script src="/_next/static/a.js"></script>', {
      status: pathname === "/gone" ? 404 : 200,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }) as unknown as typeof fetch;

  const result = await fillEdgeCache(["/", "/gone", "/broken"]);
  expect(seen.filter((path) => path === "/_next/static/a.js")).toHaveLength(1);
  expect(result.asked).toBe(10);
  expect(new Set(result.failed)).toEqual(new Set(["/gone", "/broken"]));
});
