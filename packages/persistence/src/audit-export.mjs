import { createHash, randomUUID } from "node:crypto";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const OPAQUE = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/u;
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/u;
const DAY = 86_400_000;
export class AuditExportError extends Error { constructor(code, cause) { super(code, cause ? { cause } : undefined); this.name = "AuditExportError"; this.code = code; } }
function parseUtc(value, field) { if (typeof value !== "string" || !UTC.test(value)) throw new TypeError(`${field} must be a UTC ISO-8601 timestamp`); const ms = Date.parse(value); if (!Number.isFinite(ms)) throw new TypeError(`${field} must be a valid UTC timestamp`); return ms; }
function validOpaque(value) { return typeof value === "string" && OPAQUE.test(value); }
function validateActor(actor) { if (!actor || typeof actor !== "object" || Array.isArray(actor) || Object.keys(actor).some((key) => !["id", "type", "roleId", "auditScopeTenantId"].includes(key))) throw new TypeError("A trusted audit export actor context is required"); if (!validOpaque(actor.id) || !validOpaque(actor.roleId) || !["human", "service"].includes(actor.type) || !(actor.auditScopeTenantId === "global" || validOpaque(actor.auditScopeTenantId))) throw new TypeError("Audit export actor context is invalid"); return Object.freeze({ id: actor.id, type: actor.type, roleId: actor.roleId, auditScopeTenantId: actor.auditScopeTenantId }); }
export function createAuditExportService({ auditStore, authorize, clock = () => Date.now(), idFactory = randomUUID, maxRows = 100, maxRangeMs = 31 * DAY } = {}) {
  if (typeof auditStore?.append !== "function" || typeof auditStore?.list !== "function") throw new TypeError("A PostgreSQL audit store with append and list is required");
  if (typeof authorize !== "function") throw new TypeError("A fail-closed audit capability authorizer is required");
  if (!Number.isInteger(maxRows) || maxRows < 1 || maxRows > 100) throw new RangeError("maxRows must be between 1 and 100");
  if (!Number.isFinite(maxRangeMs) || maxRangeMs < 60_000 || maxRangeMs > 31 * DAY) throw new RangeError("maxRangeMs must be between one minute and 31 days");
  async function recordDecision({ actor, exportId, requestId, outcome, reasonCode, now }) {
    const eventId = idFactory(); if (!UUID.test(eventId)) throw new AuditExportError("invalid_event_id_factory");
    const scope = actor.auditScopeTenantId === "global" ? { kind: "global" } : { kind: "institution", institutionId: actor.auditScopeTenantId };
    const event = { eventId, occurredAt: new Date(now).toISOString(), actor: { id: actor.id, type: actor.type, roleId: actor.roleId }, action: "audit:export", resource: { type: "audit-export", id: exportId }, scope, outcome, requestId, reason: reasonCode };
    return auditStore.append({ tenantId: actor.auditScopeTenantId, event });
  }
  return Object.freeze({ async export(request) {
    const allowedKeys = ["actor", "tenantId", "from", "to", "limit", "exportId", "requestId", "reasonCode"];
    if (!request || typeof request !== "object" || Array.isArray(request) || Object.keys(request).some((key) => !allowedKeys.includes(key))) throw new TypeError("Audit export request contains unsupported fields");
    const actor = validateActor(request.actor);
    if (!(request.tenantId === "global" || validOpaque(request.tenantId))) throw new TypeError("A valid target tenant is required");
    if (!UUID.test(request.exportId) || !UUID.test(request.requestId)) throw new TypeError("exportId and requestId must be UUIDs");
    if (request.reasonCode !== undefined && (typeof request.reasonCode !== "string" || !/^[a-z][a-z0-9._:-]{0,127}$/u.test(request.reasonCode))) throw new TypeError("reasonCode must be a non-sensitive code");
    const fromMs = parseUtc(request.from, "from"); const toMs = parseUtc(request.to, "to"); const now = clock();
    if (!Number.isFinite(now)) throw new AuditExportError("invalid_clock");
    if (fromMs >= toMs || toMs > now || toMs - fromMs > maxRangeMs) throw new RangeError("Audit export range must be ordered, not in the future, and no longer than the configured maximum");
    const limit = request.limit ?? maxRows; if (!Number.isInteger(limit) || limit < 1 || limit > maxRows) throw new RangeError(`Audit export limit must be between 1 and ${maxRows}`);
    const exportId = request.exportId; const context = Object.freeze({ tenantId: request.tenantId, from: request.from, to: request.to, limit });
    let authorized = false;
    try { authorized = await authorize(actor, "audit:export", context) === true; }
    catch (error) { try { await recordDecision({ actor, exportId, requestId: request.requestId, outcome: "denied", reasonCode: "authorization_unavailable", now }); } catch {} throw new AuditExportError("authorization_unavailable", error); }
    if (!authorized) { try { await recordDecision({ actor, exportId, requestId: request.requestId, outcome: "denied", reasonCode: "capability_denied", now }); } catch (error) { throw new AuditExportError("authorization_denied_audit_record_failed", error); } throw new AuditExportError("not_authorized"); }
    let rows;
    try { rows = await auditStore.list({ tenantId: request.tenantId, from: request.from, to: request.to, limit }); }
    catch (error) { try { await recordDecision({ actor, exportId, requestId: request.requestId, outcome: "failed", reasonCode: "export_read_failed", now }); } catch {} throw new AuditExportError("export_read_failed", error); }
    if (!Array.isArray(rows) || rows.length > limit) throw new AuditExportError("invalid_audit_store_result");
    const records = rows.map((row) => { if (!Number.isSafeInteger(Number(row.sequence)) || !/^[0-9a-f]{64}$/iu.test(row.event_hash ?? "") || !row.event || typeof row.event !== "object") throw new AuditExportError("invalid_audit_record"); const createdAt = row.created_at instanceof Date ? row.created_at.toISOString() : new Date(row.created_at).toISOString(); return { sequence: Number(row.sequence), eventHash: row.event_hash, createdAt, event: row.event }; }).sort((a, b) => a.sequence - b.sequence);
    const digest = createHash("sha256").update(JSON.stringify(records)).digest("hex");
    let auditRecord; try { auditRecord = await recordDecision({ actor, exportId, requestId: request.requestId, outcome: "success", reasonCode: request.reasonCode ?? "authorized_export", now }); } catch (error) { throw new AuditExportError("export_audit_record_failed", error); }
    const manifest = Object.freeze({ schemaVersion: "1.0.0", format: "application/json", exportId, requestId: request.requestId, tenantId: request.tenantId, from: request.from, to: request.to, exportedAt: new Date(now).toISOString(), recordCount: records.length, firstSequence: records[0]?.sequence ?? null, lastSequence: records.at(-1)?.sequence ?? null, sha256: digest, actorReference: actor.id, actorRoleId: actor.roleId, exportAuditSequence: auditRecord.sequence, exportAuditHash: auditRecord.eventHash, digestPurpose: "integrity-checksum-not-digital-signature" });
    return Object.freeze({ manifest, events: Object.freeze(records.map((record) => Object.freeze(record))) });
  } });
}
