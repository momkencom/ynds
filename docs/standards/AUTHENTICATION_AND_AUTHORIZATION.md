# YNDS Authentication and Authorization — Phase 2 Foundation

**Status:** provider-neutral contract implemented; production identity integration not enabled  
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

## 4. OIDC integration contract

The intended flow is OpenID Connect Authorization Code with PKCE (`S256`). The implementation creates independent high-entropy `state`, `nonce`, and `code_verifier` values, derives the SHA-256 `code_challenge`, and constructs the authorization request. The callback adapter must:

- Require exact configured redirect URIs and validate `state` and `nonce`.
- Exchange the authorization code server-side using the code verifier.
- Verify the ID-token signature, issuer, audience, expiry, and relevant claims with a maintained OIDC/JWT SDK.
- Validate tenant and role claims against an explicit, reviewed claim-mapping configuration.
- Derive MFA assurance only from verified provider claims (`amr` and a provider-specific allowlist of `acr` values), never from browser input.
- Keep client secrets in server-side secret management referenced by environment variable name; never store raw values in repository files or static assets.
- Avoid persistent tokens in `localStorage` or `sessionStorage`.

No provider has been selected. The OIDC builder does not perform discovery, code exchange, signature verification, or logout. Do not enable login until an institutionally acceptable provider, issuer, claim contract, trust material, and security review are approved.

## 5. Session lifecycle

The browser should receive only an opaque, rotated session cookie with `HttpOnly`, `Secure` in non-development environments, `SameSite=Lax`, narrow path, and bounded lifetime. The server-side `SessionStore` adapter must bind subject, tenant scope, roles, MFA assurance, issue/expiry timestamps, and revocation state. The `OidcIdentityProviderAdapter` contract defines authorization URL creation, server-side code exchange, and optional logout-token verification. Logout, account disablement, role changes, provider back-channel logout, and security incidents must revoke sessions. The current package defines these interfaces and cookie options only; durable session storage and revocation are not implemented yet and must be delivered with the PostgreSQL operational store.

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
- No OIDC discovery, token exchange, or cryptographic ID-token verification is implemented here; use a vetted SDK in the server adapter.
- No persistent session store, revocation list, back-channel logout, account lifecycle UI, or MFA enrollment workflow yet.
- No production API middleware integration; the policy engine must be enforced by the backend in every protected route.
- The public governance preview remains static and unauthenticated.

Before production sign-in: select and approve the provider, implement the adapter and durable session store, integrate server middleware, complete threat-model review, run provider integration tests, validate tenant isolation, and configure secrets in a protected environment. No real institution or citizen data is authorized by this foundation.
