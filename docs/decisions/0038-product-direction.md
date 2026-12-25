# 0038: Lead with products and the decisions behind them

- Status: Accepted (built on a branch; live once Karthik approves the push)
- Date: 2026-12-25
- Changes: the hero, page order, headline, layout and link colour of
  [0009](0009-visual-direction-working-hours.md) and
  [0010](0010-site-structure-and-navigation.md); where the clock of
  [0034](0034-live-working-hours.md) sits; how [0026](0026-quoting-a-recommendation.md) is quoted

## Context

The first design was built for a general software-engineer job hunt. Karthik now wants to be hired
by a product company and to be read as someone who makes product decisions. On the old home page
the products started about three screens down, below a career story that counted customer
deployments, which reads like services work.

## Options

1. Keep the page and rewrite the words: cheap, but the products stay far down the page.
2. A page built around problems first: tried as a mock-up, rejected.
3. A gallery of four products, each with three decisions about what was added, kept or left out,
   and a second page where the visitor makes the decisions (0039). **Chosen** after mock-ups.

## Decision

- **Title:** the site leads with "full-stack software engineer who builds products end to end".
  "Product engineer" was used in the mock-ups and dropped: far more openings use the full-stack
  title, and the product decisions are the proof behind it, not the job being asked for.
- **Home page:** that headline, a short introduction, a wall of
  the four products, then one section per product: what it is, a large picture on its own colour,
  and three decisions with reasons. After them: the way into `/decisions`, experience in one line
  each (newest first), notes and open source from live data, and contact.
- **Colour belongs to the products.** Each has a saturated field behind its pictures and a pale
  tint behind its words. The rest of the site is ink on white. Links and buttons are ink;
  ultramarine stays for focus and status marks.
- **Type:** Instrument Sans at its normal width. Large headings are medium weight and tight. The
  width axis is no longer downloaded.
- **The Blinkql replay** shows a result drawn two ways, taking the 13 seconds and under 0.1 second
  that were measured. Both sides are named as Blinkql before and after. It runs only when asked.
- **No deployment counts** on the home page or in the Aria case study. The resume keeps its own
  wording, which comes from the facts bank.
- **Every page follows:** case studies open on their product's tint and picture; notes are dated
  rows; page titles use the new headings; content sits on one 75rem column.
- The clock, the working-hours line, "Ask your AI" and the MCP details move to the contact section.
- The long career story, the languages and college details, and the outreach tools leave the home
  page.

## Why

A hiring manager at a product company looks for judgement: what someone chose, what it cost, and
what they said no to. Showing the products first, with the reasons beside them, answers that in one
scroll. The colours let someone tell four products apart at a glance and remember one of them.
