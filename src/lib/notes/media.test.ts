import { describe, expect, test } from "bun:test";
import { darkName, imageSize, mediaExtension, mediaUrl } from "./media";

describe("media names", () => {
  test.each(["shift.svg", "hero-dark.png", "data_2026.csv", "chart.v2.json", "photo.WEBP"])(
    "%s is allowed",
    (name) => expect(mediaExtension(name)).not.toBeNull(),
  );
  test.each([
    "../../etc/passwd",
    "..%2Fsecret.svg",
    "a/b.svg",
    "..svg",
    "x..svg",
    ".hidden.svg",
    "page.html",
    "script.js",
    "noext",
    `${"a".repeat(101)}.svg`,
  ])("%s is refused", (name) => expect(mediaExtension(name)).toBeNull());

  test("dark partners and versioned URLs", () => {
    expect(darkName("shift.svg")).toBe("shift-dark.svg");
    expect(mediaUrl("a-note", "shift.svg", "0123456789abcdef")).toBe(
      "/notes/a-note/media/shift.svg?v=0123456789ab",
    );
    expect(mediaUrl("a-note", "shift.svg", undefined, "draft/x")).toBe(
      "/notes/a-note/media/shift.svg?ref=draft%2Fx",
    );
  });
});

describe("imageSize", () => {
  const encode = (text: string) => new TextEncoder().encode(text);

  test("SVG: viewBox first, then width and height", () => {
    expect(imageSize("a.svg", encode('<svg viewBox="0 0 640 320.4"></svg>'))).toEqual({
      width: 640,
      height: 320,
    });
    expect(imageSize("a.svg", encode('<svg width="300px" height="150"></svg>'))).toEqual({
      width: 300,
      height: 150,
    });
    expect(imageSize("a.svg", encode('<svg width="100%" height="50%"></svg>'))).toBeNull();
  });

  test("PNG header", () => {
    const png = new Uint8Array(24);
    png.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13], 0);
    png.set(encode("IHDR"), 12);
    png.set([0, 0, 0x06, 0x40, 0, 0, 0x02, 0x58], 16);
    expect(imageSize("a.png", png)).toEqual({ width: 1600, height: 600 });
  });

  test("WebP (VP8X)", () => {
    const webp = new Uint8Array(30);
    webp.set(encode("RIFF"), 0);
    webp.set(encode("WEBPVP8X"), 8);
    webp.set([0x7f, 0x02, 0x00, 0x2b, 0x01, 0x00], 24); // 640 x 300
    expect(imageSize("a.webp", webp)).toEqual({ width: 640, height: 300 });
  });

  test("garbage is null", () => {
    expect(imageSize("a.png", encode("not a png at all, really not"))).toBeNull();
  });
});
