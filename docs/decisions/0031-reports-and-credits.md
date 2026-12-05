# 0031: Issue reports beside their fixes, and a Credits section

- Status: Proposed (2026-12-05), waiting for Karthik's go-ahead on the screenshots. Extends
  [0018](0018-contributions-ledger-and-activity.md) and [0020](0020-contributions-at-scale.md).
- Date: 2026-12-05
- Design: [13-open-source](../design/13-open-source.md)

## Context

`/open-source` listed only pull requests. Karthik also files issues upstream (most then fixed by
Karthik's own pull request), has reported a vulnerability, and is a co-author on other people's
pull requests. Karthik wants all of it detected from the GitHub account, with nothing typed by
hand, counted from 1 October like the timesheet, and comments on other people's issues left out.

## Options

Considered: a single mixed timeline with filter chips, headline number tiles, a "Hall of Fame"
for security reports, and a constellation map of repositories. Tiles, badges and the map clash
with the "Working hours" direction (no big-number tiles, ink on paper), and filters or a map
would need client-side JavaScript, which the page doesn't ship.

## Decision

- **Reports join the ledger.** An issue Karthik filed gets a round mark (filled = fixed, outline
  = open) beside the pull-request squares. One fixed by Karthik's own pull request is shown on
  that pull request's row ("Fixes my report from 31 Oct") instead of twice. One fixed by someone
  else links to the fix: "Fixed by <login> 3 days after my report". Issues closed as not planned
  or duplicate are left out, like unmerged pull requests. Toggles say "older entries".
- **The total line counts both:** "26 pull requests and 6 reports to 9 projects: 21 merged, 5 in
  review; 5 of the reports fixed."
- **A Credits section**, shown only when there is something in it: published security advisories
  whose credits name `Karthik-beta`, and other people's merged pull requests whose commits list
  Karthik as a co-author. Same margin-date rows as the ledger, no badges.
- **Detection, all from GitHub with the existing read-only token:**
  - Reports: a search for Karthik's public issues since `openSource.since`, with each issue's
    `closedByPullRequestsReferences`.
  - Co-authored: a search for merged pull requests that involve Karthik and that Karthik didn't
    open; kept when the merge commit or any commit lists Karthik among its authors (GitHub reads
    these from `Co-authored-by` lines linked to the account).
  - Advisories: GitHub can't search advisories by who they credit, so the published repository
    advisories of every project in the two lists above are read and filtered by credit.
- New `data-track` names: `report_link` and `advisory_link` (add them to the GA4 trigger in GTM).

## Why

- A report beside its fix shows the whole loop (find, diagnose, fix) in the ledger a recruiter
  already reads, and keeps one visual language: squares for code, circles for reports.
- Credits are other projects vouching for Karthik, so they get their own short section instead of
  being mixed in with Karthik's own pull requests.
- Detecting from GitHub keeps the page honest and current, like the rest of it (ADR 0017).

## Limits

- A draft or private advisory isn't visible to anyone else, so it appears only once published.
- An advisory on a project where Karthik has no other public activity isn't found.
- A co-authored commit is found only when its pull request involves Karthik on GitHub, and only
  when the `Co-authored-by` email belongs to Karthik's account.
