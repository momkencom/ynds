# Yemen National Design System (YNDS)

**النظام الوطني للتصميم الرقمي – الجمهورية اليمنية**

YNDS is a shared, Arabic-first design-system foundation for digital services used by Yemeni public institutions. It provides reusable design tokens, accessible UI components, government service patterns, localization foundations, and institutional theming boundaries.

> **Governance status:** Momken is the technical steward and project maintainer. This repository does not claim government ownership, statutory authority, or official national approval. National identity assets and binding standards require validation and approval by a duly authorized national body.

## Principles
- Arabic-first, with complete RTL and English LTR support.
- Neutral, official government visual direction.
- Shared national foundations with isolated institutional extensions.
- Accessibility target: WCAG 2.2 AA; conformance is not claimed without complete evidence.
- Documented, versioned packages and open contribution workflow.
- Institutional themes cannot override protected national core tokens.

## Technology foundation
TypeScript, React, Next.js, Tailwind CSS v4, shadcn/ui v4 as an implementation reference, W3C Design Tokens Community Group format, Style Dictionary, Storybook, pnpm workspaces, Turborepo, Vitest, Playwright, and axe-core. Tool versions are validated and recorded through repository CI.

## Current status
- **YNDS v1.0:** roadmap complete; foundations, RTL/localization, core components, government UX patterns, institutional theming, developer platform, governance contracts, and proposed pilot acceptance framework delivered.
- **YNDS v1.1:** approved and in progress; Phase 3 PostgreSQL persistence and Phase 4 offline approval evidence verification are implemented through reviewed pull requests. Phase 5 Arabic-first localization and accessibility validation is in progress.
- **Governance preview:** [public static prototype](https://momkencom.github.io/ynds/governance/) with synthetic fixtures only. It is not an authenticated operational service.

## v1.1 hosting model
Hybrid hosting: public documentation and static public surfaces, including the non-operational governance preview, remain on GitHub Pages. Authenticated administration, identity integration, operational APIs, and PostgreSQL-backed persistence require separately managed server hosting. GitHub Pages must never contain secrets or authenticated backend logic.

## Repository layout
- `apps`: documentation, Storybook, playground, and governance UI preview.
- `packages`: tokens, themes, foundations, React components, RTL, localization, typography, patterns, authorization, and persistence adapters.
- `db`: PostgreSQL migrations and synthetic integration checks.
- `docs`: charter, architecture, roadmap, standards, and decision records.
- `governance`: non-authoritative policy and audit event contracts.
- `pilot`: proposed institutional pilot acceptance artifacts.

## Key documents
- [Project Charter](docs/PROJECT_CHARTER.md)
- [Architecture](docs/ARCHITECTURE.md)
- [v1.1 Roadmap](docs/standards/YNDS_V1_1_ROADMAP.md)
- [Authentication and Authorization](docs/standards/AUTHENTICATION_AND_AUTHORIZATION.md)
- [Persistent Audit and Session Storage](docs/standards/PERSISTENT_AUDIT_AND_SESSION_STORAGE.md)
- [v1.1 Machine-readable Plan](roadmap/v1.1-plan.json)
- [v1.1 Hybrid Architecture Decision](docs/DECISIONS/0002-v1.1-hybrid-operational-architecture.md)
- [Provider-neutral OIDC and RBAC Decision](docs/DECISIONS/0003-provider-neutral-oidc-and-rbac.md)
- [PostgreSQL Persistence Decision](docs/DECISIONS/0004-postgres-audit-and-session-storage.md)
- [Institutional Approval Evidence Decision](docs/DECISIONS/0005-institutional-approval-evidence.md)
- [v1.0 Roadmap](docs/ROADMAP.md)
- [Governance](GOVERNANCE.md)
- [Contributing](CONTRIBUTING.md)

## Documentation portal

The public portal now renders all 24 published article bodies in Arabic and English, with separate language/direction metadata for each body. The translation registry and build-time coverage gate require every published article to have an Arabic source or an explicitly approved, owner-assigned, time-bound exception. No exceptions are currently recorded. The portal searches both language bodies and remains a static site with no backend, analytics, or citizen data collection. Build locally with `pnpm run build:docs`; output is written to `dist/docs`. GitHub Pages deployment is handled by `.github/workflows/deploy-pages.yml`.

## License
A repository-wide open-source license has not yet been selected. Until a license is added, do not assume permission to redistribute or reuse repository contents beyond rights granted by applicable law.
