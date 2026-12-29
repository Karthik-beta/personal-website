import type { StaticImageData } from "next/image";
import aria from "../../assets/films/aria.jpg";
import bellrope from "../../assets/films/bellrope.jpg";
import blinkql from "../../assets/films/blinkql.jpg";
import fiscalclock from "../../assets/films/fiscalclock.jpg";
import jobMatcher from "../../assets/films/job-matcher.jpg";
import workclock from "../../assets/films/workclock.jpg";

export type Film = {
  slug: string;
  /** The film's own title, beside its project's name. */
  title: string;
  seconds: number;
  thumbnail: StaticImageData;
  /** Says what happens in the film, for screen readers. */
  label: string;
};

/** The product films (ADR 0046). Streams are in public/films/v1/<slug>/. */
export const films = {
  aria: {
    slug: "aria",
    title: "From an empty repo",
    seconds: 26,
    thumbnail: aria,
    label:
      "Someone types “git init”. The letters grow into towers, then into a whole city of lights: one engineer, 15 months, 12 customer deployments.",
  },
  "job-matcher": {
    slug: "job-matcher",
    title: "Job hunting, the game",
    seconds: 28,
    thumbnail: jobMatcher,
    label:
      "An arcade game where one small player faces a swarm of absurd job ads, until Job Matcher clears the ones that don’t fit.",
  },
  blinkql: {
    slug: "blinkql",
    title: "A million orders, one question",
    seconds: 28,
    thumbnail: blinkql,
    label:
      "One order becomes a galaxy of a million. They sort themselves into bars that answer: what sold the most?",
  },
  workclock: {
    slug: "workclock",
    title: "The night that didn’t count",
    seconds: 27,
    thumbnail: workclock,
    label:
      "A night shift crosses a city shaped like a clock. The old library counts zero hours; workclock counts eight, then a million more in two seconds.",
  },
  fiscalclock: {
    slug: "fiscalclock",
    title: "Happy wrong year",
    seconds: 28,
    thumbnail: fiscalclock,
    label:
      "A New Year party stops: not yet. Around the world, companies start their year on different days, and each gets its own party.",
  },
  bellrope: {
    slug: "bellrope",
    title: "3:07 am",
    seconds: 28,
    thumbnail: bellrope,
    label:
      "One line draws a sleeping town. Something breaks, a cat pushes a phone off a table, and Bellrope keeps trying until someone wakes up.",
  },
} satisfies Record<string, Film>;
