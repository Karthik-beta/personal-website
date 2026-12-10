import { site } from "@/lib/site";

// IndexNow (ADR 0022): tells Bing and others which URLs changed. Used by `bun run indexnow` after
// a deploy and by the notes webhook after a note is published (ADR 0033).

export const indexNowKeyLocation = `${site.url}/${site.indexNowKey}.txt`;

export function indexNowPayload(urlList: string[]) {
  return {
    host: new URL(site.url).host,
    key: site.indexNowKey,
    keyLocation: indexNowKeyLocation,
    urlList: [...new Set(urlList)],
  };
}

/** Sends the URLs to IndexNow and returns its HTTP status. Throws only on a network failure. */
export async function pingIndexNow(urlList: string[]): Promise<number> {
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(indexNowPayload(urlList)),
    signal: AbortSignal.timeout(10_000),
  });
  return res.status;
}
