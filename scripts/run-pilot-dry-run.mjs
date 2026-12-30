import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { evaluatePilotReadiness, runSyntheticPilotDryRun } from "../pilot/readiness.mjs";

const root = fileURLToPath(new URL("../", import.meta.url));
const input = JSON.parse(await readFile(join(root, "pilot/synthetic-readiness-fixture.json"), "utf8"));
const scenariosDocument = JSON.parse(await readFile(join(root, "pilot/synthetic-scenarios.json"), "utf8"));
if (scenariosDocument.synthetic !== true) throw new Error("Pilot dry run requires the synthetic fixture marker.");
const readiness = evaluatePilotReadiness(input);
if (readiness.status !== "ready-for-synthetic-dry-run") {
  process.stderr.write(`${JSON.stringify(readiness, null, 2)}\n`);
  process.exitCode = 1;
} else {
  const report = runSyntheticPilotDryRun({ readiness, scenarios: scenariosDocument.scenarios });
  process.stdout.write(`${JSON.stringify(report, null, 2)}\n`);
  if (report.status !== "passed") process.exitCode = 1;
}
