import { loadPilotContracts } from "./pilot-plan.mjs";
import { validatePilotPlan } from "./pilot-plan.mjs";

const { plan, checklistSchema, checklist } = await loadPilotContracts();
const result = validatePilotPlan(plan, checklistSchema, checklist);
if (!result.valid) {
  process.stderr.write(result.errors.map((error) => `- ${error}`).join("\n") + "\n");
  process.exitCode = 1;
} else {
  process.stdout.write(`Pilot plan valid: ${result.criteriaCount} selection criteria, ${result.checklistCount} checklist items, ${result.phaseWeeks}-week proposed schedule.\n`);
}
