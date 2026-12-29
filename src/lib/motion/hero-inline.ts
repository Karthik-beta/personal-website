import { leaveHero } from "./hero";

// Built into hero-inline.json by `bun run hero:build`, and put in the home page's HTML so the
// Earth doesn't wait for React (ADR 0043).
leaveHero(document.querySelector("#hero-earth"));
