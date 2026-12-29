# YNDS v1.1 — Governance Operations & Institutional Readiness

**Status:** approved scope; implementation in progress  
**Delivery model:** sequential, phase-gated  
**Hosting:** hybrid  
**Authority model:** non-authoritative technical stewardship

## 1. Objective

Extend the completed YNDS v1.0 design-system and governance foundations into operational capabilities that can be securely administered and evaluated by participating institutions. This release does not confer governmental authority on YNDS or Momken and does not establish official national identity standards.

## 2. Approved scope and phase order

### Phase 0 — Release foundation and architecture

- Establish the v1.1 roadmap, machine-readable phase plan, and architecture decision.
- Correct repository status and publish the v1.1 delivery boundaries.
- Define service boundaries, data classification, trust boundaries, and security gates before operational implementation.
- Acceptance: plan validation tests pass; documentation is internally consistent; changes are reviewed through a feature-branch PR.

### Phase 1 — Governance portal UI

- Build a responsive Arabic-first administration workspace with English support and RTL/LTR behavior.
- Provide project overview, contribution/review workflow presentation, institution-scoped extension workspace, and audit-history read views.
- Clearly distinguish technical recommendations, repository merge status, and external institutional decisions.
- The public GitHub Pages preview is a static, unauthenticated presentation with synthetic fixtures only. It is not the operational portal; the authenticated frontend will be separately hosted after Phase 2 security gates.
- Acceptance: role-aware navigation concepts and workflows are represented; no unauthenticated mutation routes; institution isolation is reflected in the UI model; keyboard and responsive checks are recorded.

### Phase 2 — Authentication and authorization

- Integrate a separately selected identity provider after an architecture and threat-model review.
- Implement account lifecycle, MFA policy, secure sessions, revocation, deny-by-default RBAC, institution-scoped authorization, and separation of duties.
- Enforce authorization on the server/API boundary; UI visibility is never treated as authorization.
- Acceptance: authentication and authorization integration tests cover unauthenticated, unauthorized, cross-institution, revoked, and least-privilege cases; secrets are managed outside source control.

### Phase 3 — Persistent audit infrastructure

- Persist the existing metadata-only audit event contract in PostgreSQL.
- Define append-only write permissions, tamper-evident integrity controls, retention/deletion schedule, export authorization, monitoring, backup, and incident response.
- Minimize actor and request metadata; reject credentials, tokens, citizen records, identity documents, and arbitrary payloads.
- Acceptance: integration tests prove append-only behavior, integrity verification, access controls, retention behavior, and tenant-scope filtering. A privacy/legal policy owner must approve retention before production activation.

### Phase 4 — Institutional approval evidence integration

- Design a provider-neutral adapter for decisions issued by an independently authorized institution or national body.
- Verify issuer designation, signature, key identifier, issue/expiry times, scope, and revocation status; fail closed on missing or unverifiable evidence.
- Display provenance and verification status without creating, altering, or ratifying the external decision.
- Acceptance: cryptographic test vectors, invalid-signature, expired, revoked, wrong-scope, unknown-issuer, and key-rotation tests pass. Live integration remains disabled until the issuer and trust material are formally designated.

### Phase 5 — Accessibility and localization completion

- Complete Arabic-first and English coverage for new administration surfaces and public documentation.
- Validate RTL/LTR, keyboard-only use, focus order, screen-reader names and announcements, zoom/reflow, contrast, responsive layouts, and supported browsers.
- Combine automated axe checks with documented manual assistive-technology review.
- Acceptance: test evidence is recorded per supported workflow and viewport; unresolved critical accessibility defects block release. Do not claim WCAG 2.2 AA conformance from automated checks alone.

### Phase 6 — Conditional institutional pilot

- Prepare a bounded test deployment only after written participation approval, a named institutional sponsor and technical owner, an approved scope, a controlled non-production environment, and security/privacy review.
- Use synthetic or irreversibly anonymized data only. Do not process production citizen data or identity documents.
- Follow the existing pilot acceptance plan, conformance evidence, pause/withdrawal criteria, and closeout actions.
- Acceptance: written institutional authorization and every mandatory precondition are evidenced before onboarding. If approvals are absent, this phase remains blocked; planning artifacts do not constitute participation or authorization.

## 3. Hybrid hosting architecture

| Surface | Hosting | Data and trust boundary |
| --- | --- | --- |
| Public documentation and public static portal | GitHub Pages | Public, build-time content only; no secrets or private records |
| Authenticated governance frontend | Separately hosted web application | Authenticated browser session; communicates only with secured APIs |
| Governance API and integration adapters | Separately hosted service | Server-side authorization, rate limits, input validation, and audit emission |
| Identity provider | Approved external or self-hosted identity service | Credentials and session material remain outside GitHub Pages and source control |
| Operational database | PostgreSQL on managed/self-hosted infrastructure | Private network access, encryption, backups, tenant scoping, and controlled migrations |
| CI/CD | GitHub Actions | Least-privilege permissions; deployment secrets only in protected environments |

GitHub Pages is a static hosting target. It cannot be used as the runtime for authentication, secret storage, API execution, or persistent database operations. Operational services must have independent deployment, monitoring, backup, and recovery plans.

## 4. Cross-cutting engineering requirements

- Preserve the shared Core and institution-owned extension boundary.
- Enforce tenant scope in server-side data access, authorization, tests, and audit queries.
- Use deny-by-default authorization and least privilege.
- Keep all timestamps in UTC at rest and localize only at presentation time.
- Use migrations with review, backup, and rollback plans for persistent data changes.
- Threat-model every new trust boundary and external integration.
- Use synthetic data in development and test environments.
- Maintain Arabic-first UX, RTL/LTR, responsive behavior, and accessibility evidence.
- Deliver each phase through a dedicated feature branch and pull request; never commit directly to `main`.

## 5. Governance and authority boundaries

Momken remains the Technical Steward: repository, engineering, quality, documentation, and technical operations only. A duly authorized national body retains any authority to approve official national identity assets or ratify binding standards. Institutions own their participation decisions, institutional data, and local acceptance decisions. The portal can record and display evidence; it cannot create governmental authority or substitute a technical merge for an institutional or national decision.

External approval integration remains disabled until a legitimate issuer, authorization basis, public verification material, and revocation process are formally designated. A pilot remains conditional on written institutional approval. No official endorsement, certification, national adoption, or production authorization is claimed.

## 6. Delivery and release gates

Each phase follows this sequence:

1. Inspect the current repository state and existing contracts.
2. Define an issue with acceptance criteria and explicit non-goals.
3. Create a feature branch from the current `main`.
4. Implement tests and documentation with the smallest reversible change.
5. Run focused and full CI checks; review security, privacy, accessibility, and architecture impacts.
6. Open a pull request to `main`; merge only after required checks and review pass.
7. Record evidence, limitations, and the next phase gate.

A phase is not complete merely because code was committed. Tests, CI, diff review, and documented limitations are required. Production deployment, enabling external trust relationships, or enrolling a pilot institution require their own explicit authorization gates.

## 7. Explicit non-goals

- Establishing or claiming a national standards authority.
- Self-approving official identity assets or binding national standards.
- Treating Momken, YNDS, or a technical reviewer as a government approver.
- Hosting authenticated services, secrets, or private data on GitHub Pages.
- Collecting citizen records or identity documents in development or pilot.
- Enabling external approvals without formally designated issuers and verification material.
- Claiming complete WCAG conformance without automated and manual evidence.
- Treating a proposed pilot plan as an enrolled institution or production authorization.
