import { site } from "@/lib/site";

// Tells Google Analytics that /photo.jpg was opened (ADR 0052). An image can't run the site's tags,
// so the server sends the event.

const day = 86_400_000;

function referrerHost(referrer: string | null) {
  return referrer && URL.canParse(referrer) ? new URL(referrer).hostname : "";
}

function decoded(value: string) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** The event for one opening: when, from which site, and roughly where. No IP address. */
export function photoOpenEvent(headers: Headers, now: number) {
  const country = headers.get("x-vercel-ip-country");
  const region = headers.get("x-vercel-ip-country-region");
  const city = headers.get("x-vercel-ip-city");
  return {
    // One fixed visitor and one visit a day, so openings don't inflate the site's visitor count.
    client_id: "1.1",
    non_personalized_ads: true,
    ...(country && {
      user_location: {
        country_id: country,
        ...(region && { region_id: `${country}-${region}` }),
        ...(city && { city: decoded(city) }),
      },
    }),
    events: [
      {
        name: "photo_open",
        params: {
          page_location: `${site.url}/photo.jpg`,
          placement: referrerHost(headers.get("referer")).slice(0, 100) || "direct",
          session_id: Math.floor(now / day),
          engagement_time_msec: 1,
        },
      },
    ],
  };
}

/** Does nothing where the two settings are missing (local builds and previews). */
export async function recordPhotoOpen(headers: Headers, now: number) {
  const { GA_MEASUREMENT_ID: id, GA_API_SECRET: secret } = process.env;
  if (!id || !secret) return;
  try {
    const query = new URLSearchParams({ measurement_id: id, api_secret: secret });
    const response = await fetch(`https://www.google-analytics.com/mp/collect?${query}`, {
      method: "POST",
      body: JSON.stringify(photoOpenEvent(headers, now)),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) console.warn(`[photo] Google Analytics answered ${response.status}`);
  } catch (error) {
    console.warn(`[photo] opening not recorded: ${(error as Error).message}`);
  }
}
