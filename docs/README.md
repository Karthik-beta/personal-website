# Documentation

Everything about how karthik.nz is planned, designed and built. This folder is the source of
truth. `design/` and `decisions/` are also mirrored to the
[GitHub wiki](https://github.com/Karthik-beta/personal-website/wiki).

## Decisions (ADRs)

One short file per approved decision. See [decisions/README.md](decisions/README.md).

- [0001: Framework and hosting](decisions/0001-framework-and-hosting.md)
- [0002: Styling with Tailwind CSS](decisions/0002-styling-tailwind.md)
- [0003: Bun as package manager](decisions/0003-package-manager-bun.md)
- [0004: Base UI for UI primitives](decisions/0004-ui-primitives-base-ui.md)
- [0005: License](decisions/0005-license.md)
- [0006: Docs mirrored to the GitHub wiki](decisions/0006-docs-wiki-mirror.md)
- [0007: Private docs stay local only](decisions/0007-private-docs-local-only.md)
- [0008: Private docs mirrored to Notion](decisions/0008-private-docs-notion.md)
- [0009: Visual direction "Working hours"](decisions/0009-visual-direction-working-hours.md)
- [0010: Site structure and navigation](decisions/0010-site-structure-and-navigation.md)
- [0011: Icons, monogram and analytics](decisions/0011-icons-identity-analytics.md)
- [0012: Brand assets generated in code](decisions/0012-assets-generated-in-code.md)
- [0013: Search visibility and security headers](decisions/0013-search-and-security-headers.md)
- [0014: The resume opens in a new tab](decisions/0014-resume-opens-in-new-tab.md) (superseded by 0016)
- [0015: Google Analytics for clicks and behaviour](decisions/0015-google-analytics.md) (loading updated by 0028)
- [0016: The resume is a page, with evidence beside each line](decisions/0016-resume-as-a-page.md)
- [0017: An open-source page with live data](decisions/0017-open-source-page.md)
- [0018: Contributions as a status ledger; activity from 1 October](decisions/0018-contributions-ledger-and-activity.md)
- [0019: Four easter eggs, each where only a curious visitor looks](decisions/0019-easter-eggs.md)
- [0020: Contributions that keep growing](decisions/0020-contributions-at-scale.md)
- [0021: Markdown versions of the pages, and llms.txt](decisions/0021-markdown-for-agents.md)
- [0022: Discovery signals for agents and Bing](decisions/0022-discovery-signals.md)
- [0023: A read-only MCP server](decisions/0023-mcp-server.md)
- [0024: Listing the MCP server in the official MCP Registry](decisions/0024-mcp-registry-listing.md)
- [0025: "Ask your AI about me" links](decisions/0025-ask-your-ai.md)
- [0026: Quoting a recommendation in the story](decisions/0026-quoting-a-recommendation.md)
- [0027: Leading readers into the case studies](decisions/0027-leading-readers-into-case-studies.md)
- [0028: Google Tag Manager loads Google Analytics and LinkedIn](decisions/0028-google-tag-manager.md)
- [0029: The X pixel runs on karthik.nz; the LinkedIn tag is dropped](decisions/0029-x-pixel.md)
- [0030: Karthik's own visits opt out with `?notrack`](decisions/0030-owner-opt-out.md)
- [0031: Issue reports beside their fixes, and a Credits section](decisions/0031-reports-and-credits.md)
- [0038: Lead with products and the decisions behind them](decisions/0038-product-direction.md)
- [0039: A page where the visitor makes the decision](decisions/0039-decisions-page.md)

## Research (local only, gitignored)

- `research/profile-summary.md`: skills, timeline, top projects, gaps (Phase 1)

## Content (local only, gitignored)

- `content/story.md`: narrative outline, section by section (Phase 2)
- `content/messaging.md`: headlines, pitch, tone, words to use and avoid (Phase 2)

## Design system (Phase 3)

Read in order; each builds on the previous ones.

1. [Principles](design/01-principles.md): what guides every decision
2. [Typography](design/02-typography.md): Instrument Sans, type scale, loading
3. [Colour](design/03-color.md): tokens, light/dark, measured contrast for every pair
4. [Theme](design/04-theme.md): the "Working hours" direction and what we avoid
5. [Layout, grid and spacing](design/05-layout-grid-spacing.md): time margin, spacing scale, breakpoints
6. [Navigation and sections](design/06-navigation-and-sections.md): site map, nav, page structure
7. [Components](design/07-components.md): every component and its states
8. [Imagery and identity](design/08-imagery-and-identity.md): photo, icons, monogram, favicon, OG image
9. [Motion and interactions](design/09-motion-and-interactions.md): durations, easing, reduced motion
10. [Accessibility](design/10-accessibility.md): WCAG 2.2 AA rules
11. [Performance and SEO](design/11-performance-and-seo.md): targets, metadata, JSON-LD, security headers, analytics
12. [Polish checklist](design/12-polish-checklist.md): before launch
13. [Open source page](design/13-open-source.md): libraries, upstream pull requests, the timesheet
14. [Access for AI agents and search](design/14-agent-access.md): Markdown pages and `llms.txt` (ADR 0021), discovery signals (ADR 0022), an MCP server (ADR 0023) and "Ask your AI" links (ADR 0025) built; proposed: mobile speed
15. [Product pages](design/15-product-pages.md): product colours, stages, the replay, buttons and links (ADR 0038, 0039)
