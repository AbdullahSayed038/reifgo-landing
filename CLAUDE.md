# Working on the REIFGO website and CMS

Rules for anyone changing this repo, people and AI assistants alike. This repo is public, so nothing private goes in it: no passwords, keys, client numbers or internal notes.

## What lives where

| Folder | What it is |
|---|---|
| `src/pages/` | One file per public route (see `src/App.jsx` for the routes) |
| `src/components/` | Website sections and building blocks, each with its own `.css` beside it |
| `src/styles/tokens.css` | Design tokens from Figma: colours, fonts, type scale, spacing, motion |
| `src/styles/base.css` | Shared primitives: container, section, eyebrow, buttons, cards, reveal animation |
| `src/styles/mobile.css` | Layout changes below 768px only |
| `src/lib/` | Helpers: API calls, SEO tags, analytics, site links |
| `src/admin/` | The CMS at `/admin`, code-split from the public site |

## Design

1. **The Figma file is the source of truth.** Pages match Syed's Figma one to one: layout, spacing, sizes, colours, type and copy. Animation and feel are ours to get right, but a visible difference from Figma needs Syed's OK first.
2. When a page has no Figma frame yet, say so in the PR and mark it as needing a Figma check. Don't invent a design, and don't invent copy: use the client's wording or a clearly marked placeholder.
3. Every page handles: loading, empty and error states; inline validation on forms; buttons that show loading, success and error; no layout shift while content loads; touch targets of at least 44px; animated changes that respect reduced motion; and progressive disclosure.

## Code

1. **Reuse before you write.** Colours, sizes, spacing and durations come from the variables in `tokens.css`; shared patterns come from `base.css` and existing components. A raw hex colour or pixel value in a component is a bug.
2. One component per file, with its CSS beside it under the same name. Class names follow the existing block__element pattern.
3. Site-wide links, emails and phone numbers live in `src/lib/siteLinks.js`, page titles and descriptions in `src/lib/seo.js`.
4. Names say what something is or does. Comments explain *why*, not what.
5. Someone new should be able to find where to change something from the folder and file names alone. If they couldn't, rename or move it.

## Before a PR

- `npm run build` passes.
- One topic per PR, with a Before / After description and what the reviewer must check (Figma frames, copy, env vars).
- Never merge, deploy or change Vercel settings from a PR; the owner does that.
