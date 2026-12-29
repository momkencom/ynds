import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const migration = await readFile(new URL("../../../db/migrations/0001_governance_persistence.sql", import.meta.url), "utf8");
const sessionGrant = await readFile(new URL("../../../db/migrations/0002_session_read_grant.sql", import.meta.url), "utf8");
const sessionContextFix = await readFile(new URL("../../../db/migrations/0003_clear_session_context.sql", import.meta.url), "utf8");
const integration = await readFile(new URL("../../../db/tests/postgres.integration.sql", import.meta.url), "utf8");

test("PostgreSQL migrations include sessions, one-time OIDC transactions, audit chain and retention metadata", () => {
  for (const fragment of [
    "governance_sessions", "oidc_login_transactions", "governance_audit_events", "audit_chain_heads", "audit_retention_policies",
    "consume_oidc_transaction", "append_governance_audit_event", "verify_governance_audit_chain", "pg_advisory_xact_lock", "digest(",
    "ENABLE ROW LEVEL SECURITY", "FORCE ROW LEVEL SECURITY", "reject_audit_mutation"
  ]) assert.ok(migration.includes(fragment), `missing migration fragment: ${fragment}`);
  assert.match(sessionGrant, /GRANT SELECT ON ynds\.governance_sessions TO ynds_app_role/u);
  assert.equal((sessionContextFix.match(/set_config\('app\.session_id', '', true\)/gu) ?? []).length, 2);
});

test("PostgreSQL integration script covers replay, tenant isolation, append-only and chain verification", () => {
  for (const fragment of [
    "consume_oidc_transaction", "DEMO-A", "DEMO-B", "append_governance_audit_event", "verify_governance_audit_chain",
    "UPDATE ynds.governance_audit_events", "DELETE FROM ynds.governance_audit_events", "get_governance_session", "revoke_governance_session"
  ]) assert.ok(integration.includes(fragment), `missing integration assertion: ${fragment}`);
});
