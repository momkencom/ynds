# YNDS Persistent Audit and Session Storage

**Status:** PostgreSQL adapter and migrations implemented; production database activation remains gated.

## Stored data

| Store | Persisted fields | Explicitly excluded |
|---|---|---|
| Sessions | Hashed session ID, subject reference, tenant, allowlisted roles, explicit tenant assignments, issue/expiry/revocation times, MFA assurance | Passwords, ID tokens, access tokens, refresh tokens |
| OIDC transactions | Hashed state, encrypted transaction payload, expiry and one-time consumption time | Plaintext code verifier or nonce at rest |
| Audit events | Schema-defined metadata, tenant sequence, previous hash, event hash, UTC creation time | Request/response bodies, citizen records, identity documents, secrets, arbitrary payloads |
| Retention policy | Tenant, proposed retention days, approval state, approver reference and dates | Automatic deletion without approval |

## Tenant isolation and trust boundary

- Tenant-bound session writes set `app.tenant_id` inside the same database transaction.
- Session IDs are stored as SHA-256 hashes; the temporary session lookup context is cleared before the database function returns.
- Audit reads require transaction-local tenant context and PostgreSQL RLS.
- Audit append and subject-wide session revocation verify that the database tenant context matches the requested tenant.
- The runtime database login must not own protected tables, be superuser, or have `BYPASSRLS`.

**Security qualification:** the current tenant context uses a transaction-local PostgreSQL custom setting populated by the trusted backend adapter. RLS protects against omitted tenant predicates and ordinary query mistakes, but it is not a cryptographic boundary against a compromised application process or arbitrary SQL running under the same database role. Keep the DB credential private to the backend, prohibit user-supplied SQL, use parameterized queries, separate migration/runtime roles, and review whether stronger per-tenant credentials or signed context are required before real institutional data.

## Append-only and tamper evidence

Each tenant has a monotonically increasing sequence and SHA-256 chain. The append function takes a tenant-scoped advisory transaction lock, creates the next canonical envelope, computes the event hash, inserts the event, and advances the chain head atomically.

UPDATE/DELETE triggers reject event mutation and the application role is not granted those privileges. A verifier recomputes hashes and sequence continuity. This is tamper-evident operational storage, not absolute immutability against database superusers or infrastructure administrators. Independent backups and post-restore verification remain mandatory.

## Authorized audit export

`createAuditExportService` requires an injected authorization callback and the `audit:export` capability. It:

- Accepts only a trusted actor reference, target tenant, UUID request/export IDs, UTC half-open time interval and optional non-sensitive reason code.
- Enforces a maximum 31-day interval and 100 rows.
- Uses parameterized SQL with tenant RLS and explicit time bounds.
- Denies by default when authorization is absent, false, or unavailable.
- Records successful and denied export decisions as metadata-only audit events in the actor's own audit scope.
- Returns records in sequence order and a SHA-256 manifest digest with the export audit sequence/hash.

The digest detects accidental or subsequent content changes when independently recomputed; it is not a digital signature and does not prove who issued the export. The export API returns only the existing metadata-only event schema. It must not be used to export citizen or identity records.

## On-demand persistence health

`createPersistenceHealthService` requires `audit:read` authorization for each requested tenant, pings the database, and verifies each tenant chain. It returns only status codes, tenant references, check time and the explicit `approval-required` retention status. It does not expose connection strings, event bodies, credentials, or infrastructure details. It is an on-demand check, not a monitoring/alerting service.

## Retention and legal controls

The migration creates retention-policy metadata with draft/review/approved/suspended states. No purge or scheduled deletion function is included. Before retention can be activated, an authorized institutional/legal/privacy policy owner must approve retention periods, archival, legal holds and deletion criteria. Audit events must not be deleted merely because a session expires.

## Migration and operations

- Apply migrations using a controlled migration identity; use a distinct least-privilege runtime login.
- CI validates PostgreSQL 17 migrations and synthetic security assertions.
- Use TLS, private networking, managed secrets, encrypted backups, tested restore procedures, connection limits, monitoring and alerting.
- Keep migration execution separate from application startup.
- After restore, verify every tenant's audit chain and record evidence in an independent operational channel.
- Follow `PERSISTENCE_OPERATIONS_RUNBOOK.md` before any production activation.

## Current limits

No production database or credentials are configured. The package accepts an injected node-postgres compatible pool and does not bundle the driver. OIDC encryption keys, production key management, approved retention policy, backup/restore evidence, live monitoring and incident response remain separate operational gates.
