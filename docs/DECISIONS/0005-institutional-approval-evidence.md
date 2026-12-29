# ADR 0005: External institutional approval evidence verification

- **Status:** Accepted for offline contract implementation; external integration disabled
- **Date:** 2026-12-30

## Context

The YNDS v1.1 plan includes external institutional approval evidence integration. YNDS must display independently issued decisions without assuming governmental authority or making decisions itself. No legitimate issuer, public trust root, endpoint, or written institutional authorization has been designated in this project context.

## Decision

1. Implement a strict, versioned evidence envelope and offline Ed25519 signature verifier.
2. Inject the issuer/key registry from the trusted host; do not bundle or assume real Yemeni authority keys.
3. Require explicit issuer authorization for each institution and enforce key validity/revocation and envelope expiry.
4. Require an injected atomic replay-claim store; fail closed if unavailable.
5. Return verified metadata only. Do not authorize actions, change Core, or create an approval.
6. Keep integration disabled unless written authorization is independently verified and issuer trust material is explicitly provisioned.
7. No remote discovery/JWKS, credentials, live endpoints, or network calls are included.

## Consequences

- Synthetic tests can validate cryptographic and scope behavior without pretending to represent a real authority.
- Host applications must implement durable atomic replay claims and controlled trust-registry provisioning before any integration is activated.
- A readiness result only permits a separate security review; it does not authorize production activation.
- Canonicalization is a documented deterministic JSON subset, not RFC 8785/JCS; interoperability requires a mutually agreed profile.
- Written institutional authorization and an independently designated issuer remain hard gates.
