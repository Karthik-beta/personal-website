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
