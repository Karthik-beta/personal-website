# 0040: Search words from real job posts, and new link-preview images

- Status: Accepted (Karthik approved going live on 2026-12-29)
- Date: 2026-12-29
- Extends: [0013](0013-search-and-security-headers.md), [0032](0032-search-console-fixes.md),
  [0012](0012-assets-generated-in-code.md), [0038](0038-one-light.md)

## Context

The redesign kept the old search words ("Software engineer", nine technologies) and the old
link-preview images. Karthik asked for both to match the new site and resume, and for words that
bring interviews for full-stack and backend roles.

## Decision

- **Words come from real full-stack and backend job posts in India.** Most say Bangalore rather than
  Bengaluru, and ask for backend or full-stack work with TypeScript, Node.js, React and PostgreSQL.
  Titles and descriptions now use those words, with both spellings of the city.
- **Every word is also on the page.** Home gained one sentence about the role wanted, and About a
  "Looking for" fact. Nothing Karthik hasn't done is listed, even where job posts ask for it.
- **No keywords meta tag.** Google ignores it.
- **The Person schema** has the role, both city names, languages, former companies and the skills
  read from the resume, so they can't disagree. About has its own schema, linked to the case studies.
- **Search result: the role. Link preview: the ambition.** Someone searching needs to see a match;
  someone scrolling needs a reason to stop.
- **Link previews are one large sentence and one picture**, drawn from the page itself: the Earth's
  lights, the About poster, a dot per deployment, a light per pull request, the project tiles. The
  bottom left corner stays free of words, because X puts a label there.
- **The browser icon** uses the site's night and yellow instead of the old ultramarine.

## Trade-offs

- "I haven't built for 8 billion people yet" says nothing about the role. The page title, shown
  under the image on LinkedIn and WhatsApp, does.
- The About image is a JPEG, made with `sharp` (already installed by Next.js, now listed): as a PNG
  it was 0.9 MB, which chat apps may refuse to show.
- LinkedIn keeps its copy of an image, so the number on the open-source one can lag behind.
