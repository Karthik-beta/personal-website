import { describe, expect, test } from "bun:test";
import { hiddenItem, hiddenRepo } from "./hidden";

const repo = (nameWithOwner: string) => ({
  nameWithOwner,
  owner: { login: nameWithOwner.split("/")[0] },
});
const item = (nameWithOwner: string, path: string) => ({
  url: `https://github.com/${nameWithOwner}/${path}`,
  repository: repo(nameWithOwner),
});

describe("hidden contributions", () => {
  test("awesome lists, whatever their case", () => {
    for (const name of [
      "mcuking/Awesome-WebAssembly-Applications",
      "davidgasquez/awesome-duckdb",
      "wilsonfreitas/awesome-quant",
      "hemanth/awesome-pwa",
    ]) {
      expect(hiddenRepo(repo(name))).toBe(true);
    }
  });

  test("listings chosen by hand, and Karthik's own repositories", () => {
    expect(hiddenRepo(repo("YashMahajan2264/slaclock"))).toBe(true);
    expect(hiddenRepo(repo("up-for-grabs/up-for-grabs.net"))).toBe(true);
    expect(hiddenRepo(repo("Karthik-beta/workclock"))).toBe(true);
  });

  test("an owner named awesome doesn't hide a real project", () => {
    expect(hiddenRepo(repo("awesome-org/compiler"))).toBe(false);
  });

  test("single promotional items, but not the rest of that repository", () => {
    expect(hiddenItem(item("PyO3/pyo3", "pull/6665"))).toBe(true);
    expect(hiddenItem(item("PyO3/pyo3", "pull/7000"))).toBe(false);
    expect(hiddenItem(item("seppemans/businesstimedelta", "issues/13"))).toBe(true);
  });

  test("real contributions stay", () => {
    for (const [name, path] of [
      ["deepset-ai/haystack", "pull/14087"],
      ["BurntSushi/jiff", "pull/788"],
      ["huggingface/huggingface.js", "pull/2799"],
      ["libracoder/kiri", "pull/1306"],
      ["shaongitbd/doory", "issues/252"],
    ]) {
      expect(hiddenItem(item(name, path))).toBe(false);
    }
  });
});
