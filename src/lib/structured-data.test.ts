import { expect, test } from "bun:test";
import { caseStudies } from "@/content/case-studies";
import { home } from "@/content/home";
import { notesPage } from "@/content/notes";
import { openSource } from "@/content/open-source";
import { resumeDescription } from "@/content/resume";
import { site } from "@/lib/site";
import { aboutStructuredData, homeStructuredData } from "./structured-data";

const person = homeStructuredData()["@graph"].flatMap((node) =>
  "mainEntity" in node ? [node.mainEntity] : [],
)[0];

test("the person is described by the role and skills on the resume", () => {
  expect(person?.jobTitle).toBe("Full-stack Software Engineer");
  for (const skill of ["TypeScript", "Node.js", "PostgreSQL", "AWS", "Agent Orchestration"]) {
    expect(person?.knowsAbout).toContain(skill);
  }
  expect(person?.alumniOf.map((place) => place.name)).toEqual([
    "MVJ College of Engineering",
    "Pivotr",
    "Getin Solutions",
  ]);
});

test("the About page is about the same person as the home page", () => {
  expect(JSON.stringify(aboutStructuredData())).toContain(
    `"mainEntity":{"@id":"${person?.["@id"]}"`,
  );
});

test("both spellings of the city are in words a reader sees and a search engine shows", () => {
  for (const text of [site.description, home.contact.role]) {
    expect(text).toContain("Bengaluru (Bangalore)");
  }
});

test("descriptions fit in a search result", () => {
  for (const text of [
    site.description,
    home.about.description,
    notesPage.description,
    openSource.description,
    resumeDescription,
    ...caseStudies.filter((study) => study.slug !== "fiscalclock").map((study) => study.summary),
  ]) {
    expect(text.length, text).toBeLessThanOrEqual(165);
  }
});
