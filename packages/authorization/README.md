# @ynds/authorization

Framework-neutral authorization and OIDC integration contracts for YNDS governance services.

## Current capabilities

- Deny-by-default RBAC policy evaluation.
- Explicit technical roles and permissions.
- Tenant-scoped authorization with explicit additional tenant assignments.
- Session expiry/revocation checks and MFA gates for privileged actions.
- Separation of duties for contribution review.
- Restricted institution-scoped role assignment.
- OIDC client configuration validation, Authorization Code + PKCE S256 URL construction, random state/nonce generation, verified-claim mapping, and secure cookie policy.
- TypeScript contracts for provider adapters and durable session stores.

## Security boundary

`mapVerifiedIdentityClaims` accepts claims only after a vetted OIDC provider SDK has verified the ID-token signature, issuer, and audience. The boolean verification envelope is a boundary contract, not cryptographic proof. This package does not parse or verify JWT signatures, fetch discovery/JWKS documents, exchange authorization codes, store sessions, or implement logout. Those responsibilities must be supplied by a vetted provider adapter and a server-side session store.

The package has no national approver, government certifier, or national identity ratifier role. Unknown roles are discarded. Technical stewardship does not confer institutional or national approval authority.

## Production readiness status

This is a policy and integration foundation, not production authentication. No identity provider has been selected or connected. The in-memory test fixtures are not a production session store. Durable session persistence/revocation, provider integration tests, secret management, back-channel logout, and operational security review remain release gates. Do not use the public GitHub Pages preview for authentication or private data.
