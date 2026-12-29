# Governance portal foundation

**Status:** technical design contract; non-authoritative.  
**Version:** 1.0.0  
**Portal implementation:** static documentation and policy validation only. No authenticated administration application is deployed by this change.

## 1. Purpose and authority boundary

The governance portal is a proposed administration workspace for maintaining the YNDS project, reviewing technical contributions, coordinating institutional extensions, and exposing an accountable history of technical actions.

It is not a government service, statutory decision system, national standards authority, identity provider, or citizen-record system. Momken acts as the technical steward and repository maintainer. It does not grant itself governmental authority, approve official national identity assets, ratify binding standards, or represent a ministry.

Any national standards authority, official identity rights, institutional pilot participation, and binding approval powers remain subject to separate written designation by an authorized national body.

## 2. Portal scope

The future portal may contain these bounded work areas:

| Area | Purpose | Boundary |
| --- | --- | --- |
| Overview | Show project status, published technical guidance, and open contribution work | No claims of national adoption or endorsement |
| Contributions | Submit proposals, view technical review status, and respond to comments | A proposal is not an approval |
| Technical review | Record engineering, accessibility, security, and compatibility findings | Reviewers recommend; they do not ratify national policy |
| Institutional extensions | Maintain institution-scoped themes, templates, and domain extensions | A maintainer can access only the institution assigned to their identity |
| Audit history | Search technical governance event metadata and export authorized records | No citizen transactions; storage is not implemented in this phase |
| External decision evidence | Display a verified reference to a decision made by a separately authorized body | The portal does not create the decision or determine the issuer's authority |

The current delivery is the machine-readable policy and audit contract, documentation portal entry, and automated validation. Authentication, account management, a database, live administration actions, and external approval adapters are explicitly out of scope.

## 3. Roles and capability model

The canonical role definitions are in `governance/portal-policy.json`. Access is deny-by-default. A role receives only explicitly listed capabilities; unknown roles, unknown capabilities, and wildcard permissions are denied.

| Role | Scope | Permitted work |
| --- | --- | --- |
| Public viewer | Global | Read public portal content |
| Contributor | Global | Propose changes and read own contribution status |
| Technical reviewer | Global | Read contributions, comment, and recommend technical changes |
| Steward administrator | Global | Triage contributions, manage repository operations, publish technical documentation, and read/export technical audit metadata |
| Institution maintainer | One assigned institution | Read, propose, and maintain that institution's extension only |
| Auditor | Global, read-only | Read and export available audit metadata |

The model intentionally does not define a government approver role. A technical reviewer or steward administrator cannot ratify a national standard, authorize an official identity asset, approve government policy, or finalize an institutional application.

Repository merge rights remain governed by GitHub branch protection and repository permissions. The policy contract does not replace the identity provider or platform authorization layer. Before a production portal is built, role assignment, authentication assurance, session security, recovery, revocation, and separation-of-duties controls require a dedicated security review.

## 4. Institutional isolation

Institution maintainers are bound to a single institution identifier. The capability check permits an institution-scoped action only when the authenticated actor's institution identifier exactly matches the target resource's institution identifier.

- No wildcard institution scope is supported.
- Missing actor or resource institution identifiers result in denial.
- One institution's extension cannot change protected national Core tokens or another institution's extension.
- Cross-institution support requires a separately reviewed and explicitly authorized operational role; it is not implied by steward administration.

The current policy module provides a small reference capability check for tests and future integration. It is not a production authorization middleware.

## 5. Audit event contract

The schema at `governance/audit-event.schema.json` defines a metadata-only event envelope:

- Unique event and request identifiers.
- UTC timestamp.
- Actor identifier, actor type, and role identifier.
- Namespaced action and resource identifier.
- Explicit global or institution scope.
- Outcome: success, denied, or failed.
- Optional correlation identifier and short reason.

Events must not contain arbitrary payloads, citizen records, identity documents, access tokens, secrets, or unnecessary personal data. The closed schema rejects unknown fields to reduce accidental data collection.

The contract describes append-only event semantics, but **persistent storage, tamper-evident chaining, retention enforcement, export authorization, and operational monitoring are not implemented**. No claim of immutable audit storage is made. Retention and deletion periods must be established by an authorized legal and privacy policy before a production audit service is enabled.

## 6. Future external approval integration

External approval is disabled in `governance/portal-policy.json`; no issuer or provider is configured.

A future adapter may accept an externally issued decision envelope only after a duly authorized body is formally identified. The envelope must carry:

1. The authority identifier and decision identifier.
2. The decision value and issue/expiry timestamps.
3. A stable evidence reference.
4. A verifiable digital signature and key identifier.
5. The institution and subject scope to which the decision applies.

An adapter must verify issuer authorization, signature validity, expiry, scope, and revocation status. A missing or unverifiable element must fail closed. The portal may display the verified evidence and its provenance; it must not substitute its own decision or convert a technical recommendation into governmental approval.

No endpoint, credential, key, network call, or live approval action is included in this foundation.

## 7. Contribution and review lifecycle

The intended technical workflow is:

1. A contributor opens an issue or pull request and identifies the affected package, pattern, or institutional extension.
2. Automated checks validate formatting, tests, token integrity, accessibility rules, compatibility metadata, and governance policy.
3. A technical reviewer records findings and a recommendation.
4. A repository maintainer merges changes only under GitHub branch protection and review policy.
5. Published documentation and package versions retain traceability to their source changes.
6. Any proposal requiring national authority or official identity rights is held as a proposal until written authorization is recorded through an independently verified process.

A technical merge means only that repository maintainers accepted a technical change. It does not mean a government body adopted or ratified it.

## 8. Arabic, accessibility, and responsive requirements

The documentation portal remains Arabic-first, with Arabic RTL and English LTR article rendering. Governance records use locale-neutral identifiers and UTC timestamps; user-facing timestamps must be localized at the presentation layer without changing the stored instant.

The current governance contribution adds no authenticated controls or new interactive portal widgets. It reuses the existing responsive documentation article template and semantic document structure. Automated portal build tests verify that the governance article is generated and indexed. Existing Storybook Chromium checks cover the shared component explorer, not a complete audit of every future governance workflow. Human keyboard, screen-reader, zoom, and mobile review remain required before a live administration interface is launched.

## 9. Security and privacy gates before production

A production administration portal must not launch until the following are separately designed and reviewed:

- Approved identity provider, MFA requirements, account lifecycle, session controls, and role assignment.
- Threat model, authorization tests, tenant-isolation tests, and separation of duties.
- Audit persistence, integrity protection, retention, export controls, monitoring, and incident response.
- Data classification, privacy assessment, lawful basis, and data minimization.
- External authority designation, decision verification keys, revocation process, and approval adapter security.
- Accessible and responsive browser testing, including Arabic RTL and English LTR.

## 10. Current implementation status

| Capability | Status |
| --- | --- |
| Portal scope and role model | Defined |
| Deny-by-default capability reference check | Implemented and tested |
| Institution-bound capability check | Implemented and tested |
| Audit event schema and validator | Defined and tested |
| Reserved governmental capabilities | Explicitly denied by policy validation |
| External approval adapter | Disabled; contract only |
| Persistent audit database | Not implemented |
| Authenticated administration UI | Not implemented |
| Government authorization or endorsement | Not claimed |

This document and its machine-readable contracts are technical project artifacts maintained by Momken as steward. They are not an official national policy or a governmental endorsement.
