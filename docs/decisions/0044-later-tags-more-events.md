# 0044: Analytics tags load later, and record more

- Status: Accepted
- Date: 2026-12-29
- Changes: [0028](0028-google-tag-manager.md)

## Context

On a simulated slow phone, Google Tag Manager, Google Analytics and the X pixel kept the live site's
page busy for about 1.1 seconds in total, more than the site's own code. Karthik asked for them to
load later. Karthik also asked for more data points: the new pages have parts the old events don't
cover.

## Decision

**Later.** Tag Manager loads 3 seconds after the page has finished loading, when the browser is next
idle. Its queue is open before that, so earlier clicks are kept and sent once it loads. Cloudflare
Web Analytics loads as before: it is small, and it counts every visit.

**More.** Two new events, which reuse the existing `placement` parameter:

| Event          | Sent when                                                              | `placement`                                                                                                                                                                                            |
| -------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `section_view` | A part of a page first comes into view, once per visit to it           | `home_projects`, `home_demos`, `home_open_source`, `home_contact`, `about_story`, `about_company`, `about_work`, `about_end`, `resume_end`, `open_source_contributions`, `open_source_end`, `note_end` |
| `demo_use`     | A demo, a project in the home page's list or an About photo is pressed | `demo_pager`, `demo_database`, `demo_hours`, `demo_race`, `home_projects`, `about_hello`, `about_story`, `about_company`, `about_end`                                                                  |

Every existing click event now also says which part of the page it came from, so the "Email me"
buttons can be told apart (`header`, `menu`, `footer`, `home_hero`, `home_contact`, `about_contact`,
`resume` and so on). The home page's project links count as `case_study_open`.

Nothing recorded says who a visitor is. `/privacy` now mentions parts of pages and buttons.

## In Tag Manager

The GA4 Event trigger's regex must be this before the new site goes live, or Google Analytics never
gets the new events:

`^(email_click|email_copy|resume_open|resume_download|case_study_open|case_study_read|video_play|ask_ai|mcp_install|clock_toggle|pr_link|repo_link|package_link|package_docs|package_source|report_link|advisory_link|note_open|rss_open|workclock_open|open_source_open|section_view|demo_use)$`

## Trade-offs

- Google Analytics and the X pixel miss people who leave in the first few seconds. Cloudflare still
  counts them, so the two will differ more than before.
- Someone who opens a second page within those seconds is recorded as arriving on that page.
