import { createPublicKey, verify as verifySignature } from "node:crypto";

const ENVELOPE_FIELDS = Object.freeze(["schemaVersion", "authorityId", "decisionId", "decision", "issuedAt", "expiresAt", "evidenceReference", "institutionId", "verificationKeyId", "signature"]);
const SIGNED_FIELDS = Object.freeze(ENVELOPE_FIELDS.filter((field) => field !== "signature"));
const OPAQUE_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$/u;
const UTC_SECONDS = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/u;
const DECISIONS = new Set(["approved", "rejected", "returned"]);

export class ApprovalEvidenceError extends Error {
  constructor(code) {
    super(code);
    this.name = "ApprovalEvidenceError";
    this.code = code;
  }
}

function fail(code) {
  throw new ApprovalEvidenceError(code);
}

function isUtcTimestamp(value) {
  if (typeof value !== "string" || !UTC_SECONDS.test(value)) return false;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) && new Date(parsed).toISOString().replace(".000Z", "Z") === value;
}

function canonicalJson(value) {
  if (value === null || typeof value === "string" || typeof value === "boolean") return JSON.stringify(value);
  if (typeof value === "number") {
    if (!Number.isFinite(value)) fail("invalid_canonical_number");
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(",")}]`;
  if (typeof value !== "object" || Object.getPrototypeOf(value) !== Object.prototype) fail("invalid_canonical_value");
  const keys = Object.keys(value).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalJson(value[key])}`).join(",")}}`;
}

export function canonicalizeApprovalEvidence(envelope) {
  if (!envelope || typeof envelope !== "object" || Array.isArray(envelope)) fail("invalid_envelope");
  const payload = {};
  for (const field of SIGNED_FIELDS) {
    if (!Object.hasOwn(envelope, field)) fail("missing_field");
    payload[field] = envelope[field];
  }
  return canonicalJson(payload);
}

function validateEnvelope(envelope) {
  if (!envelope || typeof envelope !== "object" || Array.isArray(envelope)) fail("invalid_envelope");
  const keys = Object.keys(envelope).sort();
  if (keys.length !== ENVELOPE_FIELDS.length || keys.some((key, index) => key !== [...ENVELOPE_FIELDS].sort()[index])) fail("unsupported_or_missing_field");
  if (envelope.schemaVersion !== "1.0") fail("unsupported_schema_version");
  for (const field of ["authorityId", "decisionId", "evidenceReference", "institutionId", "verificationKeyId"]) {
    if (typeof envelope[field] !== "string" || !OPAQUE_ID.test(envelope[field])) fail("invalid_identifier");
  }
  if (!DECISIONS.has(envelope.decision)) fail("invalid_decision");
  if (!isUtcTimestamp(envelope.issuedAt) || !isUtcTimestamp(envelope.expiresAt)) fail("invalid_timestamp");
  if (Date.parse(envelope.expiresAt) <= Date.parse(envelope.issuedAt)) fail("invalid_validity_window");
  if (typeof envelope.signature !== "string" || !/^[A-Za-z0-9_-]{86}$/u.test(envelope.signature)) fail("invalid_signature_encoding");
}

export function evaluateApprovalIntegrationReadiness({ enabled = false, writtenAuthorization, issuerRegistry = [] } = {}) {
  if (enabled !== true) return Object.freeze({ enabled: false, reason: "integration_disabled" });
  if (!writtenAuthorization || writtenAuthorization.verified !== true || typeof writtenAuthorization.authorityId !== "string" || !OPAQUE_ID.test(writtenAuthorization.authorityId) || typeof writtenAuthorization.documentReference !== "string" || !OPAQUE_ID.test(writtenAuthorization.documentReference) || !isUtcTimestamp(writtenAuthorization.verifiedAt)) {
    return Object.freeze({ enabled: false, reason: "written_authorization_missing_or_unverified" });
  }
  if (!Array.isArray(issuerRegistry) || !issuerRegistry.some((entry) => entry?.authorityId === writtenAuthorization.authorityId && entry?.status === "active")) {
    return Object.freeze({ enabled: false, reason: "authorized_issuer_key_missing" });
  }
  return Object.freeze({ enabled: true, reason: "ready_for_separate_security_review" });
}

/**
 * Verifies externally issued evidence only. This function never authorizes an
 * application action. `claimDecisionId` must be backed by an atomic unique
 * constraint in the host's persistent store; an in-memory set is test-only.
 */
export async function verifyApprovalEvidence({ envelope, expectedInstitutionId, issuerRegistry = [], now = Date.now(), clockSkewMs = 60_000, maxValidityMs = 366 * 24 * 60 * 60 * 1000, claimDecisionId } = {}) {
  validateEnvelope(envelope);
  if (typeof expectedInstitutionId !== "string" || !OPAQUE_ID.test(expectedInstitutionId) || envelope.institutionId !== expectedInstitutionId) fail("institution_scope_mismatch");
  if (!Number.isFinite(now) || !Number.isFinite(clockSkewMs) || clockSkewMs < 0 || !Number.isFinite(maxValidityMs) || maxValidityMs <= 0) fail("invalid_verification_clock");
  const issuedAt = Date.parse(envelope.issuedAt);
  const expiresAt = Date.parse(envelope.expiresAt);
  if (issuedAt > now + clockSkewMs) fail("evidence_not_yet_valid");
  if (expiresAt <= now) fail("evidence_expired");
  if (expiresAt - issuedAt > maxValidityMs) fail("validity_window_too_long");

  if (!Array.isArray(issuerRegistry)) fail("invalid_issuer_registry");
  const key = issuerRegistry.find((entry) => entry?.authorityId === envelope.authorityId && entry?.keyId === envelope.verificationKeyId);
  if (!key) fail("unknown_issuer_or_key");
  if (key.status !== "active" || key.revokedAt != null) fail("issuer_key_revoked_or_inactive");
  if (!Array.isArray(key.institutionIds) || !key.institutionIds.includes(expectedInstitutionId)) fail("issuer_not_authorized_for_institution");
  if (key.validFrom != null && (!Number.isFinite(key.validFrom) || issuedAt < key.validFrom)) fail("issuer_key_not_yet_valid");
  if (key.validUntil != null && (!Number.isFinite(key.validUntil) || issuedAt > key.validUntil)) fail("issuer_key_expired");
  if (typeof key.publicKey !== "string" && (!key.publicKey || typeof key.publicKey !== "object")) fail("issuer_public_key_missing");

  let publicKey;
  try { publicKey = createPublicKey(key.publicKey); } catch { fail("issuer_public_key_invalid"); }
  if (publicKey.asymmetricKeyType !== "ed25519") fail("unsupported_signature_algorithm");
  const signature = Buffer.from(envelope.signature, "base64url");
  if (signature.length !== 64 || signature.toString("base64url") !== envelope.signature) fail("invalid_signature_encoding");
  const signedBytes = Buffer.from(canonicalizeApprovalEvidence(envelope), "utf8");
  if (!verifySignature(null, signedBytes, publicKey, signature)) fail("signature_verification_failed");

  if (typeof claimDecisionId !== "function") fail("atomic_replay_store_required");
  let claimed;
  try { claimed = await claimDecisionId({ authorityId: envelope.authorityId, decisionId: envelope.decisionId, institutionId: envelope.institutionId }); }
  catch { fail("replay_store_unavailable"); }
  if (claimed !== true) fail("duplicate_decision");

  return Object.freeze({
    verified: true,
    authorityId: envelope.authorityId,
    decisionId: envelope.decisionId,
    decision: envelope.decision,
    issuedAt: envelope.issuedAt,
    expiresAt: envelope.expiresAt,
    evidenceReference: envelope.evidenceReference,
    institutionId: envelope.institutionId,
    verificationKeyId: envelope.verificationKeyId
  });
}
