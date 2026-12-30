# ADR 0007: Authorized audit export and operational health checks

- **Status:** Accepted for implementation
- **Date:** 2026-12-30

## Context

YNDS has PostgreSQL-backed tenant-scoped audit storage and a tamper-evident hash chain. The remaining application boundary needs controlled export, explicit capability authorization, and safe health visibility without disclosing event payloads or infrastructure secrets.

## Decision

1. Expose audit export through an injected authorization callback requiring `audit:export`; do not hard-code role names in persistence.
2. Require a trusted actor context and actor-owned audit scope for recording the export decision.
3. Bound each export to 100 records and 31 days, using UTC half-open time filters and parameterized tenant-scoped queries.
4. Record successful, denied and failed export decisions as metadata-only audit events.
5. Return records in sequence order with a SHA-256 manifest digest and the sequence/hash of the export audit event. The digest is not a digital signature.
6. Expose on-demand health checks requiring `audit:read`; return only connection and chain status codes, tenant references and timestamps.
7. Keep retention policy in an approval-required state. Do not add purge or scheduled deletion until an authorized legal/privacy owner approves a policy.
8. Document backup/restore, monitoring and incident procedures, but do not claim they are deployed or operationally evidenced.

## Consequences

- Export is denied if the authorization callback is missing, false or unavailable.
- Cross-tenant reads remain subject to PostgreSQL RLS and the host authorization decision.
- A denied cross-tenant request is recorded in the actor's own audit scope, not the target tenant's chain.
- Health checks do not constitute continuous monitoring or alerting.
- Production activation remains gated on host-level credential isolation, threat-model review, approved retention, tested recovery, monitoring and incident readiness.
