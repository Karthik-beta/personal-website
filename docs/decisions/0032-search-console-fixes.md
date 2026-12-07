# 0032: Search titles for case studies, and keeping non-pages out of Google

- Status: Accepted
- Date: 2026-12-07

## Context

Search Console (Oct 27 – Dec 5, 2026) showed 213 impressions and 1 click. Two things on this site
worked against it:

- Case-study titles were the bare project name ("Aria | Karthik Parameshwara"), which says nothing
  to someone who hasn't heard of the project.
- Google crawled `/mcp` (a 405 to a GET), the Markdown copies of each page, and the generated
  `opengraph-image` routes, and listed them as "Blocked due to other 4xx issue" and "Crawled -
  currently not indexed".

## Decision

- Each case study has a `searchTitle` (name plus what it is, worded from its own summary, with no
  new claims). It is used only for `<title>`; the page heading, link previews and JSON-LD keep the
  plain name.
- `robots.txt` disallows `/mcp`.
- `X-Robots-Tag: noindex` on `*.md`, on Markdown answers to `Accept: text/markdown`, and on
  `opengraph-image` routes. They stay fetchable for agents and link previews. They are not
  disallowed in `robots.txt`, because that would also stop X's and LinkedIn's preview crawlers.
