import { createHmac } from "node:crypto";
import { describe, expect, test } from "bun:test";
import { checkWebhook, verifySignature } from "./webhook";

const secret = "test-secret";
const repo = "Karthik-beta/notes";
const sign = (body: string, key = secret) =>
  `sha256=${createHmac("sha256", key).update(body).digest("hex")}`;
const push = (overrides: Record<string, unknown> = {}) =>
  JSON.stringify({
    ref: "refs/heads/main",
    repository: { full_name: repo },
    commits: [
      { added: ["notes/2026-12-14-first-note.md"], modified: ["README.md"], removed: [] },
      { modified: ["notes/2026-12-01-older.md", "notes/2026-12-14-first-note.md"] },
    ],
    ...overrides,
  });
const deliver = (body: string, signature: string | null, event = "push") =>
  checkWebhook({ body, signature, event, secret, repo });

describe("signature", () => {
  test("a good signature passes", () => {
    expect(verifySignature("{}", sign("{}"), secret)).toBe(true);
  });
  test("a bad signature fails", () => {
    expect(verifySignature("{}", sign("{}", "other"), secret)).toBe(false);
    expect(verifySignature('{"a":1}', sign("{}"), secret)).toBe(false);
    expect(verifySignature("{}", "sha256=short", secret)).toBe(false);
    expect(verifySignature("{}", sign("{}").replace("sha256=", "sha1="), secret)).toBe(false);
  });
  test("a missing signature or secret fails", () => {
    expect(verifySignature("{}", null, secret)).toBe(false);
    expect(verifySignature("{}", sign("{}", ""), "")).toBe(false);
  });
});

describe("checkWebhook", () => {
  test("a signed push to main refreshes, with the changed note slugs", () => {
    const body = push();
    expect(deliver(body, sign(body))).toEqual({
      status: 200,
      reason: "refresh",
      changed: ["first-note", "older"],
    });
  });
  test("a change to a note's media folder counts as a change to that note", () => {
    const body = push({
      commits: [
        { added: ["images/first-note/hero.svg", "images/x/y/too-deep.svg", "images/readme.md"] },
      ],
    });
    expect(deliver(body, sign(body))).toMatchObject({ changed: ["first-note"] });
  });
  test("a push that touches no note is ignored with 202", () => {
    const body = push({ commits: [{ modified: ["README.md"] }] });
    expect(deliver(body, sign(body)).status).toBe(202);
  });
  test("a push that may hide changes still refreshes", () => {
    for (const hidden of [
      { commits: [] },
      { forced: true, commits: [{ modified: ["README.md"] }] },
    ]) {
      const body = push(hidden);
      expect(deliver(body, sign(body))).toMatchObject({ reason: "refresh", changed: [] });
    }
  });
  test("a bad or missing signature is 401", () => {
    const body = push();
    expect(deliver(body, sign(body, "wrong")).status).toBe(401);
    expect(deliver(body, null).status).toBe(401);
    expect(
      checkWebhook({ body, signature: sign(body), event: "push", secret: undefined, repo }).status,
    ).toBe(401);
  });
  test("ping is 200", () => {
    expect(deliver("{}", sign("{}"), "ping")).toEqual({ status: 200, reason: "pong" });
  });
  test("other events are ignored with 202", () => {
    expect(deliver("{}", sign("{}"), "issues").status).toBe(202);
  });
  test("another repository is ignored with 202", () => {
    const body = push({ repository: { full_name: "someone/else" } });
    expect(deliver(body, sign(body)).status).toBe(202);
  });
  test("another branch is ignored with 202", () => {
    const body = push({ ref: "refs/heads/draft/first-note" });
    expect(deliver(body, sign(body)).status).toBe(202);
  });
  test("a body that isn't JSON is 400", () => {
    expect(deliver("nope", sign("nope")).status).toBe(400);
  });
});
