# 0052: A photo link that is counted

- Status: Accepted
- Date: 2027-01-01

## Context

Some job application forms ask for a link to a photo. Karthik also wants to know when one is opened.
The site's analytics run in a page, and an image opened by itself has no page.

## Decision

1. **`/photo.jpg` is the square photo**, at an address that ends in `.jpg` because some forms check.
2. **The server sends Google Analytics a `photo_open` event** for each opening, after the photo:
   the time, the referring site's name (`placement`) and the rough place. No IP address and no cookie.
3. **The photo isn't cached**, otherwise repeat openings would never reach the server.
4. **All openings count as one visitor**, so they don't inflate the site's visitor numbers.

## Consequences

- It needs `GA_MEASUREMENT_ID` and `GA_API_SECRET` in Vercel. Without them the photo works and
  nothing is recorded.
- It counts openings, not people: a job portal's own server or a link preview counts too, and a
  portal that keeps a copy is counted once.
- Google's opt-out add-on and `?notrack` work in a page, so they don't apply here. `/privacy` says so.
