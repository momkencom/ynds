const OPAQUE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/u;
function validTenant(value) { return value === "global" || (typeof value === "string" && OPAQUE.test(value)); }
function validActor(actor) { return actor && typeof actor === "object" && !Array.isArray(actor) && Object.keys(actor).every((key) => ["id", "type", "roleId"].includes(key)) && typeof actor.id === "string" && OPAQUE.test(actor.id) && typeof actor.roleId === "string" && OPAQUE.test(actor.roleId) && ["human", "service"].includes(actor.type); }
export function createPersistenceHealthService({ db, auditStore, authorize, clock = () => Date.now() } = {}) {
  if (typeof db?.query !== "function") throw new TypeError("A parameterized database adapter is required");
  if (typeof auditStore?.verifyChain !== "function") throw new TypeError("An audit chain verifier is required");
  if (typeof authorize !== "function") throw new TypeError("A fail-closed health-read authorizer is required");
  return Object.freeze({ async check({ actor, tenantIds } = {}) {
    const now = clock(); if (!Number.isFinite(now)) throw new TypeError("Health clock must return a finite timestamp");
    if (!validActor(actor) || !Array.isArray(tenantIds) || tenantIds.length < 1 || tenantIds.length > 10 || new Set(tenantIds).size !== tenantIds.length || tenantIds.some((tenantId) => !validTenant(tenantId))) throw new TypeError("A trusted actor and one to ten unique tenant identifiers are required");
    for (const tenantId of tenantIds) { try { if (await authorize(actor, "audit:read", { tenantId }) !== true) return Object.freeze({ schemaVersion: "1.0.0", status: "blocked", checkedAt: new Date(now).toISOString(), databaseStatus: "not-checked", auditChains: Object.freeze([]), retentionPolicyStatus: "approval-required" }); } catch { return Object.freeze({ schemaVersion: "1.0.0", status: "blocked", checkedAt: new Date(now).toISOString(), databaseStatus: "not-checked", auditChains: Object.freeze([]), retentionPolicyStatus: "approval-required" }); } }
    try { await db.query("SELECT 1 AS healthy"); } catch { return Object.freeze({ schemaVersion: "1.0.0", status: "unavailable", checkedAt: new Date(now).toISOString(), databaseStatus: "unreachable", auditChains: Object.freeze(tenantIds.map((tenantReference) => Object.freeze({ tenantReference, status: "not-checked" }))), retentionPolicyStatus: "approval-required" }); }
    const auditChains = [];
    for (const tenantReference of tenantIds) { try { auditChains.push(Object.freeze({ tenantReference, status: await auditStore.verifyChain({ tenantId: tenantReference }) === true ? "valid" : "invalid" })); } catch { auditChains.push(Object.freeze({ tenantReference, status: "unavailable" })); } }
    const status = auditChains.every((item) => item.status === "valid") ? "healthy" : "degraded";
    return Object.freeze({ schemaVersion: "1.0.0", status, checkedAt: new Date(now).toISOString(), databaseStatus: "reachable", auditChains: Object.freeze(auditChains), retentionPolicyStatus: "approval-required" });
  } });
}
