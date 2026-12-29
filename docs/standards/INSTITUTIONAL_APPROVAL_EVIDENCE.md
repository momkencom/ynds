# Institutional Approval Evidence Verification

**Status:** Offline verification contract implemented. External integration remains disabled and unconfigured.

## Authority boundary

YNDS is a technical record-and-display system. It does not make institutional or governmental decisions, ratify standards, authorize official identity, or certify an institution. A verified envelope means only that its bytes were signed by a key explicitly trusted by the host's independently governed issuer registry and that the envelope passed the configured scope and validity checks. It does not prove the underlying decision was lawful or substantively correct.

## Envelope and signature

The `@ynds/authorization/approval-evidence` package accepts a strict version `1.0` envelope containing authority ID, decision ID, decision (`approved`, `rejected`, `returned`), UTC issue/expiry timestamps, evidence reference, institution ID, key ID, and an Ed25519 signature.

The signature covers a deterministic JSON serialization of every envelope field except `signature`; object keys are sorted lexicographically and values are restricted by the envelope validator. The verifier rejects unknown/missing fields, malformed identifiers, invalid dates, unsupported decisions, invalid key types, and invalid signatures.

The issuer registry is injected by the trusted host and is empty by default. A key must be active, belong to the envelope authority, explicitly allow the target institution, and be within its validity window. Revoked/suspended/unknown keys fail closed. No remote JWKS, discovery endpoint, trust-on-first-use, or implicit public-key source exists.

## Replay and persistence boundary

The verifier requires a `claimDecisionId` callback and fails closed if it is absent, unavailable, or reports a duplicate. Production implementations must back this callback with an atomic unique constraint over `(authority_id, institution_id, decision_id)` and must coordinate the claim with evidence persistence. An in-memory set is suitable only for isolated tests and is not a production replay defense.

The verifier returns verified decision metadata only. It does not grant permissions, execute approval actions, mutate Core tokens, alter institution extensions, or write a governance decision. Any application action still requires the existing authorization service and a separately defined workflow.

## Activation gate

`evaluateApprovalIntegrationReadiness` returns disabled unless all of the following are true:

1. The host explicitly enables the integration.
2. A written authorization record has been independently verified and includes an opaque document reference and verification timestamp.
3. At least one active issuer key exists for that authorized authority.

A positive readiness result means only that a separate security review can begin. It is not permission to go live. Real activation additionally requires documented authority designation, key custody and rotation procedures, revocation channel, privacy/legal review, operational monitoring, incident response, and a separate explicit deployment approval. These controls must be provisioned out-of-band by authorized operators; they must not be self-issued by Momken or YNDS.

## Key lifecycle and operations

- Provision public keys only from an independently verified authority source; retain the source reference and approval record outside this repository.
- Keep private signing keys with the issuer, never in YNDS or application configuration.
- Store verifier public keys in a controlled server-side trust registry; do not put secrets or credentials on GitHub Pages.
- Rotate keys with explicit validity windows and an overlap period approved by the issuer.
- Revoke compromised keys immediately through the controlled registry; suspended or revoked keys are never accepted.
- Monitor unknown issuer/key, invalid signature, expired evidence, scope mismatch, duplicate decision, and replay-store failures without logging sensitive evidence payloads.
- Define retention and legal-hold rules with the responsible institution before storing production evidence.

## Test data and limitations

Tests generate ephemeral Ed25519 key pairs at runtime and use synthetic authority/institution identifiers. They are not Yemeni government keys, real approvals, or evidence of institutional participation. No issuer, endpoint, credential, trust root, or live integration is configured by this change.

The current canonicalization is a package-specific deterministic JSON subset, not a claim of RFC 8785/JCS conformance. If interoperability with a third-party signer is required, both parties must adopt and test an agreed canonicalization profile before issuer onboarding.
