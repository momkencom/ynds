# YNDS Documentation Portal

## Scope

The portal is a dependency-free static site generated from the repository's Markdown sources. It provides:

- Arabic-first and English UI labels, navigation, category names, document titles, and summaries.
- Client-side search across bilingual metadata and the canonical Markdown source text.
- Category filtering for foundations, standards, components/patterns, and governance.
- Static article pages with source links back to the canonical GitHub Markdown files.
- Responsive layouts, RTL/LTR direction switching, keyboard-visible focus, skip navigation, and reduced-motion support.

The current article bodies are rendered in their canonical source language (English). Arabic titles, summaries, navigation, and search metadata are provided; this release does not claim that every source article has been fully translated into Arabic. Article body language is explicitly marked with `lang="en"` and `dir="ltr"`. Full Arabic translation of the documentation corpus remains a separate content workstream.

## Sources and catalog

- `docs/site/catalog.json` is the curated bilingual metadata registry.
- The catalog points to canonical Markdown files; it does not duplicate their content.
- `scripts/build-docs.mjs` validates catalog paths and slugs, renders a safe Markdown subset, and generates `search-index.json` and static article pages.
- The renderer escapes raw HTML, validates link schemes, and escapes code blocks. It supports headings, paragraphs, emphasis, inline code, fenced code, lists, tables, blockquotes, and horizontal rules.

## Local build and verification

```sh
pnpm run build:docs
pnpm test
```

The generated site is written to `dist/docs`. The output includes a `.nojekyll` marker and uses relative asset/article paths so it works under the GitHub Pages repository subpath.

## GitHub Pages deployment

The workflow `.github/workflows/deploy-pages.yml` builds the portal on changes to documentation sources, portal assets, the build script, or its workflow. It uploads `dist/docs` as the Pages artifact and deploys through GitHub Actions. The repository Pages source must be set to **GitHub Actions**. Storybook is built from the isolated `.storybook/` npm workspace and copied to `dist/docs/storybook` before upload.

No backend, analytics, cookies, or citizen data collection are part of this portal. The selected language preference is stored locally in the browser only.

## Accessibility and governance

The portal links to the Storybook component explorer at `/ynds/storybook/`. The portal includes semantic landmarks, a skip link, labelled controls, live result counts, keyboard focus indicators, logical CSS properties, responsive breakpoints, and reduced-motion handling. Automated tests verify build output and HTML escaping. Manual keyboard, screen-reader, contrast, zoom, and real-device reviews remain necessary; no WCAG conformance is claimed.

Momken is the technical steward only. The portal does not claim government ownership, official national identity approval, or statutory authority.
