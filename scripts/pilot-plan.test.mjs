import test from "node:test";
import assert from "node:assert/strict";
import { loadPilotContracts, validateChecklistEntry, validatePilotPlan } from "./pilot-plan.mjs";

test("pilot plan is proposed, non-authoritative, and complete", async () => {
  const { plan, checklistSchema, checklist } = await loadPilotContracts();
  const result = validatePilotPlan(plan, checklistSchema, checklist);
  assert.equal(result.valid, true, result.errors.join("; "));
  assert.equal(result.criteriaCount, 11);
  assert.equal(result.checklistCount, 16);
  assert.equal(result.phaseWeeks, 8);
  assert.equal(plan.status, "proposed");
  assert.equal(plan.authorityAndClaims.officialEndorsementClaimed, false);
  assert.equal(plan.authorityAndClaims.productionAuthorizationGranted, false);
});

test("selection and onboarding gates require explicit written consent, sponsor, and data protection", async () => {
  const { plan, checklistSchema, checklist } = await loadPilotContracts();
  const mutated = structuredClone(plan);
  mutated.mandatoryPreconditions = mutated.mandatoryPreconditions.filter((item) => item !== "written-participation-consent");
  const result = validatePilotPlan(mutated, checklistSchema, checklist);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("written-participation-consent")));
});

test("pilot duration and cohort are planning defaults, not open-ended promises", async () => {
  const { plan, checklistSchema, checklist } = await loadPilotContracts();
  const mutated = structuredClone(plan);
  mutated.planningDefaults.recommendedDurationWeeks = 12;
  const result = validatePilotPlan(mutated, checklistSchema, checklist);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("eight-week")));
});

test("pilot cannot claim endorsement or production authorization", async () => {
  const { plan, checklistSchema, checklist } = await loadPilotContracts();
  const mutated = structuredClone(plan);
  mutated.authorityAndClaims.officialEndorsementClaimed = true;
  const result = validatePilotPlan(mutated, checklistSchema, checklist);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("authority and claims")));
});

test("all conformance categories are represented in the checklist", async () => {
  const { plan, checklistSchema, checklist } = await loadPilotContracts();
  const mutated = structuredClone(plan);
  mutated.conformanceChecklist.requiredCategories = ["theme-contract"];
  const result = validatePilotPlan(mutated, checklistSchema, checklist);
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("core-isolation")));
});

test("pass requires evidence, reviewer, and timestamp", () => {
  const result = validateChecklistEntry({
    id:"test-item",category:"accessibility",requirement:"Keyboard works",mandatory:true,status:"pass",
    evidenceRefs:[],reviewerRole:null,reviewedAt:null,notes:"",exception:null
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("evidence references")));
  assert.ok(result.errors.some((error) => error.includes("reviewer and review timestamp")));
});

test("mandatory not-applicable item requires an institution-authorized exception reference", () => {
  const result = validateChecklistEntry({
    id:"english-ltr",category:"localization",requirement:"English not used",mandatory:true,status:"not-applicable",
    evidenceRefs:[],reviewerRole:null,reviewedAt:null,notes:"English journey is outside this pilot scope.",exception:null
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("institution-authorized exception")));
});

test("documented mandatory not-applicable exception is accepted with provenance", () => {
  const result = validateChecklistEntry({
    id:"english-ltr",category:"localization",requirement:"English not used",mandatory:true,status:"not-applicable",
    evidenceRefs:[],reviewerRole:null,reviewedAt:null,notes:"English journey is outside this pilot scope.",
    exception:{rationale:"The scoped pilot has no English user journey.",approvedBy:"institution-sponsor",approvalReference:"decision-17",approvedAt:"2026-12-29T20:00:00Z"}
  });
  assert.equal(result.valid, true, result.errors.join("; "));
});

test("failed checklist items require evidence and reviewer traceability", () => {
  const result = validateChecklistEntry({
    id:"keyboard-review",category:"accessibility",requirement:"Keyboard review",mandatory:true,status:"fail",
    evidenceRefs:["evidence://pilot/keyboard-01"],reviewerRole:"accessibility-reviewer",reviewedAt:"2026-12-29T20:00:00Z",notes:"Focus is lost.",exception:null
  });
  assert.equal(result.valid, true, result.errors.join("; "));
});

test("checklist rejects invalid statuses and unapproved exception objects", () => {
  const result = validateChecklistEntry({
    id:"x",category:"accessibility",requirement:"Check",mandatory:true,status:"approved",
    evidenceRefs:[],reviewerRole:null,reviewedAt:null,notes:"",exception:{rationale:"skip"}
  });
  assert.equal(result.valid, false);
  assert.ok(result.errors.some((error) => error.includes("status is invalid")));
  assert.ok(result.errors.some((error) => error.includes("Exceptions are only valid")));
});

test("feedback policy forbids citizen data and creates no response SLA", async () => {
  const { plan, checklistSchema, checklist } = await loadPilotContracts();
  assert.equal(plan.feedbackProcess.serviceLevelCommitments, "none");
  assert.ok(plan.feedbackProcess.dataHandling.includes("Do not submit citizen information"));
  assert.equal(validatePilotPlan(plan, checklistSchema, checklist).valid, true);
});
