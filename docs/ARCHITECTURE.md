# YNDS Architecture

## Model
YNDS uses a shared national core with institution-owned extensions.

~~~text
National Core
  ├── Foundations and semantic tokens
  ├── Typography, layout, directionality
  ├── Shared UI components
  ├── Government service patterns
  ├── Accessibility and localization
  └── Theme and extension contracts
          |
          v
Institutional Extensions
  ├── Approved institutional brand tokens
  ├── Institution-specific templates
  └── Domain-specific components
          |
          v
Digital products and services
~~~

## Core boundaries
- National core owns semantic token names, component contracts, accessibility baselines, and shared interaction patterns.
- Institutions define values only within documented extension slots.
- Institutional themes cannot redefine protected semantic roles or disable accessibility constraints.
- Product customization belongs at the product layer.
- Independent deployment nodes may be added later; they are not required initially.

## Proposed workspace
- apps/docs: Next.js documentation.
- apps/storybook: component explorer.
- apps/playground: theme and component playground.
- apps/governance: future non-authoritative project administration.
- packages/tokens: W3C DTCG token sources.
- packages/themes: national and institutional theme contracts.
- packages/foundations: typography, layout, foundational styles.
- packages/react: React components.
- packages/icons: icon wrappers and conventions.
- packages/rtl: directionality utilities.
- packages/localization: locale and formatting utilities.
- packages/patterns: government service patterns.
- packages/templates: reference page templates.
- packages/accessibility: accessibility helpers and test utilities.
- tooling: shared lint, type, and test configuration.

## Technology direction
TypeScript, React, Next.js, Tailwind CSS v4, shadcn/ui v4 as an implementation reference, W3C DTCG tokens, Style Dictionary, Storybook, pnpm workspaces, Turborepo, Vitest, Playwright, and axe-core.

Tool versions and interoperability must be validated and recorded before dependencies are introduced.

## Package principles
- Each package has a clear responsibility and public API.
- Avoid circular dependencies.
- Keep token packages framework-neutral.
- React-specific behavior belongs in the React package.
- Use CSS logical properties for RTL/LTR.
- Use semantic versioning and migration guides.

## Accessibility and privacy
WCAG 2.2 AA is the target. Automated checks supplement human keyboard, screen-reader, zoom, and contrast review. The design system should not collect citizen data. Future governance tooling requires a separate threat model and privacy review.
