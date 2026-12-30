# Institutional Pilot Readiness Dry Run

**Status:** Synthetic-only preflight implementation. No institution is enrolled, no real approval has been verified, and no production pilot is authorized.

## Purpose and authority boundary

This utility validates the shape of a synthetic preflight record and exercises a deterministic dry-run report. It is not an institutional onboarding service, legal authorization check, approval workflow, production deployment gate, or government certification.

Momken remains the technical steward only. The synthetic fixture does not represent a Yemeni institution, government authority, signed consent, actual privacy/security review, or real asset-rights evidence.

## Preflight gates

`evaluatePilotReadiness(input, { now })` checks thirteen fail-closed gates:

1. Synthetic dry-run mode only.
2. Synthetic institution reference only.
3. Written-participation consent attestation with synthetic authority/document references and a valid time window.
4. Named institutional sponsor represented by a synthetic identifier and designation reference.
5. Named technical owner represented by a synthetic identifier and designation reference.
6. Approved bounded scope with synthetic references.
7. Approved privacy review with a synthetic reference and timestamp.
8. Approved security review with a synthetic reference and timestamp.
9. Non-production environment with a synthetic environment reference.
10. Verified synthetic data declaration only.
11. Verified asset-rights attestation using a synthetic reference.
12. Named feedback owner using synthetic identifiers.
13. Approved exit, access-revocation, and data-disposal plan references.

The input contract is closed. Unknown fields are rejected to prevent accidental transfer of personal names, contact details, citizen data, documents, credentials, or other payloads. All references must use the `SYNTHETIC-` namespace. A real institution or evidence reference cannot pass this dry-run evaluator.

## Running the dry run

```sh
node --input-type=module -e '
import { readFile } from "node:fs/promises";
import { evaluatePilotReadiness, runSyntheticPilotDryRun } from "./pilot/readiness.mjs";
const input = JSON.parse(await readFile("pilot/synthetic-readiness-fixture.json", "utf8"));
const scenarios = JSON.parse(await readFile("pilot/synthetic-scenarios.json", "utf8")).scenarios;
const readiness = evaluatePilotReadiness(input);
const report = runSyntheticPilotDryRun({ readiness, scenarios });
console.log(JSON.stringify(report, null, 2));
'
```

The evaluator performs no network calls and writes no database records. Its output contains only synthetic references, gate status codes, scenario results, and explicit flags: `noInstitutionEnrolled: true`, `productionAuthorized: false`, and `citizenDataProcessed: false`.

## Real pilot prerequisites remain separate

A real institutional pilot remains blocked until the responsible institution provides written participation consent, a duly authorized sponsor, a technical owner, a bounded scope, an institution-controlled non-production environment, approved privacy and security reviews, synthetic or irreversibly anonymized data, asset-rights confirmation, feedback ownership, and a documented exit/access-revocation/data-disposal plan.

Those records must be independently reviewed and handled through a separately authorized process. This synthetic evaluator deliberately refuses real identifiers and must not be repurposed as proof that actual prerequisites have been met. Any real onboarding requires a separately designed, security-reviewed workflow and explicit approval.

## Limitations

- A passing dry run proves only that the synthetic fixture satisfies the local preflight contract.
- It does not validate the authenticity of a real letter, the legal authority of a real sponsor, or the quality of an actual privacy/security review.
- It does not contact institutions, create accounts, issue credentials, connect an identity provider, enable an external approval adapter, deploy services, or process citizen data.
- It does not mark Phase 6 complete or authorize production use.
