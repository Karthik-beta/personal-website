# 06: Navigation and sections

- Status: Approved (2026-10-27)
- Updated 2026-12-25 by [15](15-product-pages.md) (ADR 0038): the home page order, the nav links and the hero have changed.
- Decision record: [ADR 0010](../decisions/0010-site-structure-and-navigation.md)

## Site map

| Route               | Page                                            | Indexed by search engines |
| ------------------- | ----------------------------------------------- | ------------------------- |
| `/`                 | Home: four products, experience, notes, contact | Yes                       |
| `/decisions`        | Four product decisions to answer (ADR 0039)     | Yes                       |
| `/work/aria`        | Case study: Aria (Pivotr)                       | Yes                       |
| `/work/job-matcher` | Case study: AI Job Resume Matcher               | Yes                       |
| `/work/workclock`   | Case study: workclock                           | Yes                       |
| `/work/blinkql`     | Case study: Blinkql (added 2026-10-27)          | Yes                       |
| `/open-source`      | Libraries, upstream PRs, activity (ADR 0017)    | Yes                       |
| `/notes`            | Short field notes, newest first (ADR 0033)      | Yes                       |
| `/notes/<slug>`     | One note (ADR 0033)                             | Yes; drafts never         |
| `/notes/feed.xml`   | RSS feed of the latest 20 notes                 | No                        |
| `/resume`           | Resume, with evidence notes (ADR 0016)          | Yes                       |
| `/resume.pdf`       | Resume PDF, downloaded from `/resume`           | Yes                       |
| `/styleguide`       | Design tokens and components                    | **No** (`noindex`)        |
| `/404`              | Not found page                                  | No                        |
| `/card.txt`         | Plain-text card for curl (ADR 0019)             | No (`noindex` header)     |

Each case study has its own URL, so Karthik can paste a direct link into an application or
email. Shorter projects (Pivotr's internal tools) appear on the home page only.

## Navigation bar

```text
Desktop:  KP  Karthik Parameshwara     Products  Decisions  Open source  Notes  Contact  [◐]  [Resume]
Phone:    KP  Karthik Parameshwara                          [◐]  [Resume]  [Menu]
```

- **Slim:** 56 px tall, on the `paper` background with a `rule` line below it once the page has
  scrolled.
- **Hide on scroll down, show on scroll up.** The bar gets out of the way while reading and comes
  back the moment you scroll up, so the **Resume** button is always one gesture away. It's always
  shown at the very top of the page and whenever something in it has keyboard focus.
- **Name** links home. **Products / Contact** jump to sections on the home page (from a case
  study, they go to `/#work` etc.). **Open source** goes to the `/open-source` page (ADR 0017).
  Between 768 and 1023 px the name is hidden and the monogram stands alone, so the links fit.
- **Theme toggle** (◐) cycles light → dark, and is labelled for screen readers.
- **Resume** is the only filled button in the nav: the most important action on the site.
- **Phone menu:** "Menu" opens a panel built on Base UI's `Dialog`, with the nav links
  as large targets. It closes on Escape, on outside tap, and when a link is chosen.
- **Current location:** on case-study pages, "Products" is marked `aria-current="true"` and underlined. Not `"page"`: the link leads to the home page's products, not to the page being read.

## Home page sections

| #   | Section               | Content                                                                                   |
| --- | --------------------- | ----------------------------------------------------------------------------------------- |
| 0   | Hero                  | Headline, two sentences, Email / Resume / GitHub / LinkedIn, the wall of four products    |
| 1   | Products              | One section each: summary, picture on its colour, three decisions, links                  |
| 2   | Invitation            | The way into `/decisions`                                                                 |
| 3   | Experience            | Three jobs, newest first, a sentence each                                                 |
| 4   | Notes and open source | The latest three notes and one sentence on open source, both from live data               |
| 5   | Contact               | Email with a copy button, photo, local time and working hours, "Ask your AI", MCP details |
| —   | Footer                | Name, © year, links, "Source on GitHub"                                                   |

The **first screen** must show the headline, role, experience, availability, the email button and
the resume link, on a 375 × 667 phone and a 1280 × 800 laptop.

## Case-study page structure

1. Back link to the products.
2. Title (`text-3xl`) and one-sentence summary (`text-lg`).
3. Meta (definition list): role, dates, stack, links (live / code / docs).
4. **The problem** → **What I did** → **Outcome** (fixed headings, in this order, for every case
   study).
5. Optional figures (screenshots with captions).
6. Closing line naming what it proves (e.g. "ships to production").
7. Next case study link and a contact prompt.
