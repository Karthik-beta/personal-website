import { afterEach, expect, test } from "bun:test";
import snapshot from "@/content/open-source.snapshot.json";
import { fetchOpenSource, type OpenSourceData } from "./fetch";

const realFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = realFetch;
});

const fallback = snapshot as OpenSourceData;

/** Answers GitHub's latest-release address for fiscalclock; every other request fails. */
function onlyFiscalclock(release: object) {
  globalThis.fetch = (async (url: string | URL | Request) =>
    String(url) === "https://api.github.com/repos/Karthik-beta/fiscalclock/releases/latest"
      ? Response.json(release)
      : new Response(null, { status: 503 })) as typeof fetch;
}

test("a library's version and date come from its latest GitHub release", async () => {
  onlyFiscalclock({ tag_name: "v9.8.7", published_at: "2027-01-04T20:00:00Z" });
  const { releases } = await fetchOpenSource({ fallback });
  const fiscalclock = releases.find((release) => release.name === "fiscalclock");
  // 20:00 UTC is already the next day in Bengaluru.
  expect(fiscalclock).toMatchObject({ version: "9.8.7", released: "2027-01-05" });
});

test("a library whose release can't be read keeps the snapshot's version", async () => {
  onlyFiscalclock({ tag_name: "nightly", published_at: "2027-01-04T20:00:00Z" });
  const { releases } = await fetchOpenSource({ fallback });
  expect(releases.map(({ name, version }) => [name, version])).toEqual(
    fallback.releases.map(({ name, version }) => [name, version]),
  );
});

test("an app with no release yet has no version and doesn't make the page look out of date", async () => {
  const started = new Date().toISOString();
  globalThis.fetch = (async (url: string | URL | Request) =>
    String(url).includes("/bellrope/")
      ? new Response(null, { status: 404 })
      : Response.json({
          tag_name: String(url).includes("/Blinkql/") ? "blinkql-v2.2.0" : "v1.0.0",
          published_at: "2026-12-28T14:54:32Z",
        })) as typeof fetch;
  const github = { ...fallback, fetchedAt: "9999-01-01T00:00:00.000Z" };
  const { releases, fetchedAt } = await fetchOpenSource({ fallback: github });
  expect(releases.map(({ name, version }) => [name, version])).toEqual([
    ["workclock", "1.0.0"],
    ["fiscalclock", "1.0.0"],
    ["Blinkql", "2.2.0"],
  ]);
  expect(fetchedAt >= started && fetchedAt < github.fetchedAt).toBe(true);
});

test("a project's icon is shrunk to what the page shows", async () => {
  const { default: sharp } = await import("sharp");
  const big = await sharp({ create: { width: 180, height: 180, channels: 3, background: "red" } })
    .png()
    .toBuffer();
  globalThis.fetch = (async (url: string | URL | Request) => {
    if (String(url).endsWith("/releases/latest"))
      return Response.json({ tag_name: "v1.0.0", published_at: "2026-12-28T14:54:32Z" });
    return String(url).endsWith("icon.png")
      ? new Response(new Uint8Array(big), { headers: { "Content-Type": "image/png" } })
      : new Response(`<link rel="apple-touch-icon" href="/icon.png">`);
  }) as typeof fetch;
  const { releases } = await fetchOpenSource({ fallback });
  const icon = releases.find((release) => release.icon)!.icon!;
  const { width, format } = await sharp(Buffer.from(icon.split(",")[1], "base64")).metadata();
  expect([width, format]).toEqual([64, "webp"]);
});
