// Product screenshots used on more than one page. Demo or sample data only.
import type { Picture } from "@/components/site/themed-image";
import ariaDark from "../../assets/screenshots/aria/asset-management-dark.png";
import ariaLight from "../../assets/screenshots/aria/asset-management.png";
import blinkqlDark from "../../assets/screenshots/blinkql/workbench-dark.png";
import blinkqlLight from "../../assets/screenshots/blinkql/workbench.png";
import jobMatcherAnalyze from "../../assets/screenshots/job-matcher/analyze.png";
import jobMatcherMatches from "../../assets/screenshots/job-matcher/matches.png";
import overnightDark from "../../assets/screenshots/workclock/overnight-shift-dark.svg";
import overnightLight from "../../assets/screenshots/workclock/overnight-shift-light.svg";
import weekDark from "../../assets/screenshots/workclock/week-strip-dark.svg";
import weekLight from "../../assets/screenshots/workclock/week-strip-light.svg";

export const pictures = {
  aria: {
    src: ariaLight,
    darkSrc: ariaDark,
    alt: "Aria’s asset dashboard with demo data: asset value, maintenance due and a depreciation chart.",
  },
  blinkql: {
    src: blinkqlLight,
    darkSrc: blinkqlDark,
    alt: "The Blinkql workbench with sample data: an imported CSV file, a SQL query that totals orders and revenue by region and category, and its result of 30 rows.",
  },
  jobMatcher: {
    src: jobMatcherAnalyze,
    alt: "Job Matcher’s Analyze page with demo data: a completed run that found three listings, checked two, and marked both as matches, each with a one-line reason.",
  },
  jobMatcherMatches: {
    src: jobMatcherMatches,
    alt: "Job Matcher’s Matches page with demo data: two pending matches, each with a reason and a Mark applied button.",
  },
  overnightShift: {
    src: overnightLight,
    darkSrc: overnightDark,
    unoptimized: true,
    alt: "A 22:00 to 06:00 shift measured from Monday 22:00 to Tuesday 06:00: businesstimedelta 1.0.1 counts 0 hours, workclock counts 8.",
  },
  weekStrip: {
    src: weekLight,
    darkSrc: weekDark,
    unoptimized: true,
    alt: "Week strip in London time: a ticket opened at 16:30 on Thursday 24 December 2026 with an 8-hour SLA. With the holidays on 25 and 28 December and the weekend closed, it is due at 09:30 on Wednesday 30 December.",
  },
} satisfies Record<string, Picture>;
