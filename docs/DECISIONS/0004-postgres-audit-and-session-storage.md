# ADR 0004: PostgreSQL persistence for sessions and governance audit

- **Status:** Accepted for Phase 3 implementation
- **Date:** 2026-12-30
- **Database target:** PostgreSQL 17 for CI; production version must be validated before deployment

## Context

Phase 2 introduced provider-neutral OIDC orchestration and a server-side session contract. Governance audit events already have a metadata-only JSON Schema. The system needs durable sessions, one-time OIDC transaction storage, and a tenant-isolated audit trail without storing credentials or citizen data.

## Decision

1. Use PostgreSQL for operational session, OIDC transaction, and audit persistence.
2. Keep adapters driver-neutral and accept an injected node-postgres compatible pool; do not force a runtime driver dependency into the shared package.
3. Hash opaque session IDs and OIDC state before indexing; encrypt OIDC transaction payloads using caller-provided authenticated encryption and managed keys.
4. Enforce tenant scope in PostgreSQL with transaction-local tenant context and row-level security.
5. Store only schema-defined audit metadata. Reject arbitrary fields and free-form reason text both in the application adapter and at the database insert boundary.
6. Serialize per-tenant audit appends with an advisory transaction lock and maintain a SHA-256 hash chain.
7. Reject audit UPDATE/DELETE with a database trigger and withhold those privileges from the application role.
8. Record retention policy proposals as draft metadata; do not implement purge until the responsible policy owner approves the retention/legal basis.
9. Use a distinct non-owner application role; the runtime login must not own protected tables, be superuser, or have `BYPASSRLS`.

## Consequences and limitations

- The persistence package remains independent of a specific `pg` driver version.
- Host applications must supply a secure pool, transaction adapter, and KMS-backed OIDC payload seal/open functions.
- The current custom-setting tenant context is trusted-backend context, not a cryptographic identity proof. RLS catches missing tenant predicates, but a compromised application process or arbitrary SQL running with the same DB role can change the custom setting. Parameterized SQL, backend-only credentials, and a threat-model review are mandatory; stronger per-tenant DB credentials or signed context may be required before production citizen/institutional data.
- Hash chaining and triggers provide tamper evidence, not absolute immutability against database superusers or infrastructure owners.
- Database migrations and synthetic PostgreSQL integration checks are part of CI.
- Production activation still requires approved hosting, secrets, backup/restore evidence, and a retention policy owner.

## Rejected alternatives

- **JSON files or browser storage:** rejected because they cannot provide durable transactional persistence or tenant isolation.
- **Application-only tenant filters:** rejected because a missed query could expose another institution's records.
- **Mutable audit rows:** rejected because governance history requires append-only operational semantics.
- **Unencrypted OIDC transaction payloads:** rejected because the code verifier and nonce must not be stored in plaintext.
- **Automatic retention purge:** deferred pending a formally approved institutional/legal retention policy.
