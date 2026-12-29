# YNDS Persistent Audit and Session Storage

**Status:** PostgreSQL 17 adapter and migration foundation implemented; production database activation remains gated.

## 1. Stored data

| Store | Persisted fields | Explicitly excluded |
| --- | --- | --- |
| Sessions | Hashed session ID, subject reference, tenant, allowlisted roles, explicit tenant assignments, issue/expiry/revocation times, MFA assurance | Passwords, ID tokens, access tokens, refresh tokens |
| OIDC transactions | Hashed state, encrypted transaction payload, expiry and one-time consumption time | Plaintext code verifier or nonce at rest |
| Audit events | Existing schema-defined metadata, tenant sequence, previous hash, event hash, UTC creation time | Request/response bodies, citizen records, identity documents, secrets, arbitrary payloads |
| Retention policy | Tenant, proposed retention days, approval status, approver reference and dates | Automatic deletion rules without approval |

## 2. Tenant isolation and trust boundary

- Every tenant-bound session insert sets `app.tenant_id` inside the same database transaction.
- Session identifiers are stored as SHA-256 hashes; lookup uses a short-lived transaction-local `app.session_id` override that is cleared before the database function returns.
- Session reads are constrained by either the active tenant or the exact hashed bearer session ID; the temporary session override cannot leak into later statements in the transaction.
- Audit reads are protected by PostgreSQL RLS and require a transaction-local `app.tenant_id`.
- Audit appends and subject-wide session revocation verify that the database tenant context matches the requested tenant.
- The technical steward receives no wildcard cross-tenant database access.
- Application database logins must not own protected tables, be superusers, or have `BYPASSRLS`.

**Security qualification:** the tenant context currently uses a transaction-local PostgreSQL custom setting populated by the trusted backend adapter. RLS therefore protects against accidentally omitted tenant predicates and ordinary query mistakes, but a compromised application process or SQL injection executing arbitrary statements with the same database role could set that custom setting to another tenant. This is not a cryptographic tenant identity boundary. Production must keep the database credential private to the backend, prohibit user-supplied SQL, use parameterized queries, isolate migration and runtime roles, and review whether the institutional threat model requires stronger per-tenant database credentials or a signed tenant-context mechanism before real institutional data is enabled.

## 3. Append-only and tamper evidence

Each tenant has its own monotonically increasing sequence and SHA-256 chain. The append function takes a tenant-scoped advisory transaction lock, locks the chain head, builds a canonical JSONB envelope from tenant, sequence, previous hash and event, computes the new hash, inserts the event, and advances the head atomically.

A verifier recomputes every hash and checks sequence continuity and the stored head. UPDATE/DELETE triggers reject event mutation; the application role is not granted UPDATE/DELETE. This is tamper-evident operational storage, not an absolute guarantee against database superusers or infrastructure administrators. Independent backups and post-restore verification remain mandatory.

## 4. OIDC transaction confidentiality and replay protection

The PostgreSQL transaction adapter requires caller-provided authenticated encryption functions. It stores only a SHA-256 state hash and ciphertext. A database function atomically changes `consumed_at` and returns the ciphertext only when the state is unconsumed and unexpired. Concurrent callback attempts cannot both consume the same transaction. Key management and rotation belong to the host secret-management/KMS environment.

## 5. Retention and legal controls

The migration creates a retention-policy table with `draft`, `pending-review`, `approved`, and `suspended` states. No purge or scheduled deletion function is included. Before retention can be activated, the responsible institutional/legal policy owner must approve retention periods, archival, legal holds, and deletion criteria. Audit events must not be deleted merely because a session expires.

## 6. Migration and operations

- Apply migrations using a controlled migration identity; application runtime uses a separate least-privilege login granted membership in `ynds_app_role`.
- Use PostgreSQL 17 in CI; validate supported production versions before deployment.
- Use TLS, private networking, managed secrets, encrypted backups, tested restore procedures, connection limits, monitoring and alerting.
- Keep migration execution separate from application startup.
- After restore, verify per-tenant audit chains and record verification evidence in an independent operational channel.

## 7. Current limits

No production database or credentials are configured. The package accepts an injected node-postgres compatible pool and does not bundle the driver. The PostgreSQL CI workflow applies all ordered migrations and executes synthetic SQL security assertions. Provider-specific OIDC verification, production key management, approved retention policy, and operational deployment remain separate gates.
