import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { evaluatePilotReadiness, runSyntheticPilotDryRun } from "../pilot/readiness.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const now = Date.parse("2026-12-30T00:00:00Z");
const fixture = JSON.parse(await readFile(join(root, "pilot/synthetic-readiness-fixture.json"), "utf8"));
const scenarios = JSON.parse(await readFile(join(root, "pilot/synthetic-scenarios.json"), "utf8")).scenarios;

test("empty, null, and array readiness inputs are blocked by default", () => {
  for (const input of [{}, null, []]) { const result = evaluatePilotReadiness(input, { now }); assert.equal(result.status, "blocked"); assert.equal(result.blockedGateCount, 13); assert.equal(result.passedGateCount, 0); }
});
test("complete synthetic fixture is ready only for a synthetic dry run", () => {
  const result = evaluatePilotReadiness(fixture, { now }); assert.equal(result.status, "ready-for-synthetic-dry-run"); assert.equal(result.passedGateCount, 13); assert.equal(result.blockedGateCount, 0); assert.equal(result.institutionReference, "SYNTHETIC-INSTITUTION-001");
});
test("synthetic dry run returns a redacted report and never enrolls an institution", () => {
  const readiness = evaluatePilotReadiness(fixture, { now }); const report = runSyntheticPilotDryRun({ readiness, scenarios, now });
  assert.equal(report.status, "passed"); assert.equal(report.scenarioCount, 4); assert.equal(report.passedScenarioCount, 4); assert.equal(report.noInstitutionEnrolled, true); assert.equal(report.productionAuthorized, false); assert.equal(report.citizenDataProcessed, false); assert.equal(Object.hasOwn(report, "sponsor"), false);
});
test("a caller cannot forge a ready object to bypass the evaluator", () => {
  assert.throws(() => runSyntheticPilotDryRun({ readiness: { status: "ready-for-synthetic-dry-run", mode: "synthetic-dry-run", institutionReference: "SYNTHETIC-INSTITUTION-001", gates: [], passedGateCount: 13 }, scenarios, now }), { code: "readiness_blocked" });
});
test("production mode and production environment are always blocked", () => {
  const productionMode = evaluatePilotReadiness({ ...fixture, mode: "production" }, { now }); const productionEnvironment = evaluatePilotReadiness({ ...fixture, environment: "production" }, { now });
  assert.equal(productionMode.status, "blocked"); assert.ok(productionMode.reasons.some((item) => item.id === "synthetic-mode")); assert.equal(productionEnvironment.status, "blocked"); assert.ok(productionEnvironment.reasons.some((item) => item.id === "non-production-environment"));
});
test("real institution identifiers and non-synthetic evidence references are rejected", () => {
  const realInstitution = evaluatePilotReadiness({ ...fixture, institutionId: "MINISTRY-OF-EXAMPLE" }, { now }); const realEvidence = evaluatePilotReadiness({ ...fixture, writtenParticipationApproval: { ...fixture.writtenParticipationApproval, documentReference: "APPROVAL-LETTER-001" } }, { now });
  assert.equal(realInstitution.status, "blocked"); assert.equal(realEvidence.status, "blocked");
});
test("expired or unverified consent blocks readiness", () => {
  const expired = evaluatePilotReadiness({ ...fixture, writtenParticipationApproval: { ...fixture.writtenParticipationApproval, expiresAt: "2026-12-29T23:59:59Z" } }, { now }); const unverified = evaluatePilotReadiness({ ...fixture, writtenParticipationApproval: { ...fixture.writtenParticipationApproval, verified: false } }, { now });
  assert.equal(expired.status, "blocked"); assert.equal(unverified.status, "blocked");
});
test("missing sponsor, owner, privacy, security, asset, feedback, and exit controls block readiness", () => {
  for (const patch of [{ sponsor: null }, { technicalOwner: null }, { privacyReview: null }, { securityReview: null }, { assetRights: null }, { feedbackOwner: null }, { exitPlan: null }, { accessRevocationPlan: null }, { dataDisposalPlan: null }]) assert.equal(evaluatePilotReadiness({ ...fixture, ...patch }, { now }).status, "blocked");
});
test("citizen or production data classification and unknown payload fields are rejected", () => {
  const unsafeData = evaluatePilotReadiness({ ...fixture, dataDeclaration: { ...fixture.dataDeclaration, classification: "production-citizen-data" } }, { now }); const unknownPayload = evaluatePilotReadiness({ ...fixture, citizenRecord: "not-allowed" }, { now });
  assert.equal(unsafeData.status, "blocked"); assert.equal(unknownPayload.status, "blocked");
});
test("dry run refuses blocked readiness, missing scenarios, and non-synthetic scenario payloads", () => {
  assert.throws(() => runSyntheticPilotDryRun({ readiness: evaluatePilotReadiness({}, { now }), scenarios, now }), { code: "readiness_blocked" });
  assert.throws(() => runSyntheticPilotDryRun({ readiness: evaluatePilotReadiness(fixture, { now }), scenarios: [], now }), { code: "synthetic_scenarios_required" });
  assert.throws(() => runSyntheticPilotDryRun({ readiness: evaluatePilotReadiness(fixture, { now }), scenarios: [{ id: "SYNTHETIC-SCENARIO-1", status: "pass", evidenceReference: "https://real.example/data" }], now }), { code: "invalid_synthetic_scenario" });
});
test("a failed synthetic scenario yields a failed report without enabling a real pilot", () => {
  const readiness = evaluatePilotReadiness(fixture, { now }); const report = runSyntheticPilotDryRun({ readiness, scenarios: [{ id: "SYNTHETIC-SCENARIO-FAIL-001", status: "fail", evidenceReference: "SYNTHETIC-EVIDENCE-FAIL-001" }], now });
  assert.equal(report.status, "failed"); assert.equal(report.failedScenarioCount, 1); assert.equal(report.noInstitutionEnrolled, true); assert.equal(report.productionAuthorized, false);
});
