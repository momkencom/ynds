# ADR 0001: Initial Technology Direction

- **Status:** Proposed for implementation validation
- **Date:** 2026-12-29
- **Decision owners:** Technical maintainers

## Context
YNDS needs reusable design foundations, accessible React components, Arabic RTL and English LTR, institutional theming, documentation, and independent package releases.

## Decision
Initial direction:
- TypeScript and React.
- Next.js for documentation and future web tooling.
- Tailwind CSS v4.
- shadcn/ui v4 as an implementation reference, not a mandatory runtime dependency.
- W3C Design Tokens Community Group format.
- Style Dictionary for token transformations.
- Storybook for component exploration.
- pnpm workspaces and Turborepo.
- Vitest, Playwright, and axe-core.

## Consequences
Shared tokens remain framework-neutral; React components are distributed separately. Tool versions and interoperability must be validated. Major tool changes require an ADR and migration analysis.

## Alternative
A framework-neutral Web Components core was considered but is not selected for the first implementation because initial adoption prioritizes React. The architecture should preserve future adapter options.
