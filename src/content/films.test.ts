import { expect, test } from "bun:test";
import { existsSync } from "node:fs";
import { filmUrl } from "@/lib/film-stream";
import { films } from "./films";

test.each(Object.keys(films))("%s has its stream in three qualities", (slug) => {
  const master = `public${filmUrl(slug)}`;
  for (const file of ["master.m3u8", "480.m4s", "720.m4s", "1080.m4s"])
    expect(existsSync(master.replace("master.m3u8", file))).toBe(true);
});
