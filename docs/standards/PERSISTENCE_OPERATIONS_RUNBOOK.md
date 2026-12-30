# PostgreSQL Persistence Operations Runbook

**Status:** Operational procedure template. No production database, backup destination, alerting provider, or credentials are configured by this repository.

## 1. Operating principles

- Keep the runtime database credential private to the backend; never place secrets in GitHub Pages, source files, workflow logs, command arguments, or exported reports.
- Use separate migration-owner and least-privilege runtime roles. Runtime roles must not own protected tables, be superusers, or have `BYPASSRLS`.
- Use TLS and private networking. Store credentials in an approved secret manager or a protected PostgreSQL service file with restrictive file permissions.
- Treat the audit chain as tamper-evident, not absolutely immutable against database superusers or infrastructure administrators.
- Do not enable automatic audit deletion. Retention and legal holds require written approval from an authorized institutional/legal/privacy owner.

## 2. Backup procedure

1. Confirm the approved backup window, target database, PostgreSQL major version, storage destination, encryption key reference, and authorized operator.
2. Confirm there is no active incident or unresolved chain-integrity alert.
3. Create a custom-format logical backup using the managed connection environment; do not put credentials in the command line:

```sh
umask 077
export PGHOST="$APPROVED_PGHOST"
export PGPORT="$APPROVED_PGPORT"
export PGDATABASE="$APPROVED_PGDATABASE"
export PGUSER="$APPROVED_BACKUP_USER"
pg_dump --format=custom --no-owner --no-privileges --file="$BACKUP_DIR/ynds-$(date -u +%Y%m%dT%H%M%SZ).dump"
sha256sum "$BACKUP_DIR"/ynds-*.dump
```

4. Encrypt the backup using the institution's approved KMS or backup encryption service before transfer/storage.
5. Copy it to an access-controlled, separately administered backup destination with object versioning/immutability where available.
6. Record only backup reference, checksum, timestamp, database version, operator reference and result in the approved operational record. Do not place secrets or customer data in the record.
7. Apply backup retention only under an approved legal/privacy retention policy. The YNDS application does not decide the period.

## 3. Restore rehearsal

Restore into an isolated recovery environment first. Never overwrite production as part of a rehearsal.

1. Verify backup checksum and encryption metadata before restore.
2. Confirm compatible PostgreSQL major version and required extensions, including `pgcrypto`.
3. Provision owner and runtime roles through the controlled infrastructure process; do not reuse application credentials as migration credentials.
4. Restore the backup into a fresh isolated database using the approved role/ownership mapping.
5. Verify protected tables, triggers, grants, RLS and `FORCE ROW LEVEL SECURITY` settings. Confirm the runtime role is not table owner, superuser or `BYPASSRLS`.
6. Enumerate tenant identifiers through the controlled recovery operator and verify each chain using `ynds.verify_governance_audit_chain(tenant_id)` in the isolated environment.
7. Compare tenant sequence heads with the independent backup/operational record. Investigate any gap or mismatch before declaring recovery successful.
8. Run synthetic session, OIDC transaction, append, read, export-denial and export-authorization checks. Do not use production citizen records.
9. Record restore duration, database version, backup reference, chain verification results, test results, operator and unresolved issues.
10. Destroy the rehearsal environment and its temporary credentials under the approved disposal process.

## 4. Monitoring and alert signals

The repository provides an on-demand `createPersistenceHealthService`; it is not a continuous monitoring agent. A production host should separately monitor and alert on:

- Database reachability, connection saturation, transaction failures and storage capacity.
- Backup age, backup job failure, checksum mismatch and restore-rehearsal age.
- Audit-chain verification failure, unexpected sequence gaps and append failures.
- Repeated denied audit exports, unusual export volume, and authorization-service errors.
- OIDC transaction expiry/consumption anomalies and session-revocation failures.
- Runtime credential rotation age and unexpected database role/grant changes.

Alerts must contain status codes, opaque resource references and correlation IDs only. Do not include event bodies, secrets, tokens or personal data.

## 5. Audit export controls

- Require the `audit:export` capability from the host's trusted authorization service.
- Limit exports to 100 records and at most 31 days per request.
- Keep the target tenant bound through PostgreSQL RLS and parameterized time filters.
- Record success and denial as metadata-only audit events in the actor's own audit scope.
- Recompute the manifest SHA-256 digest after transfer. The digest is an integrity checksum, not a digital signature or proof of issuer identity.
- Deliver exports only through a separately authenticated, encrypted channel approved by the institution. Do not publish exports to GitHub Pages or public repositories.

## 6. Incident response

For suspected credential compromise, cross-tenant exposure, audit-chain failure, unauthorized export, or backup tampering:

1. Declare an incident and preserve timestamps, correlation IDs and affected opaque tenant references.
2. Disable the affected export capability or isolate the affected application/database credential through the host's incident controls.
3. Preserve a forensic snapshot and relevant database/service logs in a restricted evidence store. Do not update or delete audit rows.
4. Rotate affected runtime, migration and KMS credentials using the approved secret-management process; revoke sessions where appropriate.
5. Verify tenant boundaries and audit chains in an isolated environment. Do not use a compromised runtime role for verification.
6. Determine whether exports or data were accessed; notify the authorized institutional incident/privacy owner through the approved channel.
7. Restore only from a verified backup after the incident lead approves recovery. Re-run chain verification and synthetic security tests.
8. Record root cause, impact, containment, recovery evidence and corrective actions without copying personal data into public issues.

## 7. Retention and legal holds

The database stores retention-policy metadata, but no purge or scheduled deletion function is provided. Before any retention or archival job is designed, the authorized policy owner must approve the legal basis, retention period, event classes, archival controls, legal-hold process, deletion criteria, and evidence requirements. A legal hold must suspend any future purge process. No operator may infer approval from a draft policy row.

## 8. Production activation gate

Production activation remains blocked until an institution approves the hosting and data-processing scope, the threat model and tenant-context trust boundary are reviewed, backup/restore is rehearsed, monitoring and incident response are operational, retention/legal policy is approved, credentials and keys are managed outside the repository, and the authorized system owner signs off. This runbook is not evidence that those controls are currently deployed.
