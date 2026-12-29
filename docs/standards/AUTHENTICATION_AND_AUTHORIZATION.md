# YNDS Authentication and Authorization — Phase 2 Foundation

**Status:** provider-neutral login orchestration and RBAC policy implemented; production identity integration remains gated  
**Package:** `@ynds/authorization`  
**Default policy:** deny by default  
**Session model:** server-side session reference required; no browser token storage

## 1. Trust boundaries

| Boundary | Trusted responsibility | Required control |
| --- | --- | --- |
| Browser | Presents UI and user input only | Never trusted for role, tenant, MFA, or permission decisions |
| Governance API | Enforces every protected action | Server-side RBAC, tenant scope, validation, rate limits, audit events |
| Identity provider | Authenticates the subject and issues signed claims | OIDC issuer/audience validation, signature verification by vetted SDK, nonce, state, PKCE |
| Session store | Tracks session lifecycle and revocation | Server-side persistence, expiry, revocation, rotation, and access control |
| PostgreSQL | Stores operational authorization/session records | Private network, least-privilege credentials, migrations, backups, tenant isolation |
| GitHub Pages | Serves public static assets only | No credentials, private data, authentication, or privileged API runtime |

## 2. Initial technical roles

| Role | Allowed capability boundary | Explicit exclusions |
| --- | --- | --- |
| `ynds-technical-steward` | Technical governance read, contribution review, theme validation, Core maintenance | No national approval, certification, institutional data access without explicit tenant assignment |
| `institution-admin` | Manage one institution's workspace/extensions; scoped user assignment | Cannot grant another institution access or grant privileged steward/admin roles |
| `technical-reviewer` | Review assigned technical contributions and validate themes | Cannot review own submission; no authority to ratify government standards |
| `contributor` | Submit/read authorized contributions | No review or administrative privileges |
| `auditor` | Read authorized audit and institution views | No mutations, role assignment, or exports by default |

The role list is an implementation-level starting point. It does not create government positions or institutional authority. National approval and certification capabilities are intentionally absent and explicitly denied.

## 3. Authorization invariants

1. Missing principal, session, role, permission, or tenant context results in denial.
2. A session is inactive when revoked or expired.
3. Tenant-scoped operations require a resource tenant matching the subject's tenant or an explicit `allowedTenantIds` assignment.
4. No wildcard cross-tenant access is granted to the technical steward.
5. Sensitive operations (`institution:manage`, `extension:manage`, `user:manage`, `audit:export`, `core:maintain`) require MFA assurance in the verified session.
6. A contributor cannot review a contribution they created.
7. Role assignment is constrained to the actor's tenant and a limited non-privileged role set.
8. National approval, government certification, national identity ratification, and binding-standard ratification actions are prohibited in the YNDS authorization model.
9. UI visibility is never a security boundary; every API operation must call the authorization policy.

## 4. OIDC login orchestration contract

The intended flow is OpenID Connect Authorization Code with PKCE (`S256`). `createOidcLoginService`:

1. Creates independent high-entropy `state`, `nonce`, and `code_verifier` values and derives the SHA-256 `code_challenge`.
2. Stores the transaction in a server-side, one-time `OidcTransactionStore` before returning the authorization URL.
3. Atomically consumes the transaction by `state` on callback; replays and unknown states fail closed.
4. Exchanges the authorization code server-side through an injected `OidcIdentityProviderAdapter` using the stored code verifier.
5. Requires a matching ID-token nonce and a verified-claims envelope from a vetted SDK.
6. Validates issuer, audience, expiry, not-before, tenant and role claims; derives MFA from verified `amr` or an explicit provider-specific `acr` allowlist.
7. Creates a server-side session through the injected `SessionStore`; logout revokes that session.

The callback adapter must use exact configured redirect URIs, validate state/nonce, verify ID-token signatures with a maintained OIDC/JWT SDK, and keep client secrets in server-side secret management. This package does not implement JWT cryptography, OIDC discovery, code exchange, cookie transport, or provider logout itself. The application must set the returned session cookie using the secure cookie options and enforce the server-side authorization guard on every protected API route.

No provider has been selected. Do not enable login until an institutionally acceptable provider, issuer, claim contract, trust material, and security review are approved.

## 5. Session lifecycle

The browser should receive only an opaque, rotated session cookie with `HttpOnly`, `Secure` in non-development environments, `SameSite=Lax`, narrow path, and bounded lifetime. The server-side `SessionStore` adapter must bind subject, tenant scope, roles, MFA assurance, issue/expiry timestamps, and revocation state. The `OidcTransactionStore` must atomically consume state to prevent replay. Logout, account disablement, role changes, provider back-channel logout, and security incidents must revoke sessions. The current package defines the login orchestration and store interfaces; durable PostgreSQL session persistence/revocation is a Phase 3 deliverable.

## 6. Threat model and mitigations

| Threat | Mitigation / release gate |
| --- | --- |
| Authorization-code interception | PKCE S256, HTTPS, short-lived code, server-side exchange |
| Login CSRF and replay | Independent state and nonce; one-time transaction consumption |
| Token substitution or forged claims | Vetted SDK signature validation; exact issuer and audience checks |
| Open redirect | Exact allowlisted redirect URI; reject user-supplied redirect destinations |
| Tenant confused-deputy / IDOR | Server-side tenant scope on every resource lookup and mutation; cross-tenant negative tests |
| Privilege escalation | Allowlisted roles, constrained assignment, deny by default, MFA for sensitive actions |
| Reviewer conflict of interest | Separation-of-duties check for self-review |
| Session theft | HttpOnly/Secure/SameSite cookie, short lifetime, rotation, revocation, no browser storage of tokens |
| Secret leakage | Environment/secret manager references only; secret scanning and protected deployment environments |
| False government authority | No national approver/certifier role; external decisions remain independent and Phase 4 gated |

## 7. Current limitations and next gates

- No production identity provider selected or connected.
- No vetted provider SDK adapter or cryptographic ID-token verification is included in this package.
- No PostgreSQL session/transaction store, back-channel logout, account lifecycle UI, or MFA enrollment workflow yet.
- No production API server is wired to this guard; every protected route must enforce it server-side.
- The public governance preview remains static and unauthenticated.

Phase 3 must supply durable PostgreSQL session/transaction storage alongside persistent audit infrastructure. Before production sign-in: select and approve the provider, integrate its vetted SDK, complete threat-model review, run provider integration tests, validate tenant isolation, and configure secrets in a protected environment. No real institution or citizen data is authorized by this foundation.
