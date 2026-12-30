import { readFile } from "node:fs/promises";
import { join } from "node:path";

const RESERVED_AUTHORITY_CAPABILITIES = new Set(["standard:ratify", "official-identity:authorize", "government-policy:approve", "institutional-application:approve", "audit:delete", "audit:update", "core:override"]);
export async function loadGovernanceContracts(rootDir = process.cwd()) {
  const [policyText, schemaText] = await Promise.all([readFile(join(rootDir, "governance/portal-policy.json"), "utf8"), readFile(join(rootDir, "governance/audit-event.schema.json"), "utf8")]);
  return { policy: JSON.parse(policyText), auditSchema: JSON.parse(schemaText) };
}
export function hasCapability(policy, { roleId, capability, actorInstitutionId, resourceInstitutionId } = {}) {
  if (!roleId || !capability || policy?.defaultDecision !== "deny") return false;
  const role = policy.roles?.find((item) => item.id === roleId);
  if (!role || !Array.isArray(role.capabilities) || !role.capabilities.includes(capability)) return false;
  if (role.scope === "institution") return typeof actorInstitutionId === "string" && actorInstitutionId.length > 0 && actorInstitutionId === resourceInstitutionId;
  return role.scope === "global";
}
export function validateAuditEvent(event) {
  const errors = []; const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
  const allowed = ["eventId","occurredAt","actor","action","resource","scope","outcome","requestId","correlationId","reason"];
  const required = ["eventId","occurredAt","actor","action","resource","scope","outcome","requestId"];
  const nestedAllowed = { actor: ["id","type","roleId"], resource: ["type","id"], scope: ["kind","institutionId"] };
  for (const field of required) if (event?.[field] === undefined) errors.push(`Missing required field: ${field}`);
  if (event && Object.keys(event).some((key) => !allowed.includes(key))) errors.push("Unexpected field: audit events must not contain arbitrary payloads or personal data.");
  for (const [field, fields] of Object.entries(nestedAllowed)) { const value = event?.[field]; if (value && typeof value === "object" && Object.keys(value).some((key) => !fields.includes(key))) errors.push(`Unexpected ${field} field: nested audit objects must not contain arbitrary payloads.`); }
  if (event?.eventId && !uuid.test(event.eventId)) errors.push("eventId must be a UUID.");
  if (event?.requestId && !uuid.test(event.requestId)) errors.push("requestId must be a UUID.");
  if (event?.correlationId && !uuid.test(event.correlationId)) errors.push("correlationId must be a UUID.");
  if (event?.occurredAt && (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/u.test(event.occurredAt) || Number.isNaN(Date.parse(event.occurredAt)))) errors.push("occurredAt must be a valid UTC timestamp ending in Z.");
  if (!["human","service"].includes(event?.actor?.type) || !event?.actor?.id || !event?.actor?.roleId) errors.push("actor must define id, type, and roleId.");
  if (!/^[a-z][a-z0-9-]*:[a-z][a-z0-9-]*$/u.test(event?.action ?? "")) errors.push("action must use a namespaced verb.");
  if (!event?.resource?.type || !event?.resource?.id) errors.push("resource must define type and id.");
  if (!["global","institution"].includes(event?.scope?.kind)) errors.push("scope.kind must be global or institution.");
  if (event?.scope?.kind === "institution" && !event?.scope?.institutionId) errors.push("Institution scope requires institutionId.");
  if (event?.scope?.kind === "global" && event?.scope?.institutionId) errors.push("Global scope must not include institutionId.");
  if (!["success","denied","failed"].includes(event?.outcome)) errors.push("outcome must be success, denied, or failed.");
  if (event?.reason !== undefined && (typeof event.reason !== "string" || event.reason.length > 500)) errors.push("reason must be a string of at most 500 characters.");
  return { valid: errors.length === 0, errors };
}
export function validateGovernanceContracts(policy, auditSchema) {
  const errors = []; const ids = new Set();
  if (policy?.defaultDecision !== "deny") errors.push("The default decision must be deny.");
  if (!Array.isArray(policy?.roles) || policy.roles.length === 0) errors.push("At least one role is required.");
  for (const role of policy?.roles ?? []) {
    if (!/^[a-z][a-z0-9-]*$/u.test(role.id ?? "") || ids.has(role.id)) errors.push(`Invalid or duplicate role id: ${role.id}`); ids.add(role.id);
    if (!["global","institution"].includes(role.scope)) errors.push(`Invalid scope for role: ${role.id}`);
    if (!Array.isArray(role.capabilities) || role.capabilities.some((item) => typeof item !== "string" || item.includes("*"))) errors.push(`Role capabilities must be explicit: ${role.id}`);
    if ((role.capabilities ?? []).some((capability) => RESERVED_AUTHORITY_CAPABILITIES.has(capability))) errors.push(`Reserved authority capability assigned to role: ${role.id}`);
  }
  for (const capability of RESERVED_AUTHORITY_CAPABILITIES) if (!policy?.reservedCapabilities?.includes(capability)) errors.push(`Missing reserved capability declaration: ${capability}`);
  if (policy?.approvalIntegration?.enabled !== false) errors.push("External approval integration must remain disabled.");
  if (policy?.approvalIntegration?.issuer !== "unassigned") errors.push("No external approval issuer may be assumed.");
  if (!["not-implemented","postgresql-implemented-production-not-configured"].includes(policy?.audit?.storage)) errors.push("Audit storage status must disclose whether PostgreSQL is implemented and whether production is configured.");
  if (!["append-only-contract","append-only-tenant-scoped-sha256-chain"].includes(policy?.audit?.mutationModel)) errors.push("Audit mutation model must remain append-only.");
  if (policy?.audit?.storage === "postgresql-implemented-production-not-configured" && policy?.audit?.exportPolicy !== "audit-export-capability-required-tenant-scoped-bounded-and-append-audited") errors.push("Implemented audit storage must declare capability-gated, tenant-scoped, bounded, append-audited exports.");
  if (typeof policy?.audit?.retentionPolicy !== "string" || !policy.audit.retentionPolicy.includes("authorized")) errors.push("Audit retention must remain gated by an authorized legal/privacy policy owner.");
  const required = ["eventId","occurredAt","actor","action","resource","scope","outcome","requestId"];
  if (auditSchema?.additionalProperties !== false) errors.push("Audit schema must reject additional properties.");
  if (required.some((field) => !auditSchema?.required?.includes(field))) errors.push("Audit schema is missing required event fields.");
  for (const field of ["actor","resource","scope"]) if (auditSchema?.properties?.[field]?.additionalProperties !== false) errors.push(`Audit ${field} schema must reject additional properties.`);
  return { valid: errors.length === 0, errors, roleCount: ids.size };
}
