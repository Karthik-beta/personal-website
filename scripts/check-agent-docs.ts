// Checks the Markdown versions of the pages against a running production build:
//   bun run build && bun run start -p 3200
//   bun scripts/check-agent-docs.ts http://localhost:3200
// Every piece of text in a page's Markdown must appear in that page's HTML, so the Markdown can
// never say something the site doesn't (docs/design/14-agent-access.md).
import { agentDocs, markdownPath } from "@/lib/agent-docs";
import { site } from "@/lib/site";

const base = (process.argv[2] ?? "http://localhost:3200").replace(/\/$/, "");

// Notes come from the notes repo (ADR 0033), not from this code, so their pages are read from the
// running build's /notes.md: whatever notes it has, each must pass the same checks.
const notesIndex = await (await fetch(`${base}/notes.md`)).text();
const notePaths = [
  ...new Set(
    [...notesIndex.matchAll(/\]\(https:\/\/karthik\.nz(\/notes\/[a-z0-9-]+)\)/g)].map((m) => m[1]),
  ),
];
const pages = [
  ...agentDocs.map((doc) => ({ path: doc.path, mdPath: markdownPath(doc) })),
  ...notePaths.map((path) => ({ path, mdPath: `${path}.md` })),
];
const failures: string[] = [];
const check = (ok: boolean, message: string) => {
  if (!ok) failures.push(message);
};
const warnings: string[] = [];

const browser = { Accept: "text/html,application/xhtml+xml,*/*;q=0.8" };
const agent = { Accept: "text/markdown, text/html;q=0.9" };

const entities: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  rsquo: "’",
  lsquo: "‘",
  rdquo: "”",
  ldquo: "“",
  ndash: "–",
  mdash: "—",
};
const decode = (text: string) =>
  text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, name: string) => {
    if (name[0] === "#") {
      const hex = name[1].toLowerCase() === "x";
      return String.fromCodePoint(parseInt(name.slice(hex ? 2 : 1), hex ? 16 : 10));
    }
    return entities[name.toLowerCase()] ?? whole;
  });

/** Compared with all whitespace removed: tags split words in HTML but not in Markdown. */
const normalise = (text: string) =>
  text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, "");

/** The words a visitor can read: no head, scripts (the RSC payload), styles or comments. */
const visibleText = (html: string) =>
  normalise(
    decode(
      html
        .replace(/<head\b[\s\S]*?<\/head>/i, " ")
        .replace(/<(script|style|template)\b[\s\S]*?<\/\1>/gi, " ")
        .replace(/<!--[\s\S]*?-->/g, "")
        .replace(/<[^>]+>/g, " "),
    ),
  );

/**
 * The Markdown's text in pieces: each link label, each bold run (a trailing colon dropped, since
 * "**Role:**" is the page's "Role" label), and the text between them, split at " · ".
 */
function fragments(markdown: string) {
  const pieces: string[] = [];
  // Inline text: link labels, bold runs and code spans are pieces of their own; code is literal,
  // and emphasis marks are dropped only outside code.
  const inline = (line: string) => {
    const parts = line.split(/(\[(?:\\.|[^\]])*\]\([^)]*\)|\*\*[^*]+\*\*|`[^`]*`)/);
    for (const part of parts) {
      const label = part.match(/^\[((?:\\.|[^\]])*)\]\(/);
      if (label) pieces.push(label[1].replace(/\\(.)/g, "$1"));
      else if (part.startsWith("**")) pieces.push(part.slice(2, -2).replace(/:$/, ""));
      else if (part.startsWith("`")) pieces.push(part.slice(1, -1));
      else
        pieces.push(...part.replace(/(^|[^*\w])[*_]([^*_]+)[*_](?![*\w])/g, "$1$2").split(" · "));
    }
  };
  // A note's figure list (ADR 0035) is for agents: the page shows the images, not their alt text.
  const text = markdown.replace(/\n## Figures\n[\s\S]*$/, "\n");
  // A note's own Markdown (ADR 0033): fence lines and table rules show nothing on the page, and
  // table cells are separate pieces. Its building blocks (ADR 0035): chart, demo and figure
  // fences hold settings, not text; callout fences hold Markdown that is shown; any other fence,
  // output included, is literal like code.
  let fence: false | "literal" | "markdown" | "hidden" = false;
  for (const line of text.split("\n")) {
    const opening = /^\s*(```|~~~)\s*(\S*)/.exec(line);
    if (opening) {
      if (fence) fence = false;
      else if (["chart", "demo", "figure"].includes(opening[2])) fence = "hidden";
      else if (["note", "warning", "aside"].includes(opening[2])) fence = "markdown";
      else fence = "literal";
      continue;
    }
    if (fence === "hidden") continue;
    if (fence === "literal") {
      pieces.push(line);
      continue;
    }
    // An image on its own line may be a figure, which shows its caption, not its alt text
    // (ADR 0035); an image in running text shows its alt text.
    if (/^\s*!\[(?:\\.|[^\]])*\]\([^)]*\)\s*$/.test(line)) continue;
    const raw = line.replace(/!\[((?:\\.|[^\]])*)\]\([^)]*\)/g, "$1");
    if (/^\s*\|?[\s:|-]+\|?\s*$/.test(raw)) continue;
    if (/^\s*\|.*\|\s*$/.test(raw)) {
      for (const cell of raw.split("|")) inline(cell);
      continue;
    }
    inline(
      raw
        .replace(/^\s*(#+|>|-)\s+/, "")
        .replace(/^_(.*)_$/, "$1")
        .replace(/^-{3,}$/, ""),
    );
  }
  return pieces.map((piece) => piece.trim()).filter((piece) => /[\p{L}\p{N}]/u.test(piece));
}

const variesOnAccept = (res: Response) =>
  (res.headers.get("vary") ?? "").split(",").some((name) => name.trim().toLowerCase() === "accept");

/** Next.js adds its own font preload links to the same header. */
const links = (res: Response) => (res.headers.get("link") ?? "").split(/,\s*(?=<)/);

async function get(path: string, headers: Record<string, string>) {
  const res = await fetch(base + path, { headers, redirect: "manual" });
  return { res, body: await res.text() };
}

for (const doc of pages) {
  const { mdPath } = doc;
  const page = await get(doc.path, browser);
  const md = await get(mdPath, agent);
  const negotiated = await get(doc.path, agent);

  check(page.res.status === 200, `${doc.path}: HTML answered ${page.res.status}`);
  check(
    page.res.headers.get("content-type")?.startsWith("text/html") ?? false,
    `${doc.path}: a browser got ${page.res.headers.get("content-type")}, not HTML`,
  );
  // `next start` replaces the config's Vary on app pages with its own; Vercel may keep it.
  if (!variesOnAccept(page.res)) {
    warnings.push(`${doc.path}: HTML has no Vary: Accept (${page.res.headers.get("vary")})`);
  }
  const alternate = `<${site.url}${mdPath}>; rel="alternate"; type="text/markdown"`;
  check(
    links(page.res).includes(alternate),
    `${doc.path}: Link is ${page.res.headers.get("link")}, expected ${alternate}`,
  );
  check(md.res.status === 200, `${mdPath}: answered ${md.res.status}`);
  check(
    md.res.headers.get("content-type") === "text/markdown; charset=utf-8",
    `${mdPath}: Content-Type is ${md.res.headers.get("content-type")}`,
  );
  check(variesOnAccept(md.res), `${mdPath}: no Vary: Accept (${md.res.headers.get("vary")})`);
  // A note can name its canonical elsewhere (ADR 0033): expect the one its HTML page declares.
  const declared = /<link rel="canonical" href="([^"]+)"/.exec(page.body)?.[1];
  const target =
    doc.path.startsWith("/notes/") && declared
      ? new URL(decode(declared)).href
      : `${site.url}${doc.path}`;
  const canonical = `<${target}>; rel="canonical"`;
  check(
    md.res.headers.get("link") === canonical,
    `${mdPath}: Link is ${md.res.headers.get("link")}, expected ${canonical}`,
  );
  check(
    negotiated.res.headers.get("link") === canonical,
    `${doc.path} as Markdown: Link is ${negotiated.res.headers.get("link")}, expected ${canonical}`,
  );
  check(negotiated.body === md.body, `${doc.path}: Accept: text/markdown did not return ${mdPath}`);

  const text = visibleText(page.body);
  for (const piece of fragments(md.body)) {
    check(text.includes(normalise(piece)), `${mdPath}: not on the page: "${piece}"`);
  }
}

const llms = await get("/llms.txt", agent);
check(llms.res.status === 200, `/llms.txt answered ${llms.res.status}`);
for (const { mdPath } of pages) {
  check(llms.body.includes(`(${site.url}${mdPath})`), `/llms.txt does not list ${mdPath}`);
}
const full = await get("/llms-full.txt", agent);
check(full.res.status === 200, `/llms-full.txt answered ${full.res.status}`);
for (const { mdPath } of pages) {
  const md = await get(mdPath, agent);
  check(full.body.includes(md.body.trimEnd()), `/llms-full.txt lacks ${mdPath}`);
}

const curl = await get("/", { "User-Agent": "curl/8.9.1", Accept: "*/*" });
check(
  curl.res.headers.get("content-type")?.startsWith("text/plain") ?? false,
  `plain curl on / no longer gets the card (${curl.res.headers.get("content-type")})`,
);
check(
  curl.body.includes(`AI agents ${site.url}/llms.txt`),
  "the curl card does not point to llms.txt",
);
const curlMarkdown = await get("/", { "User-Agent": "curl/8.9.1", Accept: "text/markdown" });
check(
  curlMarkdown.res.headers.get("content-type")?.startsWith("text/markdown") ?? false,
  `curl with Accept: text/markdown on / got ${curlMarkdown.res.headers.get("content-type")}`,
);
for (const path of ["/nope.md", "/work/nope.md", "/notes/nope.md", "/md/nope"]) {
  const missing = await get(path, agent);
  check(missing.res.status === 404, `${path} answered ${missing.res.status}, not 404`);
}

const keyPath = `/${site.indexNowKey}.txt`;
const keyFile = await get(keyPath, browser);
check(
  keyFile.res.status === 200 && keyFile.body === site.indexNowKey,
  `${keyPath} answered ${keyFile.res.status} with "${keyFile.body.slice(0, 40)}", not the key`,
);
check(
  keyFile.res.headers.get("content-type")?.startsWith("text/plain") ?? false,
  `${keyPath}: Content-Type is ${keyFile.res.headers.get("content-type")}`,
);

for (const warning of warnings) console.warn(`WARN ${warning}`);
if (failures.length > 0) {
  console.error(failures.map((failure) => `FAIL ${failure}`).join("\n"));
  process.exit(1);
}
console.log(
  `OK: ${pages.length} pages (${notePaths.length} notes), their Markdown, llms.txt, llms-full.txt, the card and the IndexNow key`,
);
