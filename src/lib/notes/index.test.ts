import { afterEach, beforeEach, expect, mock, spyOn, test } from "bun:test";
import { createHmac } from "node:crypto";

// Next's cache functions only run inside Next, so they are recorded here instead.
const cleared: string[] = [];
const later: (() => Promise<void>)[] = [];
mock.module("next/cache", () => ({
  cacheLife: () => {},
  cacheTag: () => {},
  revalidateTag: (tag: string) => cleared.push(tag),
}));
mock.module("next/server", () => ({ after: (job: () => Promise<void>) => later.push(job) }));

const { getNotes } = await import("./index");
const { POST } = await import("@/app/api/notes/revalidate/route");

const sha = "a".repeat(40);
const note = `---
title: "A note"
slug: a-note
status: published
publishedAt: 2026-12-01
summary: "What it says."
tags: []
---
Words.
`;

const realFetch = globalThis.fetch;
const env = { ...process.env };
let github: { path: string; cache?: string }[] = [];
let down = false;
let quiet: { mockRestore: () => void }[] = [];

beforeEach(() => {
  github = [];
  down = false;
  cleared.length = later.length = 0;
  process.env.GITHUB_TOKEN = "test";
  process.env.NOTES_WEBHOOK_SECRET = "secret";
  delete process.env.NOTES_LOCAL_DIR;
  delete process.env.NOTES_REPO;
  quiet = [spyOn(console, "error"), spyOn(console, "warn")].map((spy) =>
    spy.mockImplementation(() => {}),
  );
  globalThis.fetch = (async (url: string, init?: RequestInit) => {
    const { host, pathname } = new URL(url);
    if (host !== "api.github.com") throw new Error(`unexpected request to ${host}`);
    github.push({ path: pathname, cache: init?.cache });
    if (down) return new Response("rate limited", { status: 403 });
    return pathname.includes("/git/trees/")
      ? Response.json({
          tree: [{ path: "notes/2026-12-01-a-note.md", type: "blob", size: 9, sha }],
        })
      : new Response(note);
  }) as unknown as typeof fetch;
});
afterEach(() => {
  globalThis.fetch = realFetch;
  process.env = { ...env };
  quiet.forEach((spy) => spy.mockRestore());
});

const push = (file: string) => {
  const body = JSON.stringify({
    ref: "refs/heads/main",
    repository: { full_name: "Karthik-beta/notes" },
    commits: [{ modified: [file] }],
  });
  return POST(
    new Request("https://karthik.nz/api/notes/revalidate", {
      method: "POST",
      body,
      headers: {
        "x-github-event": "push",
        "x-hub-signature-256": `sha256=${createHmac("sha256", "secret").update(body).digest("hex")}`,
      },
    }),
  );
};

// First, while this server has no good list to fall back on.
test("a GitHub failure is an error, never an empty list that gets cached", async () => {
  down = true;
  await expect(getNotes()).rejects.toThrow("GitHub answered 403");
});

test("a file is kept for good by its sha; the list of files is always fetched", async () => {
  expect((await getNotes()).map(({ slug }) => slug)).toEqual(["a-note"]);
  expect(github.find(({ path }) => path.includes("/git/trees/"))?.cache).toBe("no-store");
  expect(github.find(({ path }) => path.includes("/git/blobs/"))?.cache).toBe("force-cache");
});

test("a push clears the cached notes", async () => {
  expect((await push("notes/2026-12-01-a-note.md")).status).toBe(200);
  expect(cleared).toEqual(["notes"]);
  expect(later).toHaveLength(1);
});

test("a push while GitHub can't be read keeps the notes that are cached", async () => {
  down = true;
  expect((await push("notes/2026-12-01-a-note.md")).status).toBe(503);
  expect(cleared).toEqual([]);
});
