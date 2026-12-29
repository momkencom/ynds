const EVENT_KEYS = new Set(["eventId", "occurredAt", "actor", "action", "resource", "scope", "outcome", "requestId", "correlationId", "reason"]);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/iu;
const OPAQUE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/u;
const ACTION = /^[a-z][a-z0-9]*(?:[:._-][a-z0-9]+)*$/u;
const REASON = /^[a-z][a-z0-9._:-]{0,127}$/u;

function record(value, label) {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new TypeError(`${label} must be an object`);
}

function exactKeys(value, allowed, required, label) {
  record(value, label);
  for (const key of Object.keys(value)) if (!allowed.has(key)) throw new TypeError(`${label} contains unknown field: ${key}`);
  for (const key of required) if (!(key in value)) throw new TypeError(`${label}.${key} is required`);
}

function opaque(value, label) {
  if (typeof value !== "string" || !OPAQUE_ID.test(value) || value.includes("@")) {
    throw new TypeError(`${label} must be an opaque identifier, not personal contact data`);
  }
}

export function validateAuditEvent(input) {
  exactKeys(input, EVENT_KEYS, ["eventId", "occurredAt", "actor", "action", "resource", "scope", "outcome", "requestId"], "event");
  for (const key of ["eventId", "requestId"]) {
    if (typeof input[key] !== "string" || !UUID.test(input[key])) throw new TypeError(`event.${key} must be a UUID`);
  }
  if (input.correlationId !== undefined && (typeof input.correlationId !== "string" || !UUID.test(input.correlationId))) {
    throw new TypeError("event.correlationId must be a UUID");
  }
  if (typeof input.occurredAt !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?Z$/u.test(input.occurredAt) || !Number.isFinite(Date.parse(input.occurredAt))) {
    throw new TypeError("event.occurredAt must be a UTC ISO-8601 timestamp ending in Z");
  }
  exactKeys(input.actor, new Set(["id", "type", "roleId"]), ["id", "type", "roleId"], "event.actor");
  opaque(input.actor.id, "event.actor.id");
  if (!["human", "service"].includes(input.actor.type)) throw new TypeError("event.actor.type must be human or service");
  opaque(input.actor.roleId, "event.actor.roleId");
  if (typeof input.action !== "string" || !ACTION.test(input.action)) throw new TypeError("event.action must be a stable action code");
  exactKeys(input.resource, new Set(["type", "id"]), ["type", "id"], "event.resource");
  opaque(input.resource.type, "event.resource.type");
  opaque(input.resource.id, "event.resource.id");
  exactKeys(input.scope, new Set(["kind", "institutionId"]), ["kind"], "event.scope");
  if (input.scope.kind === "institution") {
    if (!input.scope.institutionId) throw new TypeError("event.scope.institutionId is required for institution scope");
    opaque(input.scope.institutionId, "event.scope.institutionId");
  } else if (input.scope.kind === "global") {
    if (input.scope.institutionId !== undefined) throw new TypeError("event.scope.institutionId must be omitted for global scope");
  } else {
    throw new TypeError("event.scope.kind must be global or institution");
  }
  if (!["success", "denied", "failed"].includes(input.outcome)) throw new TypeError("event.outcome must be success, denied, or failed");
  if (input.reason !== undefined && (typeof input.reason !== "string" || !REASON.test(input.reason))) {
    throw new TypeError("event.reason must be a non-sensitive reason code");
  }
  return JSON.parse(JSON.stringify(input));
}
