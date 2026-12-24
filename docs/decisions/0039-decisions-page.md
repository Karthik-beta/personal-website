# 0039: A page where the visitor makes the decision

- Status: Accepted (built on a branch; live once Karthik approves the push)
- Date: 2026-12-25

## Context

Two mock-ups were made for the new direction (0038). Karthik chose one as the home page and the
other, four product decisions put to the visitor as questions, as a page of its own that can be
shared.

## Decision

- `/decisions` asks four questions from real work on Blinkql (two), workclock and Job Matcher. The
  visitor picks one of two answers, then sees what Karthik did and why. Nothing is marked right or
  wrong.
- "Show all four answers" is at the top for people who would rather read.
- Once all four are answered, the last heading says how often the visitor made the same call.
- Picks stay in the browser tab. An analytics event records a click like any other link
  (`decision_answer`, `decisions_show_all`, `decisions_open`, `race_run`).
- The answers are in the HTML from the start, hidden, and shown when JavaScript is off. The
  Markdown copy lists them all.
- Its link preview is the first question with its two answers.

## Why

Being asked is more memorable than being told, and a question makes a better post than a portfolio
link. It also gives an interviewer something to disagree with, which is a good way to start a
conversation.

## Follow-up

The four event names must be added to the GA4 Event trigger's regex in Google Tag Manager before
they are counted (0028).
