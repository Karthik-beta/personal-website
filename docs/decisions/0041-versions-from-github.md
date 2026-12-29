# 0041: Library versions come from GitHub releases

- Status: Accepted
- Date: 2026-12-29
- Changes: [0017](0017-open-source-page.md)

## Context

The fiscalclock case study said 0.3.0 for three weeks after newer releases came out, because its
version was typed by hand. Karthik asked for the fiscalclock and workclock versions to update from
GitHub.

## Decision

- The version and date come from each library's latest stable GitHub release, fetched at most once
  an hour. Release candidates are left out.
- The Open source page and both case studies show the same fetched version, as do their Markdown
  copies. No version is written in the case-study text.
- If GitHub can't be reached, the committed snapshot is shown.

## Trade-offs

- Until now the page showed the newest version found on npm, PyPI and crates.io together. A GitHub
  release can appear a minute or two before those, so the site can briefly name a version that
  can't be installed yet. If publishing to one of them fails, that lasts until it's fixed.
- Only the number and date update themselves. What a release adds is still written by hand.
