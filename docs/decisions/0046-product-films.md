# 0046: A short film for each product, streamed from the site

- Status: Accepted
- Date: 2026-12-29
- Changes: [0038](0038-one-light.md) (the Work section on About)

## Context

Karthik found the product demos boring and asked for launch films like those of new AI products,
hosted with the lowest delay, streamed the way Netflix does it.

## Decision

1. **Six films of 26 to 28 seconds**, one per product, each in its own style. One yellow light runs
   through all of them and becomes the dot of the K.
2. **They are a playlist in "Selected work" on About**, and open each case study. They first replaced
   the home page's zooming tiles, but Karthik preferred the endless zoom there, so it came back the
   same day. The playlist takes the place of the Aria recording in that section.
3. **A film starts silently when it scrolls into view**, because people don't know to press. The
   light is the play button: pressing it starts the film again with sound. In the playlist
   each film starts the next.
4. **Thumbnails are drawn on their own, like a YouTube video's**, not taken from the films: one idea,
   one large subject and at most a few large words, each in its own colour, so six of them can be
   told apart at 120 px wide. The bottom-left corner stays quiet for the light.
5. **Adaptive streaming.** Each film is cut into 2-second pieces in 480p, 720p and 1080p (HLS), and
   [hls.js](https://github.com/video-dev/hls.js) picks the quality piece by piece. Its light build is
   120 KB compressed and loads only when a film is near.
6. **Served from Vercel with the site**, because the browser's connection is already open: about 52 ms
   to the first byte in Bengaluru, against 190 ms or more for a new connection elsewhere.

## Measured

Playwright, real Chrome, three runs each, one film. Time to the first frame, then time frozen in the
first 8 seconds:

| Connection     | 720p file    | 1080p file        | Chrome's own HLS  | hls.js, already loaded |
| -------------- | ------------ | ----------------- | ----------------- | ---------------------- |
| Home, 30 Mbps  | 0.24 s, none | 0.33 s, none      | 0.56 s, none      | 0.43 s, none           |
| Phone, 6 Mbps  | 0.31 s, none | 0.44 s, none      | 1.08 s, none      | 0.87 s, none           |
| Poor, 1.5 Mbps | 0.79 s, none | 1.14 s, **5.8 s** | 3.02 s, **7.6 s** | 2.36 s, none           |

A plain 720p file starts soonest but never gets sharper. hls.js reaches 1080p on good connections and
never froze. Its slower start is hidden by fetching the first 4 seconds just before a film is seen.
After this test, sound was joined to the picture, which removes requests from the start.

Picture quality at 1080p, against the finished film (VMAF, Netflix's 0 to 100 score, over the first 8
seconds): Aria 95, Blinkql 86. Blinkql's fast-moving smoke is the hardest to compress within the
3.2 Mbps limit. The other four were not scored.

## Rules to keep

- **Nothing plays or downloads by itself** with "reduce motion", with data saver on, or on 2G. A press
  still plays.
- A film pauses when it leaves the screen, and has a pause button while it plays silently.
- The films' folder has a version (`/films/v1/`) because browsers keep the files for a year. Changed
  films need a new folder.

## Trade-offs

- The films add about 90 MB to the repo.
- Vercel's free plan allows 100 GB of traffic a month, roughly ten thousand full viewings of one film
  in 1080p. Past that, move the folder to Cloudflare R2.
- Without JavaScript only the thumbnail shows.
