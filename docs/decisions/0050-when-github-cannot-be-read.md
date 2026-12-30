# 0050: When GitHub can't be read

- Status: Accepted
- Date: 2026-12-30
- Changes: [0033](0033-notes-from-a-github-repo.md) (notes), [0017](0017-open-source-page.md) (cached data)

## Context

On 29 December 2026 GitHub refused the site's requests for about half an hour, because the account's
hourly limit was used up. The site then kept an empty list of notes, so notes could answer "not
found". Two things made this worse: `"use cache"` lives in one server's memory, so every new server
downloaded every note and picture again, and a push cleared the notes before the new ones were read.

## Decision

1. **A file is downloaded once.** Next keeps each file by its sha (a fingerprint of its contents, so
   it never goes out of date), across servers and deploys. Only the list of files is asked for again.
2. **A failure is an error, never an empty list.** Pages that exist stay as they were. The other
   pages, and the MCP server's other tools, don't depend on the notes at all.
3. **A push reads the new notes before clearing the old ones.** If GitHub can't be read then, the
   webhook answers 503 and nothing changes.
4. **The home and open-source data are kept for days, not one day**, and still refreshed every hour.

## Consequences

- **A build stops if GitHub can't be read**, and the site before it stays live. Before, the build
  went live without its notes. Without a token (local builds, previews) the list is still empty.
- GitHub doesn't send a failed push again by itself. Press "Redeliver" in the notes repo's webhook
  settings, or the notes refresh within a day.
- After a quiet spell, the first visitor may see open-source figures from the last visit; the next
  one sees fresh ones.
