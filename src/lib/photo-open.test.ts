import { afterEach, describe, expect, spyOn, test } from "bun:test";
import { photoOpenEvent, recordPhotoOpen } from "./photo-open";

const now = Date.UTC(2027, 0, 1, 9);

describe("photoOpenEvent", () => {
  test("keeps the referring site's name and the place, never the address or the IP", () => {
    const event = photoOpenEvent(
      new Headers({
        referer: "https://jobs.example.com/applicants/42?token=private",
        "x-forwarded-for": "203.0.113.7",
        "x-vercel-ip-country": "IN",
        "x-vercel-ip-country-region": "KA",
        "x-vercel-ip-city": "New%20Delhi",
      }),
      now,
    );
    expect(event.events[0].name).toBe("photo_open");
    expect(event.events[0].params.placement).toBe("jobs.example.com");
    expect(event.user_location).toEqual({
      country_id: "IN",
      region_id: "IN-KA",
      city: "New Delhi",
    });
    expect(JSON.stringify(event)).not.toMatch(/private|203\.0\.113\.7/);
  });

  test("copes with missing and broken headers", () => {
    const placement = (headers: HeadersInit) =>
      photoOpenEvent(new Headers(headers), now).events[0].params.placement;
    expect(placement({})).toBe("direct");
    expect(placement({ referer: "not a url" })).toBe("direct");
    const event = photoOpenEvent(
      new Headers({ "x-vercel-ip-country": "IN", "x-vercel-ip-city": "%E0%A4%A" }),
      now,
    );
    expect(event.user_location).toEqual({ country_id: "IN", city: "%E0%A4%A" });
  });
});

describe("recordPhotoOpen", () => {
  const env = { ...process.env };
  const fetchSpy = spyOn(globalThis, "fetch");
  const warn = spyOn(console, "warn").mockImplementation(() => {});
  afterEach(() => {
    process.env = { ...env };
    fetchSpy.mockReset();
    warn.mockClear();
  });

  test("sends nothing without its settings", async () => {
    delete process.env.GA_MEASUREMENT_ID;
    delete process.env.GA_API_SECRET;
    await recordPhotoOpen(new Headers(), now);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  test("posts one event, and a failure never throws or logs the secret", async () => {
    process.env.GA_MEASUREMENT_ID = "G-TEST";
    process.env.GA_API_SECRET = "test-secret";
    fetchSpy.mockResolvedValueOnce(new Response(null, { status: 204 }));
    await recordPhotoOpen(new Headers(), now);
    const [url, init] = fetchSpy.mock.calls[0];
    expect(String(url)).toBe(
      "https://www.google-analytics.com/mp/collect?measurement_id=G-TEST&api_secret=test-secret",
    );
    expect(JSON.parse(String(init?.body)).events).toHaveLength(1);

    fetchSpy.mockRejectedValueOnce(new Error("offline"));
    await recordPhotoOpen(new Headers(), now);
    expect(warn).toHaveBeenCalledTimes(1);
    expect(String(warn.mock.calls[0])).not.toContain("test-secret");
  });
});
