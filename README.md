# Yemen National Design System (YNDS)

**النظام الوطني للتصميم الرقمي – الجمهورية اليمنية**

YNDS is a shared, Arabic-first design-system foundation for digital services used by Yemeni public institutions. It provides reusable design tokens, accessible UI components, government service patterns, localization foundations, and institutional theming boundaries.

> **Governance status:** Momken is the technical steward and project maintainer. This repository does not claim government ownership, statutory authority, or official national approval. National identity assets and binding standards require validation and approval by a duly authorized national body.

## Principles
- Arabic-first, with complete RTL and English LTR support.
- Neutral, official government visual direction.
- Shared national foundations with isolated institutional extensions.
- Accessibility target: WCAG 2.2 AA.
- Documented, versioned packages and open contribution workflow.
- Institutional themes cannot override protected national core tokens.

## Planned technology
TypeScript, React, Next.js, Tailwind CSS v4, shadcn/ui v4 as an implementation reference, W3C Design Tokens Community Group format, Style Dictionary, Storybook, pnpm workspaces, Turborepo, Vitest, Playwright, and axe-core. Tool versions will be validated and recorded before dependency installation.

## Repository layout
- apps: documentation, Storybook, playground, future governance tooling.
- packages: tokens, themes, foundations, React components, RTL, localization, typography, patterns, accessibility.
- standards: identity, typography, accessibility, localization, governance.
- examples: reference government portal and digital service.
- docs: charter, architecture, roadmap, standards, and decision records.

## Current status
Phase 0 — Project Foundation and Phase 1 — National Foundations are complete. Phase 2 — RTL and Localization is in progress. No production-ready component library or official national identity approval is claimed.

## Documentation portal

A bilingual Arabic/English documentation catalogue and search portal is built from the repository Markdown sources. The portal UI, categories, titles, and summaries are bilingual; canonical article bodies are currently presented in their source language (English) and clearly labelled. Build locally with `pnpm run build:docs`; output is written to `dist/docs`. GitHub Pages deployment is handled by `.github/workflows/deploy-pages.yml`.

## Key documents
- [Project Charter](docs/PROJECT_CHARTER.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [Semantic Color Token Model](docs/standards/SEMANTIC_COLOR_TOKENS.md)
- [Arabic and Latin Typography Token Model](docs/standards/TYPOGRAPHY_TOKENS.md)
- [Spacing, Sizing, and Responsive Foundations](docs/standards/SPACING_SIZING_RESPONSIVE.md)
- [DTCG Token Source and Build Pipeline](docs/standards/DTCG_TOKEN_PIPELINE.md)
- [Bilingual Documentation Portal](docs/standards/DOCUMENTATION_PORTAL.md)
- [RTL and LTR Layout Foundations](docs/standards/RTL_LTR_FOUNDATIONS.md)
- [Localization Utilities](docs/standards/LOCALIZATION_UTILITIES.md)
- [Governance](GOVERNANCE.md)
- [Contributing](CONTRIBUTING.md)

## License
A repository-wide open-source license has not yet been selected. Until a license is added, do not assume permission to redistribute or reuse repository contents beyond rights granted by applicable law.
