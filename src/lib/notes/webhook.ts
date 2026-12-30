import { createHmac, timingSafeEqual } from "node:crypto";
import { noteFileName } from "./parse";

// The GitHub push webhook that publishes notes (ADR 0033). Pure functions, so they are tested
// without a server.

/** Compares two strings in constant time (for secrets and signatures). */
export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/** Checks X-Hub-Signature-256 ("sha256=<hex>") against an HMAC SHA-256 of the raw body. */
export function verifySignature(body: string, header: string | null, secret: string): boolean {
  if (!header || !secret || !header.startsWith("sha256=")) return false;
  const expected = `sha256=${createHmac("sha256", secret).update(body, "utf8").digest("hex")}`;
  return safeEqual(header, expected);
}

type PushPayload = {
  ref?: string;
  forced?: boolean;
  repository?: { full_name?: string };
  commits?: { added?: string[]; modified?: string[]; removed?: string[] }[];
};

export type WebhookResult =
  | { status: 401; reason: string }
  | { status: 200; reason: "pong" }
  | { status: 202; reason: string }
  | { status: 400; reason: string }
  | { status: 200; reason: "refresh"; changed: string[] };

/**
 * Decides what a webhook delivery means. Only a correctly signed push to `repo`'s main branch
 * refreshes notes; `changed` is the slugs of notes whose file or media the push added, changed or removed.
 */
export function checkWebhook({
  body,
  signature,
  event,
  secret,
  repo,
}: {
  body: string;
  signature: string | null;
  event: string | null;
  secret: string | undefined;
  repo: string;
}): WebhookResult {
  if (!secret || !verifySignature(body, signature, secret)) {
    return { status: 401, reason: "bad or missing signature" };
  }
  if (event === "ping") return { status: 200, reason: "pong" };
  if (event !== "push") return { status: 202, reason: "ignored: not a push" };
  let payload: PushPayload;
  try {
    payload = JSON.parse(body) as PushPayload;
  } catch {
    return { status: 400, reason: "body is not JSON" };
  }
  if (payload.repository?.full_name?.toLowerCase() !== repo.toLowerCase()) {
    return { status: 202, reason: "ignored: another repository" };
  }
  if (payload.ref !== "refs/heads/main") return { status: 202, reason: "ignored: not main" };
  const files = (payload.commits ?? []).flatMap((commit) => [
    ...(commit.added ?? []),
    ...(commit.modified ?? []),
    ...(commit.removed ?? []),
  ]);
  // A note's file, or a file in its media folder (ADR 0035): either changes the note's page.
  const changed = files
    .map((file) =>
      file.startsWith("notes/")
        ? noteFileName.exec(file.slice("notes/".length))?.[2]
        : /^images\/([a-z0-9]+(?:-[a-z0-9]+)*)\/[^/]+$/.exec(file)?.[1],
    )
    .filter((slug): slug is string => Boolean(slug));
  // With no files listed, or after a force push, the payload may not show what changed.
  if (files.length > 0 && changed.length === 0 && !payload.forced)
    return { status: 202, reason: "ignored: no note changed" };
  return { status: 200, reason: "refresh", changed: [...new Set(changed)] };
}
