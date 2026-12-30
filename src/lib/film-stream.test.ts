import { beforeEach, expect, mock, test } from "bun:test";

type Fail = (event: string, error: { fatal: boolean; type: string }) => void;
let fail: Fail;
let supported = true;
let recovered = 0;
let destroyed = 0;
class FakeHls {
  static isSupported = () => supported;
  static Events = { ERROR: "error" };
  static ErrorTypes = { MEDIA_ERROR: "media", NETWORK_ERROR: "network" };
  config = {};
  on = (_: string, listener: Fail) => (fail = listener);
  recoverMediaError = () => recovered++;
  destroy = () => destroyed++;
  loadSource() {}
  attachMedia() {}
}
mock.module("hls.js/light", () => ({ default: FakeHls }));
const { openFilm } = await import("./film-stream");

const player = (plays: string) =>
  Object.assign(new EventTarget(), {
    src: "",
    canPlayType: () => plays,
    removeAttribute(this: { src: string }) {
      this.src = "";
    },
  }) as unknown as HTMLVideoElement;

beforeEach(() => {
  supported = true;
  recovered = destroyed = 0;
});

test("a lost connection is reported, so a press can open the film again", async () => {
  let lost = 0;
  await openFilm(player(""), "aria", new AbortController().signal, () => lost++);
  fail("error", { fatal: false, type: "network" });
  expect(lost).toBe(0);
  fail("error", { fatal: true, type: "network" });
  expect([lost, destroyed]).toEqual([1, 1]);
});

test("a film that keeps breaking is given up, not repaired for ever", async () => {
  let lost = 0;
  await openFilm(player(""), "aria", new AbortController().signal, () => lost++);
  for (let i = 0; i < 3; i++) fail("error", { fatal: true, type: "media" });
  expect([recovered, lost]).toEqual([2, 1]);
});

test("without hls.js, only a browser that plays HLS itself gets the stream", async () => {
  supported = false;
  const { signal } = new AbortController();
  const able = player("maybe");
  await openFilm(able, "aria", signal, () => {});
  expect(able.src).toEndWith("/aria/master.m3u8");
  await expect(openFilm(player(""), "aria", signal, () => {})).rejects.toThrow("can't play");
});
