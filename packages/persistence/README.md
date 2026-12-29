# @ynds/persistence

PostgreSQL adapters for YNDS authentication sessions, OIDC login transactions, and metadata-only governance audit events.

## Adapters

- `createPgDatabase(pool)` wraps a node-postgres compatible pool with parameterized query access and explicit `BEGIN` / `COMMIT` / `ROLLBACK` handling.
- `createPostgresSessionStore({ db })` implements the YNDS `SessionStore` contract. Session identifiers are stored as SHA-256 hashes; tenant context is set inside each transaction.
- `createPostgresOidcTransactionStore({ db, seal, open })` encrypts the one-time OIDC transaction payload before persistence and atomically consumes state through a database function. Supply authenticated encryption backed by a managed key; no default key or cipher is embedded here.
- `createPostgresAuditStore({ db })` validates the existing audit-event schema, appends tenant-scoped events, lists authorized tenant events, and verifies the per-tenant hash chain.

## Database setup

Apply `db/migrations/0001_governance_persistence.sql` using a controlled migration identity. The migration creates `ynds_owner` and `ynds_app_role` NOLOGIN roles. The application database login should be granted membership in `ynds_app_role`; it must not own the schema or tables and must not be a superuser or have `BYPASSRLS`.

Use TLS and a private database network in production. The injected pool must use a least-privilege login. Never interpolate values into SQL; adapters use parameter placeholders.

## Audit semantics

Audit events are metadata-only and must conform to `governance/audit-event.schema.json`. The adapter applies a stricter reason-code/opaque-identifier policy to avoid storing arbitrary text or contact data. Each tenant has an independent sequence and SHA-256 hash chain. PostgreSQL row-level security binds reads/writes to `app.tenant_id`; an append function serializes sequence allocation with an advisory transaction lock. UPDATE/DELETE are rejected by a trigger and are not granted to the application role.

This is tamper-evident storage, not absolute immutability against database superusers, infrastructure owners, trigger disabling, or direct storage manipulation. Preserve independent backups and verify chains after restore.

## Retention and deletion

The migration creates retention-policy metadata in `draft` state. No purge function, scheduled deletion, or automatic expiry cleanup is enabled. A designated policy owner must approve retention periods, legal holds, archival, and deletion rules before any purge mechanism is implemented.

## Operational limitations

- This package does not bundle the `pg` driver; pass a compatible pool from the host application.
- The OIDC transaction store requires caller-provided authenticated encryption (`seal`/`open`) and managed key rotation.
- Database integration tests run against synthetic data only.
- Production activation still requires a separately approved database environment, credentials, backup/restore evidence, monitoring, and retention policy approval.
