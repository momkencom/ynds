import test from "node:test";
import assert from "node:assert/strict";
import { loadGovernanceContracts, hasCapability, validateAuditEvent, validateGovernanceContracts } from "./governance-policy.mjs";
const uuid = "2f1c7a9e-4b6d-4f3a-8c2e-1d5a7b9c3e4f";
const validEvent = { eventId: uuid, occurredAt: "2026-12-29T20:00:00Z", actor: { id: "user-17", type: "human", roleId: "technical-reviewer" }, action: "technical-review:recommend", resource: { type: "pull-request", id: "42" }, scope: { kind: "global" }, outcome: "success", requestId: "6a9b3c1d-5e7f-4a2b-9c8d-0e1f2a3b4c5d" };
test("governance policy is valid, deny-by-default, and keeps approval integration disabled", async () => {
  const { policy, auditSchema } = await loadGovernanceContracts(); const result = validateGovernanceContracts(policy, auditSchema);
  assert.equal(result.valid, true, result.errors.join("; ")); assert.equal(result.roleCount, 6); assert.equal(policy.defaultDecision, "deny");
  assert.equal(policy.approvalIntegration.enabled, false); assert.equal(policy.audit.storage, "postgresql-implemented-production-not-configured"); assert.equal(policy.audit.mutationModel, "append-only-tenant-scoped-sha256-chain");
  assert.equal(policy.audit.exportPolicy, "audit-export-capability-required-tenant-scoped-bounded-and-append-audited");
});
test("capability checks deny unknown roles, unknown permissions, and implicit wildcard access", async () => {
  const { policy } = await loadGovernanceContracts(); assert.equal(hasCapability(policy, { roleId: "unknown", capability: "portal:read" }), false); assert.equal(hasCapability(policy, { roleId: "contributor", capability: "government-policy:approve" }), false); assert.equal(hasCapability(policy, { roleId: "contributor", capability: "*" }), false); assert.equal(hasCapability(policy, { roleId: "steward-admin", capability: "standard:ratify" }), false);
});
test("institution maintainers can manage only their own institution extension", async () => {
  const { policy } = await loadGovernanceContracts(); const base = { roleId: "institution-maintainer", capability: "institution-extension:manage-own" };
  assert.equal(hasCapability(policy, { ...base, actorInstitutionId: "ministry-a", resourceInstitutionId: "ministry-a" }), true); assert.equal(hasCapability(policy, { ...base, actorInstitutionId: "ministry-a", resourceInstitutionId: "ministry-b" }), false); assert.equal(hasCapability(policy, { ...base, actorInstitutionId: "ministry-a" }), false);
});
test("technical reviewers may recommend but cannot ratify national standards", async () => {
  const { policy } = await loadGovernanceContracts(); assert.equal(hasCapability(policy, { roleId: "technical-reviewer", capability: "technical-review:recommend" }), true); assert.equal(hasCapability(policy, { roleId: "technical-reviewer", capability: "standard:ratify" }), false);
});
test("audit event validator accepts metadata-only UTC events", () => { assert.deepEqual(validateAuditEvent(validEvent), { valid: true, errors: [] }); });
test("audit event validator rejects local timestamps and arbitrary payload fields", () => {
  const localTime = validateAuditEvent({ ...validEvent, occurredAt: "2026-12-29T20:00:00+03:00" }); assert.equal(localTime.valid, false); assert.ok(localTime.errors.some((error) => error.includes("UTC")));
  const personalData = validateAuditEvent({ ...validEvent, email: "person@example.test" }); assert.equal(personalData.valid, false); assert.ok(personalData.errors.some((error) => error.includes("arbitrary payloads")));
});
test("audit event validator rejects nested personal data and malformed identifiers", () => {
  const invalid = validateAuditEvent({ ...validEvent, eventId: "not-a-uuid", actor: { ...validEvent.actor, email: "person@example.test" }, scope: { kind: "institution" } });
  assert.equal(invalid.valid, false); assert.ok(invalid.errors.some((error) => error.includes("Unexpected actor field"))); assert.ok(invalid.errors.some((error) => error.includes("Institution scope requires"))); assert.ok(invalid.errors.some((error) => error.includes("eventId must be a UUID")));
});
test("policy validator rejects any role granted reserved governmental authority", async () => {
  const { policy, auditSchema } = await loadGovernanceContracts(); const mutated = structuredClone(policy); mutated.roles.find((role) => role.id === "steward-admin").capabilities.push("standard:ratify");
  const result = validateGovernanceContracts(mutated, auditSchema); assert.equal(result.valid, false); assert.ok(result.errors.some((error) => error.includes("Reserved authority")));
});
test("policy validator rejects removal of protected capabilities from the reserved list", async () => {
  const { policy, auditSchema } = await loadGovernanceContracts(); const mutated = structuredClone(policy); mutated.reservedCapabilities = [];
  const result = validateGovernanceContracts(mutated, auditSchema); assert.equal(result.valid, false); assert.ok(result.errors.some((error) => error.includes("Missing reserved capability declaration")));
});
test("policy validator rejects enabled or preassigned external approval integration", async () => {
  const { policy, auditSchema } = await loadGovernanceContracts(); const mutated = structuredClone(policy); mutated.approvalIntegration.enabled = true; mutated.approvalIntegration.issuer = "unverified-provider";
  const result = validateGovernanceContracts(mutated, auditSchema); assert.equal(result.valid, false); assert.ok(result.errors.some((error) => error.includes("must remain disabled"))); assert.ok(result.errors.some((error) => error.includes("No external approval issuer")));
});
test("audit schema rejects arbitrary fields and requires event identity, actor and outcome", async () => {
  const { auditSchema } = await loadGovernanceContracts(); assert.equal(auditSchema.additionalProperties, false);
  for (const field of ["eventId", "occurredAt", "actor", "action", "resource", "scope", "outcome", "requestId"]) assert.ok(auditSchema.required.includes(field), field);
  for (const field of ["actor", "resource", "scope"]) assert.equal(auditSchema.properties[field].additionalProperties, false);
});
