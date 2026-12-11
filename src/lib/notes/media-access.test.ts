import { afterEach, beforeEach, describe, expect, spyOn, test } from "bun:test";
import { findMedia, type MediaSources } from "./media-access";
import type { MediaFile, Note } from "./parse";

const sha = (char: string) => char.repeat(40);
const file = (name: string, size = 100, char = "a"): MediaFile => ({ name, size, sha: sha(char) });
const listed = (slug: string, status: Note["status"], media: MediaFile[]) => ({
  slug,
  status,
  media,
});

/** Fake sources that count every call, and a spy on fetch so a GitHub call can't hide. */
function sources() {
  const calls = { published: 0, draft: [] as string[], read: [] as string[] };
  const main = [
    listed("live", "published", [file("hero.svg"), file("big.png", 2 * 1024 * 1024)]),
    // The published list never holds drafts, but even if it did, they would not be served.
    listed("leaked-draft", "draft", [file("secret.png")]),
  ];
  const branch = [...main, listed("new-note", "draft", [file("draft.svg", 100, "b")])];
  const fake: MediaSources = {
    published: async () => {
      calls.published++;
      return main;
    },
    draft: async (ref) => {
      calls.draft.push(ref);
      return branch;
    },
    read: async ({ slug, name }) => {
      calls.read.push(`${slug}/${name}`);
      return new TextEncoder().encode(`<svg viewBox="0 0 1 1"/>`);
    },
  };
  return { fake, calls };
}

let fetchSpy: ReturnType<typeof spyOn>;
beforeEach(() => {
  fetchSpy = spyOn(globalThis, "fetch");
});
afterEach(() => {
  expect(fetchSpy).not.toHaveBeenCalled();
  fetchSpy.mockRestore();
});

describe("media access", () => {
  test("a published note's listed file is served", async () => {
    const { fake, calls } = sources();
    const answer = await findMedia({ slug: "live", name: "hero.svg" }, fake);
    expect(answer).toMatchObject({ found: true, sha: sha("a"), contentType: "image/svg+xml" });
    expect(calls.read).toEqual(["live/hero.svg"]);
  });

  test("a draft note's image 404s outside draft mode, and shows in draft mode", async () => {
    const { fake, calls } = sources();
    expect(await findMedia({ slug: "new-note", name: "draft.svg" }, fake)).toEqual({
      found: false,
    });
    expect(await findMedia({ slug: "leaked-draft", name: "secret.png" }, fake)).toEqual({
      found: false,
    });
    expect(calls.read).toEqual([]);
    const preview = await findMedia(
      { slug: "new-note", name: "draft.svg", draftRef: "draft/new-note" },
      fake,
    );
    expect(preview).toMatchObject({ found: true, sha: sha("b") });
    expect(calls.draft).toEqual(["draft/new-note"]);
  });

  test("an unlisted file, or an unknown slug, 404s without reading anything", async () => {
    const { fake, calls } = sources();
    for (const [slug, name] of [
      ["live", "not-there.svg"],
      ["no-such-note", "hero.svg"],
    ]) {
      expect(await findMedia({ slug, name }, fake)).toEqual({ found: false });
    }
    expect(calls.read).toEqual([]);
    expect(calls.draft).toEqual([]);
  });

  test("bad names are refused before any source is asked", async () => {
    const { fake, calls } = sources();
    for (const [slug, name] of [
      ["live", "../../etc/passwd"],
      ["live", "../other-note/hero.svg"],
      ["live", "page.html"],
      ["live", "script.js"],
      ["../live", "hero.svg"],
      ["Live", "hero.svg"],
    ]) {
      expect(await findMedia({ slug, name }, fake)).toEqual({ found: false });
    }
    expect(calls).toEqual({ published: 0, draft: [], read: [] });
  });

  test("a file over 1 MB is never read", async () => {
    const { fake, calls } = sources();
    expect(await findMedia({ slug: "live", name: "big.png" }, fake)).toEqual({ found: false });
    expect(calls.read).toEqual([]);
  });

  test("bytes over 1 MB are refused even if the listing was wrong", async () => {
    const { fake } = sources();
    fake.read = async () => new Uint8Array(1024 * 1024 + 1);
    expect(await findMedia({ slug: "live", name: "hero.svg" }, fake)).toEqual({ found: false });
  });
});
