import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createAuditExportService, createPersistenceHealthService, createPostgresAuditStore } from "../src/index.mjs";
const actor = { id: "auditor-01", type: "human", roleId: "auditor", auditScopeTenantId: "DEMO-A" };
const request = { actor, tenantId: "DEMO-A", from: "2026-12-01T00:00:00Z", to: "2026-12-30T00:00:00Z", limit: 10, exportId: "11111111-1111-4111-8111-111111111111", requestId: "22222222-2222-4222-8222-222222222222" };
const rows = [{ event: { eventId: "event-2" }, sequence: 2, event_hash: "b".repeat(64), created_at: new Date("2026-12-20T00:00:00Z") }, { event: { eventId: "event-1" }, sequence: 1, event_hash: "a".repeat(64), created_at: new Date("2026-12-10T00:00:00Z") }];
test("authorized audit export is tenant-scoped, time-bounded, ordered, hashed, and itself audited", async () => {
  const calls = []; const auditStore = { async list(input) { calls.push({ type: "list", input }); return rows; }, async append(input) { calls.push({ type: "append", input }); return { sequence: 3, eventHash: "c".repeat(64) }; } };
  const service = createAuditExportService({ auditStore, authorize: async (_actor, capability, context) => { assert.equal(capability, "audit:export"); assert.equal(context.tenantId, "DEMO-A"); return true; }, clock: () => Date.parse("2026-12-30T00:00:00Z"), idFactory: () => "33333333-3333-4333-8333-333333333333" });
  const result = await service.export(request); assert.deepEqual(calls[0], { type: "list", input: { tenantId: "DEMO-A", from: request.from, to: request.to, limit: 10 } });
  assert.deepEqual(result.events.map((item) => item.sequence), [1, 2]); assert.equal(result.manifest.sha256, createHash("sha256").update(JSON.stringify(result.events)).digest("hex"));
  assert.equal(result.manifest.recordCount, 2); assert.equal(result.manifest.exportAuditSequence, 3); assert.equal(calls[1].input.tenantId, "DEMO-A"); assert.equal(calls[1].input.event.action, "audit:export"); assert.equal(calls[1].input.event.outcome, "success");
});
test("missing capability denies export and records denial in the actor's own audit scope", async () => {
  let listed = false; let deniedEvent; const auditStore = { async list() { listed = true; return rows; }, async append(input) { deniedEvent = input; return { sequence: 4, eventHash: "d".repeat(64) }; } };
  const service = createAuditExportService({ auditStore, authorize: async () => false, clock: () => Date.parse("2026-12-30T00:00:00Z"), idFactory: () => "33333333-3333-4333-8333-333333333333" });
  await assert.rejects(service.export({ ...request, tenantId: "DEMO-B" }), { code: "not_authorized" }); assert.equal(listed, false); assert.equal(deniedEvent.tenantId, "DEMO-A");
  assert.deepEqual(deniedEvent.event.scope, { kind: "institution", institutionId: "DEMO-A" }); assert.equal(deniedEvent.event.outcome, "denied"); assert.equal(deniedEvent.event.reason, "capability_denied");
});
test("authorization service failure is fail-closed and recorded as a denial", async () => {
  let recorded; const service = createAuditExportService({ auditStore: { async list() { throw new Error("must not read"); }, async append(input) { recorded = input; return { sequence: 1, eventHash: "e".repeat(64) }; } }, authorize: async () => { throw new Error("auth unavailable"); }, clock: () => Date.parse("2026-12-30T00:00:00Z"), idFactory: () => "33333333-3333-4333-8333-333333333333" });
  await assert.rejects(service.export(request), { code: "authorization_unavailable" }); assert.equal(recorded.event.outcome, "denied");
});
test("export bounds reject future, reversed, overlong, oversized, and malformed requests", async () => {
  const service = createAuditExportService({ auditStore: { async list() { return []; }, async append() { return { sequence: 1, eventHash: "a".repeat(64) }; } }, authorize: async () => true, clock: () => Date.parse("2026-12-30T00:00:00Z"), idFactory: () => "33333333-3333-4333-8333-333333333333" });
  await assert.rejects(service.export({ ...request, to: "2026-12-31T00:00:00Z" }), /range/u); await assert.rejects(service.export({ ...request, from: request.to }), /range/u); await assert.rejects(service.export({ ...request, from: "2026-10-01T00:00:00Z" }), /range/u); await assert.rejects(service.export({ ...request, limit: 101 }), /limit/u); await assert.rejects(service.export({ ...request, payload: "must-not-be-accepted" }), /unsupported fields/u);
});
test("audit list binds UTC time filters as parameters", async () => {
  const calls = []; const db = { async transaction(work) { return work({ async query(sql, params) { calls.push({ sql, params }); if (sql.includes("FROM ynds.governance_audit_events")) return { rows, rowCount: 2 }; return { rows: [], rowCount: 1 }; } }); }, async query() { return { rows: [], rowCount: 0 }; } };
  const store = createPostgresAuditStore({ db }); await store.list({ tenantId: "DEMO-A", from: request.from, to: request.to, limit: 10 }); const query = calls.at(-1);
  assert.match(query.sql, /created_at >= \$1::timestamptz/u); assert.match(query.sql, /created_at < \$2::timestamptz/u); assert.deepEqual(query.params, [new Date(request.from), new Date(request.to), 10]);
});
test("health check returns status-only data and requires audit:read capability", async () => {
  const calls = []; const service = createPersistenceHealthService({ db: { async query(sql) { calls.push(sql); return { rows: [{ healthy: 1 }], rowCount: 1 }; } }, auditStore: { async verifyChain({ tenantId }) { calls.push(tenantId); return true; } }, authorize: async (_actor, capability) => capability === "audit:read", clock: () => Date.parse("2026-12-30T00:00:00Z") });
  const report = await service.check({ actor: { id: "auditor-01", type: "human", roleId: "auditor" }, tenantIds: ["DEMO-A"] }); assert.equal(report.status, "healthy"); assert.equal(report.databaseStatus, "reachable"); assert.deepEqual(report.auditChains, [{ tenantReference: "DEMO-A", status: "valid" }]);
  assert.equal(report.retentionPolicyStatus, "approval-required"); assert.equal(Object.hasOwn(report, "connectionString"), false); assert.equal(Object.hasOwn(report, "events"), false);
});
test("health check denies before touching the database and reports degraded chain status", async () => {
  let queried = false; const denied = createPersistenceHealthService({ db: { async query() { queried = true; return { rows: [], rowCount: 0 }; } }, auditStore: { async verifyChain() { return false; } }, authorize: async () => false, clock: () => Date.parse("2026-12-30T00:00:00Z") });
  const deniedReport = await denied.check({ actor: { id: "auditor-01", type: "human", roleId: "auditor" }, tenantIds: ["DEMO-A"] }); assert.equal(deniedReport.status, "blocked"); assert.equal(queried, false);
  const degraded = createPersistenceHealthService({ db: { async query() { return { rows: [{ healthy: 1 }], rowCount: 1 }; } }, auditStore: { async verifyChain() { return false; } }, authorize: async () => true, clock: () => Date.parse("2026-12-30T00:00:00Z") });
  assert.equal((await degraded.check({ actor: { id: "auditor-01", type: "human", roleId: "auditor" }, tenantIds: ["DEMO-A"] })).status, "degraded");
});
