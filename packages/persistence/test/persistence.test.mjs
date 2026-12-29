import test from "node:test";
import assert from "node:assert/strict";
import { createPgDatabase, createPostgresAuditStore, createPostgresOidcTransactionStore, createPostgresSessionStore } from "../src/index.mjs";
import { validateAuditEvent } from "../src/audit-validation.mjs";

const event = (scope = { kind: "institution", institutionId: "DEMO-A" }) => ({
  eventId: "11111111-1111-4111-8111-111111111111",
  occurredAt: "2026-12-30T10:00:00Z",
  actor: { id: "subject-1", type: "human", roleId: "contributor" },
  action: "contribution:submit",
  resource: { type: "contribution", id: "REQ-001" },
  scope,
  outcome: "success",
  requestId: "22222222-2222-4222-8222-222222222222",
  correlationId: "33333333-3333-4333-8333-333333333333",
  reason: "submission_accepted"
});

test("PostgreSQL transaction adapter commits and always releases its client", async () => {
  const calls = [];
  let released = false;
  const client = { async query(sql, params) { calls.push({ sql, params }); return { rows: [], rowCount: 0 }; }, release() { released = true; } };
  const pool = { async query(sql, params) { calls.push({ sql, params }); return { rows: [], rowCount: 0 }; }, async connect() { return client; } };
  const db = createPgDatabase(pool);
  assert.equal(await db.transaction(async (tx) => { await tx.query("SELECT $1", ["bound"]); return "committed"; }), "committed");
  assert.deepEqual(calls.map(({ sql }) => sql), ["BEGIN", "SELECT $1", "COMMIT"]);
  assert.deepEqual(calls[1].params, ["bound"]);
  assert.equal(released, true);
});

test("PostgreSQL transaction adapter rolls back failures and releases its client", async () => {
  const calls = [];
  let released = false;
  const client = { async query(sql) { calls.push(sql); return { rows: [], rowCount: 0 }; }, release() { released = true; } };
  const db = createPgDatabase({ async query() {}, async connect() { return client; } });
  await assert.rejects(db.transaction(async () => { throw new Error("forced failure"); }), /forced failure/u);
  assert.deepEqual(calls, ["BEGIN", "ROLLBACK"]);
  assert.equal(released, true);
});

test("audit event validator accepts the existing metadata-only contract", () => {
  assert.deepEqual(validateAuditEvent(event()), event());
  assert.deepEqual(validateAuditEvent(event({ kind: "global" })), event({ kind: "global" }));
});

test("audit event validator rejects unknown fields and sensitive or malformed values", () => {
  assert.throws(() => validateAuditEvent({ ...event(), payload: { requestBody: "secret" } }), /unknown field/u);
  assert.throws(() => validateAuditEvent({ ...event(), actor: { ...event().actor, id: "person@example.test" } }), /opaque identifier/u);
  assert.throws(() => validateAuditEvent({ ...event(), reason: "Bearer eyJhbGciOiJIUzI1NiJ9.token.signature" }), /reason code/u);
  assert.throws(() => validateAuditEvent({ ...event(), scope: { kind: "institution" } }), /institutionId/u);
});

test("PostgresSessionStore uses tenant-scoped transactions and parameterized queries", async () => {
  const calls = [];
  const db = {
    async transaction(work) { return work({ async query(sql, params) { calls.push({ sql, params }); return { rows: [], rowCount: 1 }; } }); },
    async query(sql, params) {
      calls.push({ sql, params });
      if (sql.includes("get_governance_session")) return { rows: [{ session_id: params[0], subject_id: "subject-1", tenant_id: "DEMO-A", roles: ["contributor"], allowed_tenant_ids: [], issued_at: new Date(1_000), expires_at: new Date(2_000), revoked_at: null, mfa_verified: false }], rowCount: 1 };
      if (sql.includes("revoke_governance_session")) return { rows: [{ revoked: true }], rowCount: 1 };
      if (sql.includes("revoke_subject_sessions")) return { rows: [{ revoked_count: 2 }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    }
  };
  const store = createPostgresSessionStore({ db });
  await store.create({ id: "session-1", subjectId: "subject-1", tenantId: "DEMO-A", roles: ["contributor"], allowedTenantIds: [], issuedAt: 1_000, expiresAt: 2_000, revokedAt: null, mfaVerified: false });
  const record = await store.getById("session-1");
  assert.equal(record.subjectId, "subject-1");
  assert.equal(record.tenantId, "DEMO-A");
  assert.equal(await store.revoke("session-1", 1_500), true);
  assert.equal(await store.revokeAllForSubject("subject-1", "DEMO-A", 1_600), 2);
  assert.match(calls[0].sql, /set_config\('app\.tenant_id'/u);
  assert.match(calls[1].sql, /INSERT INTO ynds\.governance_sessions/u);
  assert.deepEqual(calls[1].params.slice(1, 4), ["subject-1", "DEMO-A", ["contributor"]]);
  assert.ok(calls.every(({ sql }) => !/\$\{[^}]+\}/u.test(sql)));
});

test("PostgresOidcTransactionStore encrypts state payload and atomically consumes it once", async () => {
  const calls = [];
  let stored;
  const db = { async query(sql, params) {
    calls.push({ sql, params });
    if (sql.includes("store_oidc_transaction")) { stored = params[1]; return { rows: [], rowCount: 1 }; }
    if (sql.includes("consume_oidc_transaction")) {
      if (!stored) return { rows: [], rowCount: 0 };
      const payload_ciphertext = stored;
      stored = null;
      return { rows: [{ payload_ciphertext }], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  } };
  const store = createPostgresOidcTransactionStore({ db, clock: () => 1_000_000, ttlSeconds: 300, seal: async (value) => Buffer.from(JSON.stringify(value)), open: async (value) => JSON.parse(Buffer.from(value).toString("utf8")) });
  const transaction = { state: "a".repeat(43), nonce: "b".repeat(43), codeVerifier: "c".repeat(43), codeChallenge: "d".repeat(43), codeChallengeMethod: "S256" };
  await store.save(transaction);
  assert.equal(calls[0].sql.includes("store_oidc_transaction"), true);
  assert.deepEqual(await store.consume(transaction.state), transaction);
  assert.equal(await store.consume(transaction.state), null);
  assert.equal(calls[0].params[0], transaction.state);
  assert.ok(Buffer.isBuffer(calls[0].params[1]));
});

test("PostgresAuditStore binds institution scope, appends, lists, and verifies a tenant chain", async () => {
  const calls = [];
  const db = {
    async query() { return { rows: [], rowCount: 0 }; },
    async transaction(work) { return work({ async query(sql, params) {
      calls.push({ sql, params });
      if (sql.includes("verify_governance_audit_chain")) return { rows: [{ valid: true }], rowCount: 1 };
      if (sql.includes("append_governance_audit_event")) return { rows: [{ sequence: 1, event_hash: "hash-demo" }], rowCount: 1 };
      if (sql.includes("FROM ynds.governance_audit_events")) return { rows: [{ event: event(), sequence: 1, event_hash: "hash-demo" }], rowCount: 1 };
      return { rows: [], rowCount: 0 };
    } }); }
  };
  const store = createPostgresAuditStore({ db });
  const appended = await store.append({ tenantId: "DEMO-A", event: event() });
  assert.deepEqual(appended, { sequence: 1, eventHash: "hash-demo" });
  assert.equal((await store.list({ tenantId: "DEMO-A", limit: 20 })).length, 1);
  assert.equal(await store.verifyChain({ tenantId: "DEMO-A" }), true);
  assert.match(calls[0].sql, /set_config\('app\.tenant_id'/u);
  assert.match(calls[1].sql, /append_governance_audit_event/u);
  assert.deepEqual(calls[1].params, ["DEMO-A", JSON.stringify(event())]);
  await assert.rejects(store.append({ tenantId: "DEMO-B", event: event() }), /does not match event scope/u);
});
