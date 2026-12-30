const REFERENCE = /^SYNTHETIC-[A-Z0-9][A-Z0-9._:-]{0,110}$/u;
const UTC = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/u;
const TOP_LEVEL = ["mode", "institutionId", "environment", "environmentReference", "writtenParticipationApproval", "sponsor", "technicalOwner", "scope", "privacyReview", "securityReview", "dataDeclaration", "assetRights", "feedbackOwner", "exitPlan", "accessRevocationPlan", "dataDisposalPlan"];
const EVALUATED_READINESS = new WeakSet();
export class PilotReadinessError extends Error { constructor(code) { super(code); this.name = "PilotReadinessError"; this.code = code; } }
function onlyKeys(value, allowed) { return value && typeof value === "object" && !Array.isArray(value) && Object.keys(value).every((key) => allowed.includes(key)); }
function syntheticReference(value) { return typeof value === "string" && REFERENCE.test(value); }
function validUtc(value) { if (typeof value !== "string" || !UTC.test(value)) return false; const time = Date.parse(value); return Number.isFinite(time) && new Date(time).toISOString().replace(".000Z", "Z") === value; }
function gate(id, passed, reference = null, reason = null) { return Object.freeze({ id, status: passed ? "pass" : "blocked", evidenceReference: passed ? reference : null, reason: passed ? null : reason ?? "required_precondition_missing_or_unverified" }); }

/** Evaluates a synthetic preflight only; it never authorizes real pilot or production use. */
export function evaluatePilotReadiness(input = {}, { now = Date.now() } = {}) {
  if (!Number.isFinite(now)) throw new PilotReadinessError("invalid_clock");
  const record = input && typeof input === "object" && !Array.isArray(input) ? input : {};
  const shapeValid = record === input && onlyKeys(record, TOP_LEVEL);
  const approval = record.writtenParticipationApproval; const sponsor = record.sponsor; const owner = record.technicalOwner;
  const scope = record.scope; const privacy = record.privacyReview; const security = record.securityReview;
  const data = record.dataDeclaration; const assets = record.assetRights; const feedback = record.feedbackOwner;
  const exit = record.exitPlan; const revocation = record.accessRevocationPlan; const disposal = record.dataDisposalPlan;
  const gates = [
    gate("synthetic-mode", shapeValid && record.mode === "synthetic-dry-run", null, "only_synthetic_dry_run_mode_is_supported"),
    gate("synthetic-institution", shapeValid && syntheticReference(record.institutionId), record.institutionId, "institution_reference_must_be_synthetic"),
    gate("written-participation-consent", shapeValid && onlyKeys(approval, ["verified", "authorityId", "documentReference", "verifiedAt", "expiresAt"]) && approval.verified === true && syntheticReference(approval.authorityId) && syntheticReference(approval.documentReference) && validUtc(approval.verifiedAt) && validUtc(approval.expiresAt) && Date.parse(approval.verifiedAt) <= now && Date.parse(approval.expiresAt) > now, approval?.documentReference, "synthetic_consent_attestation_missing_invalid_or_expired"),
    gate("named-institutional-sponsor", shapeValid && onlyKeys(sponsor, ["id", "verified", "designationReference"]) && sponsor.verified === true && syntheticReference(sponsor.id) && syntheticReference(sponsor.designationReference), sponsor?.designationReference, "synthetic_sponsor_attestation_missing_or_invalid"),
    gate("named-technical-owner", shapeValid && onlyKeys(owner, ["id", "verified", "designationReference"]) && owner.verified === true && syntheticReference(owner.id) && syntheticReference(owner.designationReference), owner?.designationReference, "synthetic_technical_owner_attestation_missing_or_invalid"),
    gate("approved-bounded-scope", shapeValid && onlyKeys(scope, ["approved", "reference", "boundaryCode"]) && scope.approved === true && syntheticReference(scope.reference) && syntheticReference(scope.boundaryCode), scope?.reference, "synthetic_bounded_scope_not_approved"),
    gate("data-protection-review", shapeValid && onlyKeys(privacy, ["status", "reference", "reviewedAt"]) && privacy.status === "approved" && syntheticReference(privacy.reference) && validUtc(privacy.reviewedAt) && Date.parse(privacy.reviewedAt) <= now, privacy?.reference, "synthetic_privacy_review_missing_or_unapproved"),
    gate("security-review", shapeValid && onlyKeys(security, ["status", "reference", "reviewedAt"]) && security.status === "approved" && syntheticReference(security.reference) && validUtc(security.reviewedAt) && Date.parse(security.reviewedAt) <= now, security?.reference, "synthetic_security_review_missing_or_unapproved"),
    gate("non-production-environment", shapeValid && record.environment === "non-production" && syntheticReference(record.environmentReference), record.environmentReference, "production_or_unverified_environment_rejected"),
    gate("synthetic-data-only", shapeValid && onlyKeys(data, ["classification", "verified", "reference"]) && data.classification === "synthetic" && data.verified === true && syntheticReference(data.reference), data?.reference, "only_verified_synthetic_data_is_permitted"),
    gate("asset-rights-verified", shapeValid && onlyKeys(assets, ["status", "reference"]) && assets.status === "verified" && syntheticReference(assets.reference), assets?.reference, "synthetic_asset_rights_attestation_missing"),
    gate("feedback-owner", shapeValid && onlyKeys(feedback, ["id", "verified", "designationReference"]) && feedback.verified === true && syntheticReference(feedback.id) && syntheticReference(feedback.designationReference), feedback?.designationReference, "synthetic_feedback_owner_missing"),
    gate("exit-and-revocation-plans", shapeValid && onlyKeys(exit, ["approved", "reference"]) && exit.approved === true && syntheticReference(exit.reference) && onlyKeys(revocation, ["approved", "reference"]) && revocation.approved === true && syntheticReference(revocation.reference) && onlyKeys(disposal, ["approved", "reference"]) && disposal.approved === true && syntheticReference(disposal.reference), exit?.reference, "exit_access_revocation_and_data_disposal_plans_required")
  ];
  const blocked = gates.filter((item) => item.status !== "pass");
  const result = Object.freeze({ schemaVersion: "1.0.0", mode: "synthetic-dry-run", status: blocked.length === 0 ? "ready-for-synthetic-dry-run" : "blocked", institutionReference: syntheticReference(record.institutionId) ? record.institutionId : null, evaluatedAt: new Date(now).toISOString(), gates: Object.freeze(gates), passedGateCount: gates.length - blocked.length, blockedGateCount: blocked.length, reasons: Object.freeze(blocked.map(({ id, reason }) => ({ id, reason }))) });
  if (result.status === "ready-for-synthetic-dry-run") EVALUATED_READINESS.add(result);
  return result;
}

/** Runs deterministic synthetic fixtures only; performs no network or database writes. */
export function runSyntheticPilotDryRun({ readiness, scenarios, now = Date.now() } = {}) {
  if (!readiness || !EVALUATED_READINESS.has(readiness) || readiness.status !== "ready-for-synthetic-dry-run" || readiness.mode !== "synthetic-dry-run") throw new PilotReadinessError("readiness_blocked");
  if (!Number.isFinite(now)) throw new PilotReadinessError("invalid_clock");
  if (!Array.isArray(scenarios) || scenarios.length === 0) throw new PilotReadinessError("synthetic_scenarios_required");
  const results = scenarios.map((scenario) => {
    if (!onlyKeys(scenario, ["id", "status", "evidenceReference"]) || !syntheticReference(scenario.id) || !syntheticReference(scenario.evidenceReference) || !["pass", "fail"].includes(scenario.status)) throw new PilotReadinessError("invalid_synthetic_scenario");
    return Object.freeze({ scenarioId: scenario.id, status: scenario.status, evidenceReference: scenario.evidenceReference });
  });
  const failed = results.filter((result) => result.status !== "pass");
  return Object.freeze({ reportVersion: "1.0.0", mode: "synthetic-dry-run", status: failed.length === 0 ? "passed" : "failed", institutionReference: readiness.institutionReference, executedAt: new Date(now).toISOString(), passedGateCount: readiness.passedGateCount, totalGateCount: readiness.gates.length, scenarioCount: results.length, passedScenarioCount: results.length - failed.length, failedScenarioCount: failed.length, scenarios: Object.freeze(results), noInstitutionEnrolled: true, productionAuthorized: false, citizenDataProcessed: false });
}
