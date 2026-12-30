# ADR 0006: Synthetic-only pilot readiness dry run

- **Status:** Accepted for preparatory implementation only
- **Date:** 2026-12-30

## Context

The v1.1 roadmap defines a conditional institutional pilot that requires written participation consent, named institutional owners, a bounded scope, privacy/security review, a controlled non-production environment, and strict data minimization. No institution has been enrolled and no written approval is present in the project context.

## Decision

1. Implement a local fail-closed readiness evaluator for synthetic fixtures only.
2. Require all references and institution identifiers to use the `SYNTHETIC-` namespace.
3. Reject production mode, production environments, non-synthetic data, unknown fields, and missing/expired preconditions.
4. Require all thirteen gates before a dry-run report can be generated.
5. Generate a redacted report containing synthetic references and status codes only.
6. Perform no network calls, database writes, account creation, identity integration, or institutional contact.
7. Keep real pilot execution blocked until written institutional authorization and separate security/privacy approval are independently verified.

## Consequences

- CI can validate the readiness logic without pretending a real institution has approved participation.
- The fixture is not a signed consent record and its boolean attestations do not prove real authority.
- A passing report means only that a synthetic scenario passed the local contract.
- A separate, security-reviewed onboarding workflow is required for any real pilot.
- Phase 6 remains blocked for actual institutional execution; this ADR does not authorize production deployment.
