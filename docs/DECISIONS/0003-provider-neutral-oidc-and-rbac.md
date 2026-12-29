# ADR 0003: Provider-neutral OIDC and server-side RBAC

- **Status:** Accepted for Phase 2 foundation
- **Date:** 2026-12-30
- **Decision scope:** Technical integration contract only; no identity provider selected

## Context

The governance portal requires authenticated administration and institution-scoped permissions. The identity provider and its assurance, tenant, and lifecycle capabilities have not been formally selected. Implementing provider-specific behavior before those requirements are known would create avoidable coupling and could imply an institutional identity relationship that does not exist.

## Decision

1. Define a provider-neutral OIDC Authorization Code + PKCE (`S256`) contract.
2. Delegate ID-token signature verification and OIDC discovery to a maintained, vetted SDK/provider adapter; do not implement JWT cryptography manually.
3. Keep authorization in a framework-neutral server-side policy package with deny-by-default RBAC, explicit tenant scoping, MFA gates, and separation of duties.
4. Use an allowlisted set of technical roles only. YNDS cannot assign national approver, government certifier, or national identity ratifier roles.
5. Keep client secrets server-side and reference secret values by environment/secret-manager key only.
6. Define session-store and provider-adapter boundaries now; implement durable session persistence/revocation and provider integration only after the identity provider and PostgreSQL operational store are approved.
7. Keep the GitHub Pages preview public, static, and unauthenticated.

## Consequences

- Authorization rules can be tested independently of the eventual provider and web framework.
- Provider selection remains an explicit institutional decision rather than a hidden technical assumption.
- Production login is not available until a vetted adapter, persistent session store, secret management, and security review are completed.
- Phase 3 must supply durable session storage/revocation alongside persistent audit infrastructure, or Phase 2 cannot be marked production-ready.

## Rejected alternatives

- **Hand-written JWT verification:** rejected due to cryptographic and protocol risk.
- **Browser-side RBAC:** rejected because browser controls are not an authorization boundary.
- **Long-lived browser tokens/localStorage:** rejected due to token theft and revocation limitations.
- **Hard-coded institutional identity provider:** deferred pending institutional requirements and written acceptance.
- **YNDS-created national approver role:** rejected because YNDS/Momken have no national approval authority.
