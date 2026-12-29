import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function loadPilotContracts(rootDir = process.cwd()) {
  const [planText, schemaText, checklistText] = await Promise.all([
    readFile(join(rootDir, "pilot/acceptance-plan.json"), "utf8"),
    readFile(join(rootDir, "pilot/conformance-checklist.schema.json"), "utf8"),
    readFile(join(rootDir, "pilot/conformance-checklist.template.json"), "utf8"),
  ]);
  const checklistDocument = JSON.parse(checklistText);
  return { plan: JSON.parse(planText), checklistSchema: JSON.parse(schemaText), checklist: checklistDocument.items };
}

export function validateChecklistEntry(entry) {
  const errors = [];
  const statuses = ["not-started","pass","fail","not-applicable"];
  const roles = ["institution-owner","technical-reviewer","accessibility-reviewer","security-reviewer","steward-reviewer"];
  if (!entry?.id || !/^[a-z][a-z0-9-]*$/u.test(entry.id)) errors.push("Checklist item requires a valid id.");
  if (!entry?.category || !entry?.requirement) errors.push("Checklist item requires a category and requirement.");
  if (typeof entry?.mandatory !== "boolean") errors.push("Checklist item mandatory must be boolean.");
  if (!statuses.includes(entry?.status)) errors.push("Checklist status is invalid.");
  if (!Array.isArray(entry?.evidenceRefs) || new Set(entry.evidenceRefs).size !== entry.evidenceRefs.length) errors.push("Evidence references must be a unique array.");
  if (entry?.reviewerRole !== null && !roles.includes(entry?.reviewerRole)) errors.push("Reviewer role is invalid.");
  if (entry?.reviewedAt !== null && (!entry?.reviewedAt || Number.isNaN(Date.parse(entry.reviewedAt)))) errors.push("reviewedAt must be a valid timestamp or null.");
  if (typeof entry?.notes !== "string" || entry.notes.length > 1000) errors.push("notes must be a string of at most 1000 characters.");
  if (entry?.status === "pass" || entry?.status === "fail") {
    if (!entry.evidenceRefs?.length) errors.push("Pass/fail results require evidence references.");
    if (!entry.reviewerRole || !entry.reviewedAt) errors.push("Pass/fail results require a reviewer and review timestamp.");
  }
  if (entry?.status === "not-started" && (entry.evidenceRefs?.length || entry.reviewerRole || entry.reviewedAt)) errors.push("Not-started items cannot contain review evidence.");
  if (entry?.status === "not-applicable") {
    if (!entry.notes?.trim()) errors.push("Not-applicable items require a rationale in notes.");
    if (entry.mandatory) {
      const exception = entry.exception;
      if (!exception?.rationale?.trim() || !exception?.approvedBy?.trim() || !exception?.approvalReference?.trim() || !exception?.approvedAt || Number.isNaN(Date.parse(exception.approvedAt))) {
        errors.push("Mandatory not-applicable items require a documented institution-authorized exception.");
      }
    }
  }
  if (entry?.status !== "not-applicable" && entry?.exception !== null) errors.push("Exceptions are only valid for not-applicable items.");
  return { valid: errors.length === 0, errors };
}

export function validatePilotPlan(plan, checklistSchema, checklist) {
  const errors = [];
  if (plan?.status !== "proposed") errors.push("Pilot plan must remain proposed until separately authorized.");
  if (plan?.authorityModel !== "non-authoritative-technical-stewardship") errors.push("Pilot plan must preserve the technical-stewardship authority boundary.");
  if (plan?.authorityAndClaims?.momkenRole !== "technical-steward" || plan?.authorityAndClaims?.officialEndorsementClaimed !== false || plan?.authorityAndClaims?.productionAuthorizationGranted !== false) errors.push("Pilot authority and claims boundary is invalid.");
  if (plan?.planningDefaults?.recommendedCohort?.minimum !== 1 || plan?.planningDefaults?.recommendedCohort?.maximum !== 3) errors.push("Recommended cohort must remain a limited 1–3 institution proposal.");
  if (plan?.planningDefaults?.recommendedDurationWeeks !== 8) errors.push("Recommended pilot duration must remain an eight-week planning proposal.");
  const criteria = plan?.selectionCriteria ?? [];
  const ids = criteria.map((item) => item.id);
  if (criteria.length < 8 || new Set(ids).size !== ids.length) errors.push("Selection criteria must contain at least eight unique entries.");
  const preconditions = new Set(plan?.mandatoryPreconditions ?? []);
  for (const required of ["written-participation-consent","named-institutional-sponsor","named-technical-owner","approved-bounded-scope","data-protection-review","non-production-test-environment","synthetic-or-anonymized-data-only","identity-and-asset-rights-verified","documented-exit-and-data-disposal-plan"]) {
    if (!preconditions.has(required)) errors.push(`Missing mandatory precondition: ${required}`);
  }
  const phaseWeeks = (plan?.phases ?? []).reduce((sum, phase) => sum + phase.weeks, 0);
  if (phaseWeeks !== plan?.planningDefaults?.recommendedDurationWeeks || !plan?.phases?.length) errors.push("Pilot phase durations must add up to the proposed duration.");
  const requiredCategories = ["core-isolation","theme-contract","localization","accessibility","responsive","security","privacy","governance","feedback","operations"];
  const categories = new Set(plan?.conformanceChecklist?.requiredCategories ?? []);
  for (const category of requiredCategories) if (!categories.has(category)) errors.push(`Missing conformance category: ${category}`);
  if (plan?.feedbackProcess?.serviceLevelCommitments !== "none") errors.push("The pilot plan must not create an unapproved service-level commitment.");
  if (!String(plan?.feedbackProcess?.dataHandling ?? "").includes("Do not submit citizen information")) errors.push("Feedback data-minimization rule is required.");
  if (!plan?.nonGoals?.some((item) => item.toLowerCase().includes("national certification"))) errors.push("National certification must remain a non-goal.");
  if (!checklistSchema || checklistSchema.additionalProperties !== false || !Array.isArray(checklistSchema.required)) errors.push("Conformance checklist schema must be closed and explicit.");
  if (!Array.isArray(checklist) || checklist.length < 12) errors.push("A complete conformance checklist template is required.");
  const checklistIds = new Set();
  for (const entry of checklist ?? []) {
    if (checklistIds.has(entry.id)) errors.push(`Duplicate checklist item: ${entry.id}`);
    checklistIds.add(entry.id);
    const result = validateChecklistEntry(entry);
    for (const error of result.errors) errors.push(`${entry.id}: ${error}`);
    if (!categories.has(entry.category)) errors.push(`Checklist item uses an undeclared category: ${entry.id}`);
  }
  return { valid: errors.length === 0, errors, criteriaCount: criteria.length, checklistCount: checklist?.length ?? 0, phaseWeeks };
}
