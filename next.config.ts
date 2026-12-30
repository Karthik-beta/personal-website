import path from "node:path";
import type { NextConfig } from "next";
import { site } from "./src/lib/site";

const isDev = process.env.NODE_ENV === "development";

// Content Security Policy: what the page may load and who may frame it. Pages are static, so
// there's no per-request nonce and Next.js's inline scripts need 'unsafe-inline'. The policy
// still blocks third-party scripts (except Cloudflare's beacon and the tags Google Tag Manager
// loads), plugins, framing and form posts elsewhere. React needs 'unsafe-eval' in development
// only; it stays off in production, so GTM "Custom JavaScript" variables won't run (ADR 0028).
// - Google: the hosts Google lists for GTM and a GA4 tag, plus www.google.com, which the tag also
//   sends each hit to. tagmanager.google.com, the gstatic hosts and Google Fonts are for GTM's
//   preview mode only.
// - X (Twitter) pixel (ADR 0029): static.ads-twitter.com serves uwt.js; it reports to
//   analytics.x.com, analytics.twitter.com and t.co.
// A new tag in GTM from any other host is blocked until its hosts are added here.
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""} https://static.cloudflareinsights.com https://www.googletagmanager.com https://tagmanager.google.com https://static.ads-twitter.com`,
  "style-src 'self' 'unsafe-inline' https://tagmanager.google.com https://fonts.googleapis.com",
  "img-src 'self' data: blob: https://*.google-analytics.com https://*.googletagmanager.com https://ssl.gstatic.com https://www.gstatic.com https://analytics.x.com https://analytics.twitter.com https://t.co",
  "font-src 'self' data: https://fonts.gstatic.com",
  "connect-src 'self' https://cloudflareinsights.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com https://*.googletagmanager.com https://www.google.com https://analytics.x.com https://analytics.twitter.com https://t.co",
  // hls.js hands the films' pieces to the player through a blob: address (ADR 0046).
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Vercel builds only: Safari applies it to http://localhost too, and a local build then
  // loads with no CSS or JavaScript.
  ...(process.env.VERCEL ? ["upgrade-insecure-requests"] : []),
].join("; ");

// Strict-Transport-Security comes from Vercel. It deliberately has no includeSubDomains: that
// would also bind workclock.karthik.nz and blinkql.karthik.nz, which are hosted elsewhere.
const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
];

// Pages that also have a Markdown version (src/lib/agent-docs.ts), and where it is served from.
const markdownPages = [
  { source: "/", destination: "/md/index", markdown: "/index.md" },
  { source: "/about", destination: "/md/about", markdown: "/about.md" },
  { source: "/resume", destination: "/md/resume", markdown: "/resume.md" },
  { source: "/open-source", destination: "/md/open-source", markdown: "/open-source.md" },
  { source: "/work/:slug([^/.]+)", destination: "/md/work/:slug", markdown: "/work/:slug.md" },
  // Notes (ADR 0033). The slug pattern leaves out /notes/opengraph-image and /notes/feed.xml.
  { source: "/notes", destination: "/md/notes", markdown: "/notes.md" },
  {
    source: "/notes/:slug((?!opengraph-image$)[^/.]+)",
    destination: "/md/notes/:slug",
    markdown: "/notes/:slug.md",
  },
];
const noindex = { key: "X-Robots-Tag", value: "noindex" };
const wantsMarkdown = [{ type: "header" as const, key: "accept", value: "(.*)text/markdown(.*)" }];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // How long a browser keeps the pages it fetched ahead. Next's five minutes is less than reading
  // one page can take, and then the next press had to wait again.
  experimental: { staleTimes: { static: 3600 } },
  // Chosen by benchmark (ADR 0047). AVIF is smaller at the same quality. Fewer sizes than Next's
  // fifteen, because the first request for each size waits about a second while Vercel makes it.
  images: {
    formats: ["image/avif", "image/webp"],
    deviceSizes: [640, 828, 1200, 1920],
    imageSizes: [256, 384],
  },
  // workclock's Node build reads its .wasm from its own folder (readFileSync of __dirname), which
  // breaks once bundled. Left external, Node loads it from node_modules and Vercel's file tracing
  // copies the .wasm with the function (ADR 0034). It runs on the server only.
  serverExternalPackages: ["workclock"],
  async headers() {
    return [
      { source: "/:path*", headers: securityHeaders },
      // Tag Assistant opens the site to preview Tag Manager changes, and has to be able to reach it.
      {
        source: "/:path*",
        has: [{ type: "query", key: "gtm_debug" }],
        headers: [{ key: "Cross-Origin-Opener-Policy", value: "unsafe-none" }],
      },
      // The films' folder name carries a version, so browsers can keep the files for good (ADR 0046).
      {
        source: "/films/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=31536000, immutable" }],
      },
      // A note's media (ADR 0035): an SVG opened directly gets no scripts and loads nothing.
      // Later rules win, so this replaces the page policy for these files only.
      {
        source: "/notes/:slug/media/:file",
        headers: [
          {
            key: "Content-Security-Policy",
            value: "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'",
          },
          { key: "X-Robots-Tag", value: "noindex" },
        ],
      },
      // Markdown copies and generated share images are for agents and link previews, not search
      // results: Google was crawling them and listing them as "Crawled - currently not indexed".
      ...["/:path*.md", "/md/:path*", "/opengraph-image", "/:path*/opengraph-image"].map(
        (source) => ({
          source,
          headers: [noindex],
        }),
      ),
      // The same URL answers with HTML or Markdown, so caches must key on Accept.
      ...markdownPages.flatMap(({ source, markdown }) => [
        { source, headers: [{ key: "Vary", value: "Accept" }] },
        { source, has: wantsMarkdown, headers: [noindex] },
        {
          // Only on the HTML: the Markdown answer keeps its own Link to the canonical page.
          source,
          missing: wantsMarkdown,
          headers: [
            {
              key: "Link",
              value: `<${site.url}${markdown}>; rel="alternate"; type="text/markdown"`,
            },
          ],
        },
      ]),
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        // An explicit Accept: text/markdown wins over the curl card; plain curl sends */*.
        ...markdownPages.map(({ source, destination }) => ({
          source,
          destination,
          has: wantsMarkdown,
        })),
        {
          source: "/",
          has: [{ type: "header", key: "user-agent", value: "curl/.*" }],
          destination: "/card.txt",
        },
      ],
      afterFiles: [{ source: "/:path*.md", destination: "/md/:path*" }],
    };
  },
  turbopack: {
    // Pin the project root: a stray lockfile in a parent folder must not change it.
    root: path.join(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
