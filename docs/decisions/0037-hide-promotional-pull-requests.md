# 0037: Promotional pull requests and reports are not contributions

- Status: Proposed (awaiting Karthik's review of the pull request)
- Date: 2026-12-16
- Extends: [0020](0020-contributions-at-scale.md)

## Context

Karthik opened pull requests to "awesome" lists and other directories that only add Karthik's
own projects (Blinkql, workclock, fiscalclock), and an issue on `YashMahajan2264/slaclock`
proposing to build it together. The contributions ledger listed them beside real fixes, which
reads to a recruiter as padding.

## Decision

Three easy-to-extend lists in `src/content/open-source.ts`, checked by
`src/lib/open-source/hidden.ts` for pull requests, reports and co-authored pull requests:

- `hiddenRepoPatterns`: a repository whose name (not owner) matches is hidden. `/awesome/i`
  catches every awesome list, now and later.
- `hiddenRepos`: whole repositories chosen by hand: `YashMahajan2264/slaclock`, and directories
  where every pull request is a listing (`up-for-grabs/up-for-grabs.net`,
  `thedaviddias/llms-txt-hub`, `conda-forge/staged-recipes`).
- `hiddenItems`: single pull requests or issues, by URL, in repositories that stay listed for
  real work later (`PyO3/pyo3` 6665 adding workclock to the README; `seppemans/businesstimedelta`
  13 pointing to workclock).

Matching ignores letter case.

## Consequences

- A new listing PR to an awesome list needs no change. Any other listing needs one line here.
- A genuine contribution to a repository with "awesome" in its name would be hidden too; add an
  exception if that ever happens.
