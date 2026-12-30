# Governance Portal Foundation

**Status:** Non-authoritative technical contract. The public portal remains static; no authenticated administration service is deployed.

## 1. Purpose and authority boundary

The governance portal is a proposed workspace for maintaining YNDS, reviewing technical contributions, coordinating institution-scoped extensions, and presenting a traceable record of technical stewardship.

It is not a government service, statutory decision system, national standards authority, identity provider, or citizen-record system. Momken acts only as technical steward and repository maintainer. It does not grant itself governmental authority, approve official national identity assets, ratify binding standards, or represent a ministry.

Any national standards authority, official identity rights, institutional pilot participation, and binding approval capability require separate written authorization from a duly empowered national body.

## 2. Portal scope

| Area | Purpose | Boundary |
|---|---|---|
| Overview | Project status, published technical guidance, open contribution work | No claims of national adoption or endorsement |
| Contributions | Submit proposals, track technical review, respond to comments | A proposal is not an approval |
| Technical review | Record engineering, accessibility, security and compatibility findings | Reviewers recommend; they do not ratify national policy |
| Institutional extensions | Maintain institution-scoped themes, templates and extensions | Maintainers access only their assigned institution |
| Audit history | Query metadata-only governance events and authorized exports | No citizen transactions; production activation remains gated |
| External decision evidence | Display a verifiable reference to an independently issued decision | The portal does not make or replace that decision |

The delivered portal UI is a static prototype and the policy/audit contracts are machine-readable. Authentication, account administration, operational API endpoints and live external approval integration remain separate work.

## 3. Roles and capability model

The role definitions live in `governance/portal-policy.json`. Access is deny-by-default. A role receives only explicitly listed capabilities; unknown roles, capabilities and wildcard permissions are rejected.

| Role | Scope | Allowed work |
|---|---|---|
| Public viewer | Global | Read public portal content |
| Contributor | Global | Propose changes and read own contribution status |
| Technical reviewer | Global | Read contributions, comment and recommend technical changes |
| Steward administrator | Global | Triage contributions, manage repository workflows, publish technical docs, read/export authorized audit metadata |
| Institution maintainer | One assigned institution | Read, propose and maintain that institution's extension only |
| Auditor | Global, read-oriented | Read and export authorized audit metadata |

No government approver role is defined. Technical reviewers and steward administrators cannot ratify a national standard, approve official identity assets, authorize government policy, or decide an institutional application.

GitHub merge rights remain enforced by repository permissions and branch protection. The policy contract does not replace an identity provider or production authorization middleware.

## 4. Institution isolation

An institution maintainer is bound to one institution identifier. Institution-scoped authorization requires an exact match between the authenticated actor's institution and the target resource.

- Wildcard institution scope is not supported.
- Missing actor or resource institution identifiers cause denial.
- An institution extension cannot change protected national Core tokens or another institution's extension.
- Cross-institution operations require a separately reviewed and explicitly authorized operational role; they are not inferred from technical stewardship.

## 5. Audit contract and persistence implementation

The schema in `governance/audit-event.schema.json` defines a metadata-only event envelope: event/request IDs, UTC timestamp, actor reference/type/role, action, resource, explicit global or institution scope, outcome, and optional correlation/reason codes. Arbitrary payloads, citizen records, identity documents, tokens, secrets and unnecessary personal data are prohibited.

The PostgreSQL persistence implementation now provides:

- Tenant-scoped persistent event storage with row-level security.
- Per-tenant sequence allocation and SHA-256 hash chaining.
- Append-only database triggers and application-role privilege restrictions.
- Hash-chain verification and PostgreSQL integration checks.
- Capability-gated `audit:export`, bounded to at most 100 records and a maximum 31-day UTC interval.
- A metadata-only audit event for each successful or denied export attempt.
- A SHA-256 export manifest digest for integrity checking; it is not a digital signature.
- An on-demand health check that returns database and chain status codes only, after `audit:read` authorization.

**Production qualification:** no production database credentials or operational deployment are configured. Tenant context uses a trusted-backend PostgreSQL setting and is not a cryptographic boundary against a compromised application process or arbitrary SQL under the same database role. The threat model and runtime credential isolation must be reviewed before real institutional data.

Retention periods and legal holds remain undecided pending an authorized institutional/legal/privacy policy owner. No purge function or scheduled deletion is enabled. Backup/restore, monitoring and incident procedures are documented separately and must be operationally evidenced before production activation.

## 6. External approval evidence

External approval integration remains disabled in `governance/portal-policy.json`; no issuer or provider is configured.

A future adapter may accept a signed decision envelope only after a duly authorized issuer is identified. It must verify issuer authority, signature, expiry, revocation, institution scope and decision scope. Missing or invalid evidence must be rejected. The portal may display verified evidence and its source; it must not substitute its own decision or convert a technical recommendation into government approval.

## 7. Contribution and review lifecycle

1. A contributor opens an issue or pull request and identifies the affected package, pattern or institution extension.
2. Automated checks validate formatting, tests, token integrity, accessibility contracts, compatibility and governance policy.
3. A technical reviewer records findings and a recommendation.
4. A repository steward merges only under GitHub branch protection and review policy.
5. Published docs and package releases remain traceable to source changes.
6. Any proposal requiring national authority or official identity rights remains a proposal until written authorization is independently verified.

A technical merge means only that repository maintainers accepted a technical change. It does not imply government adoption or endorsement.

## 8. Localization and accessibility

The portal is Arabic-first and supports Arabic RTL and English LTR article bodies. Audit records use language-neutral identifiers and UTC timestamps; presentation layers may localize display without changing stored instants.

Automated portal browser checks cover language switching, keyboard activation, persisted locale, narrow viewport reflow, reduced-motion preference and axe WCAG 2.2 AA rules. Storybook also runs Chromium accessibility checks. These tests do not prove complete WCAG 2.2 AA conformance; manual keyboard, screen-reader, zoom and real-device review remain required.

## 9. Security and privacy gates before production

An authenticated production governance portal must not launch before separate design and review of:

- Approved identity provider, MFA, account lifecycle, session assurance and role assignment.
- Threat model, authorization tests, tenant isolation and separation of duties.
- Audit export authorization, retention/legal holds, backup/restore, monitoring, incident response and evidence preservation.
- Data classification, privacy assessment, legal basis and data minimization.
- External issuer identification, trust-key provisioning, revocation and adapter security.
- Browser accessibility and responsive tests for Arabic RTL and English LTR.

## 10. Current implementation status

| Capability | Status |
|---|---|
| Portal scope and role model | Defined |
| Reference deny-by-default authorization checks | Implemented and tested |
| Institution-scoped permission checks | Implemented and tested |
| Audit event schema and validator | Defined and tested |
| PostgreSQL persistent audit store and hash chain | Implemented; production not configured |
| Tenant-scoped bounded audit export | Implemented; requires injected authorization callback |
| Status-only persistence health check | Implemented; on-demand only |
| Retention/legal-hold enforcement | Not activated; authorized policy required |
| Backup/restore, monitoring and incident operations | Runbook defined; operational evidence pending |
| External approval adapter | Disabled; verifier foundation only |
| Authenticated administration UI | Not deployed |
| Governmental authorization or ratification | Not claimed |

These documents and machine-readable contracts are technical project assets maintained by Momken as technical steward. They are not official national policy or government endorsement.
