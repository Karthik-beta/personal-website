# 0039: The About page told in pictures, from one sunrise to the next

- Status: Proposed (look approved as mock O on 2026-12-29; awaiting Karthik's review of the preview)
- Date: 2026-12-29
- Extends: [0038](0038-one-light.md), [0012](0012-assets-generated-in-code.md)

## Context

The About page was one paragraph, a small round photo and a long history. It said what Karthik had
done without showing the person, and people deciding whether to work with someone want to see who
they are.

## Decision

- **Four real photos tell the story:** hello, the start, the company, what's next. The story itself
  is unchanged, split into three paragraphs.
- **Each photo turns into a poster.** Karthik stays photographic and the surroundings become flat
  shapes in the site's colours, with one yellow light. The posters were made from the photos with
  Gemini (Nano Banana 3). The real photo always comes first, and a press brings it back.
- **The page moves through a day:** sunrise, day, night, the next sunrise, following the section in
  the middle of the screen. The work history and projects sit in the night part.
- **The last line knows the time of day** where the visitor is and in Bengaluru, and there are four
  versions. It uses the clock on the visitor's device: no location is asked for, looked up or sent.
- Facts, history, projects and the AI links stay, below the pictures.

## Trade-offs

- The posters are less casual than plain photos, and an image model redrew each whole picture.
  Showing the photo first, and on request, keeps it honest.
- "Day" is 6 am to 6 pm by the clock, not real sunrise, which would need the visitor's location.
- The page ignores the light and dark setting, so the theme switch is hidden there, as on Home.
- Two images per picture. A poster downloads only once its photo is on screen.
- Without JavaScript the photos and all the words remain, and the page stays in its sunrise colours.
