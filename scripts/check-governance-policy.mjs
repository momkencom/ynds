import { loadGovernanceContracts, validateGovernanceContracts } from "./governance-policy.mjs";

const { policy, auditSchema } = await loadGovernanceContracts();
const result = validateGovernanceContracts(policy, auditSchema);
if (!result.valid) {
  process.stderr.write(result.errors.map((error) => `- ${error}`).join("\\n") + "\\n");
  process.exitCode = 1;
} else {
  process.stdout.write(`Governance contracts valid: ${result.roleCount} roles; deny-by-default; external approval disabled; audit schema closed.\\n`);
}
