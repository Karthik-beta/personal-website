import { expect, test } from "bun:test";
import { eggFor } from "./words";

test("a word counts only when it is typed on its own", () => {
  expect(eggFor("me")).toEqual({ word: "me", egg: "you" });
  expect(eggFor("so SELECT")).toEqual({ word: "select", egg: "query" });
  for (const typed of ["home", "resume", "outbreak", "m", ""]) expect(eggFor(typed)).toBeNull();
});
