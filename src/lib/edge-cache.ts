import { site } from "@/lib/site";

// After a build, Vercel's CDN starts empty in every city, and the first person to open a page waits
// for it to come from the United States. These requests fill the city they are sent from (ADR 0049).

const PREFETCH = { RSC: "1", "Next-Router-Prefetch": "1" };

/** What a browser asks for to open a page: the page itself, then the two parts a link fetches. */
export function asks(path: string): Record<string, string>[] {
  const route = path === "/" ? "" : path.replace(/^\/notes\/[^/]+$/, "/notes/$d$slug");
  return [
    {},
    { ...PREFETCH, "Next-Router-Segment-Prefetch": "/_tree" },
    { ...PREFETCH, "Next-Router-Segment-Prefetch": `${route}/__PAGE__` },
  ];
}

/** The scripts, styles and fonts a page loads. */
export const filesIn = (html: string) => [
  ...new Set(html.match(/\/_next\/static\/[\w./~%-]+\.(?:js|css|woff2)/g)),
];

/** Fetches the pages and their files as a visitor would. Returns how many requests each city
 *  answered, and which ones failed. */
export async function fillEdgeCache(paths: string[]) {
  const cities: Record<string, number> = {};
  const failed: string[] = [];
  const files = new Set<string>();

  const get = async (path: string, headers: Record<string, string> = {}) => {
    try {
      const res = await fetch(site.url + path, {
        headers: {
          ...headers,
          "User-Agent": "Mozilla/5.0 (compatible; karthik.nz cache warm-up)",
        },
        cache: "no-store",
        signal: AbortSignal.timeout(15_000),
      });
      const body = await res.text();
      const city = res.headers.get("x-vercel-id")?.split(":")[0] ?? "unknown";
      cities[city] = (cities[city] ?? 0) + 1;
      if (!res.ok) failed.push(path);
      else if (res.headers.get("content-type")?.startsWith("text/html"))
        filesIn(body).forEach((file) => files.add(file));
    } catch {
      failed.push(path);
    }
  };
  const all = async (jobs: (() => Promise<void>)[]) => {
    await Promise.all(
      Array.from({ length: 8 }, async () => {
        for (let job = jobs.shift(); job; job = jobs.shift()) await job();
      }),
    );
  };

  await all(paths.flatMap((path) => asks(path).map((headers) => () => get(path, headers))));
  await all([...files].map((file) => () => get(file)));
  return { cities, failed };
}
