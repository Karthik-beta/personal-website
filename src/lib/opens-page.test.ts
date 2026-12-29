import { expect, test } from "bun:test";
import { opensAnotherPage } from "./opens-page";

const here = { origin: "https://karthik.nz", pathname: "/notes" };
const link = { origin: here.origin, pathname: "/about", target: "", download: "" };
const press = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };

test("a plain press on a link to another page opens it here", () => {
  expect(opensAnotherPage(link, press, here)).toBe(true);
  expect(opensAnotherPage({ ...link, pathname: "/notes/a-note" }, press, here)).toBe(true);
});

test("new tabs, other sites, files and links within the page don't", () => {
  for (const other of [
    { target: "_blank" },
    { origin: "https://github.com" },
    { origin: "null", pathname: "me@example.com" },
    { pathname: "/notes" },
    { pathname: "/resume.pdf" },
    { pathname: "/notes/feed.xml" },
    { pathname: "/api/notes/preview/exit" },
    { download: "resume.pdf" },
  ])
    expect(opensAnotherPage({ ...link, ...other }, press, here)).toBe(false);
  expect(opensAnotherPage(link, { ...press, ctrlKey: true }, here)).toBe(false);
  expect(opensAnotherPage(link, { ...press, button: 1 }, here)).toBe(false);
});
