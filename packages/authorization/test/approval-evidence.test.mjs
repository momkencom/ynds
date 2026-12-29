import test from "node:test";
import assert from "node:assert/strict";
import { generateKeyPairSync, sign } from "node:crypto";
import { canonicalizeApprovalEvidence, evaluateApprovalIntegrationReadiness, verifyApprovalEvidence } from "../src/approval-evidence.mjs";

const NOW = Date.parse("2026-12-30T00:00:00Z");
const { publicKey, privateKey } = generateKeyPairSync("ed25519");
const registry = [{ authorityId: "SYNTHETIC-AUTHORITY", keyId: "SYNTHETIC-KEY-1", status: "active", publicKey, institutionIds: ["DEMO-INSTITUTION"], validFrom: NOW - 86_400_000, validUntil: NOW + 86_400_000 }];
const baseEnvelope = () => ({ schemaVersion: "1.0", authorityId: "SYNTHETIC-AUTHORITY", decisionId: "DECISION-0001", decision: "approved", issuedAt: "2026-12-29T23:00:00Z", expiresAt: "2026-12-30T01:00:00Z", evidenceReference: "EVIDENCE-0001", institutionId: "DEMO-INSTITUTION", verificationKeyId: "SYNTHETIC-KEY-1", signature: "" });
function signed(overrides = {}) {
  const envelope = { ...baseEnvelope(), ...overrides };
  envelope.signature = sign(null, Buffer.from(canonicalizeApprovalEvidence(envelope)), privateKey).toString("base64url");
  return envelope;
}
const claim = async () => true;

test("verifies a synthetic Ed25519 decision envelope and returns evidence metadata only", async () => {
  const result = await verifyApprovalEvidence({ envelope: signed(), expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: registry, now: NOW, claimDecisionId: claim });
  assert.equal(result.verified, true);
  assert.equal(result.decision, "approved");
  assert.equal(Object.hasOwn(result, "signature"), false);
  assert.equal(Object.hasOwn(result, "privateKey"), false);
});

test("rejects payload tampering and malformed or unknown fields", async () => {
  const tampered = signed(); tampered.decision = "rejected";
  await assert.rejects(verifyApprovalEvidence({ envelope: tampered, expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: registry, now: NOW, claimDecisionId: claim }), { code: "signature_verification_failed" });
  await assert.rejects(verifyApprovalEvidence({ envelope: { ...signed(), citizenRecord: "must-not-be-carried" }, expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: registry, now: NOW, claimDecisionId: claim }), { code: "unsupported_or_missing_field" });
  await assert.rejects(verifyApprovalEvidence({ envelope: { ...signed(), decision: "pending" }, expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: registry, now: NOW, claimDecisionId: claim }), { code: "invalid_decision" });
});

test("rejects unknown issuer/key, revoked key, and institution scope mismatch", async () => {
  await assert.rejects(verifyApprovalEvidence({ envelope: signed(), expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: [], now: NOW, claimDecisionId: claim }), { code: "unknown_issuer_or_key" });
  await assert.rejects(verifyApprovalEvidence({ envelope: signed(), expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: [{ ...registry[0], status: "revoked", revokedAt: NOW - 1 }], now: NOW, claimDecisionId: claim }), { code: "issuer_key_revoked_or_inactive" });
  await assert.rejects(verifyApprovalEvidence({ envelope: signed(), expectedInstitutionId: "OTHER-INSTITUTION", issuerRegistry: registry, now: NOW, claimDecisionId: claim }), { code: "institution_scope_mismatch" });
  await assert.rejects(verifyApprovalEvidence({ envelope: signed(), expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: [{ ...registry[0], institutionIds: ["OTHER-INSTITUTION"] }], now: NOW, claimDecisionId: claim }), { code: "issuer_not_authorized_for_institution" });
});

test("rejects expired, future, overlong, and invalid key validity windows", async () => {
  await assert.rejects(verifyApprovalEvidence({ envelope: signed({ expiresAt: "2026-12-29T23:59:59Z" }), expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: registry, now: NOW, claimDecisionId: claim }), { code: "evidence_expired" });
  await assert.rejects(verifyApprovalEvidence({ envelope: signed({ issuedAt: "2026-12-30T00:02:00Z", expiresAt: "2026-12-30T01:00:00Z" }), expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: registry, now: NOW, claimDecisionId: claim }), { code: "evidence_not_yet_valid" });
  await assert.rejects(verifyApprovalEvidence({ envelope: signed({ expiresAt: "2028-01-01T00:00:00Z" }), expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: registry, now: NOW, claimDecisionId: claim }), { code: "validity_window_too_long" });
  await assert.rejects(verifyApprovalEvidence({ envelope: signed({ issuedAt: "2026-12-30T00:00:01Z" }), expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: [{ ...registry[0], validUntil: NOW }], now: NOW, claimDecisionId: claim }), { code: "issuer_key_expired" });
});

test("requires an atomic replay claim and rejects duplicate or unavailable replay storage", async () => {
  await assert.rejects(verifyApprovalEvidence({ envelope: signed(), expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: registry, now: NOW }), { code: "atomic_replay_store_required" });
  await assert.rejects(verifyApprovalEvidence({ envelope: signed(), expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: registry, now: NOW, claimDecisionId: async () => false }), { code: "duplicate_decision" });
  await assert.rejects(verifyApprovalEvidence({ envelope: signed(), expectedInstitutionId: "DEMO-INSTITUTION", issuerRegistry: registry, now: NOW, claimDecisionId: async () => { throw new Error("offline"); } }), { code: "replay_store_unavailable" });
});

test("keeps external approval integration disabled without independently verified written authorization", () => {
  assert.deepEqual(evaluateApprovalIntegrationReadiness(), { enabled: false, reason: "integration_disabled" });
  assert.deepEqual(evaluateApprovalIntegrationReadiness({ enabled: true, issuerRegistry: registry }), { enabled: false, reason: "written_authorization_missing_or_unverified" });
  assert.deepEqual(evaluateApprovalIntegrationReadiness({ enabled: true, writtenAuthorization: { verified: true, authorityId: "OTHER-AUTHORITY", documentReference: "AUTH-DOC-1", verifiedAt: "2026-12-29T23:00:00Z" }, issuerRegistry: registry }), { enabled: false, reason: "authorized_issuer_key_missing" });
  assert.deepEqual(evaluateApprovalIntegrationReadiness({ enabled: true, writtenAuthorization: { verified: true, authorityId: "SYNTHETIC-AUTHORITY", documentReference: "SYNTHETIC-AUTHORIZATION", verifiedAt: "2026-12-29T23:00:00Z" }, issuerRegistry: registry }), { enabled: true, reason: "ready_for_separate_security_review" });
});
