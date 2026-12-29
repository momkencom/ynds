import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { authorize, canAssignRole, isSessionActive } from "../src/index.mjs";
import { buildAuthorizationUrl, createOidcTransaction, getSessionCookieOptions, mapVerifiedIdentityClaims, validateOidcConfig } from "../src/oidc.mjs";

const activeSession = (overrides = {}) => ({ id: "sess-demo-1", expiresAt: 2_000_000, revoked: false, mfaVerified: false, ...overrides });
const principal = (overrides = {}) => ({ id: "user-demo-1", roles: ["contributor"], tenantId: "DEMO-A", allowedTenantIds: [], session: activeSession(), ...overrides });
const oidcConfig = (overrides = {}) => ({
  issuer: "https://identity.example.test",
  authorizationEndpoint: "https://identity.example.test/authorize",
  tokenEndpoint: "https://identity.example.test/token",
  jwksUri: "https://identity.example.test/.well-known/jwks.json",
  clientId: "ynds-governance",
  clientAuthMethod: "client_secret_basic",
  clientSecretEnv: "YNDS_OIDC_CLIENT_SECRET",
  redirectUri: "https://governance.example.test/auth/callback",
  scopes: ["openid", "profile", "email"],
  ...overrides
});

test("authorization denies anonymous or incomplete principals by default", () => {
  assert.deepEqual(authorize({ principal: null, action: "contribution:read", resource: { tenantId: "DEMO-A" }, now: 1_000_000 }), { allowed: false, reason: "unauthenticated" });
  assert.equal(authorize({ principal: principal({ roles: [] }), action: "core:read", now: 1_000_000 }).allowed, false);
});

test("authorization denies expired and revoked sessions", () => {
  assert.equal(isSessionActive(activeSession({ expiresAt: 999_999 }), 1_000_000), false);
  assert.equal(isSessionActive(activeSession({ revoked: true }), 1_000_000), false);
  assert.equal(authorize({ principal: principal({ session: activeSession({ revoked: true }) }), action: "contribution:submit", resource: { tenantId: "DEMO-A" }, now: 1_000_000 }).reason, "session_revoked");
});

test("contributor can submit only within the assigned institution", () => {
  const actor = principal();
  assert.equal(authorize({ principal: actor, action: "contribution:submit", resource: { tenantId: "DEMO-A", createdBy: actor.id }, now: 1_000_000 }).allowed, true);
  assert.equal(authorize({ principal: actor, action: "contribution:submit", resource: { tenantId: "DEMO-B" }, now: 1_000_000 }).reason, "tenant_scope_denied");
});

test("reviewers cannot review their own submissions but can review assigned peer work", () => {
  const reviewer = principal({ roles: ["technical-reviewer"] });
  assert.equal(authorize({ principal: reviewer, action: "contribution:review", resource: { tenantId: "DEMO-A", createdBy: reviewer.id }, now: 1_000_000 }).reason, "separation_of_duties");
  assert.equal(authorize({ principal: reviewer, action: "contribution:review", resource: { tenantId: "DEMO-A", createdBy: "another-user" }, now: 1_000_000 }).allowed, true);
});

test("privileged operations require MFA assurance from the verified session", () => {
  const admin = principal({ roles: ["institution-admin"] });
  assert.equal(authorize({ principal: admin, action: "institution:manage", resource: { tenantId: "DEMO-A" }, now: 1_000_000 }).reason, "mfa_required");
  assert.equal(authorize({ principal: { ...admin, session: activeSession({ mfaVerified: true }) }, action: "institution:manage", resource: { tenantId: "DEMO-A" }, now: 1_000_000 }).allowed, true);
});

test("YNDS policy never grants national approval or government certification authority", () => {
  const steward = principal({ roles: ["ynds-technical-steward", "national-approver"], session: activeSession({ mfaVerified: true }) });
  assert.equal(authorize({ principal: steward, action: "national:approve", resource: { tenantId: "DEMO-A" }, now: 1_000_000 }).reason, "prohibited_authority_action");
  assert.equal(authorize({ principal: steward, action: "government:certify", resource: { tenantId: "DEMO-A" }, now: 1_000_000 }).reason, "prohibited_authority_action");
});

test("institution administrators can assign only non-privileged roles in their own tenant", () => {
  const admin = principal({ roles: ["institution-admin"], session: activeSession({ mfaVerified: true }) });
  assert.equal(canAssignRole({ actor: admin, targetRole: "contributor", targetTenantId: "DEMO-A", now: 1_000_000 }).allowed, true);
  assert.equal(canAssignRole({ actor: admin, targetRole: "institution-admin", targetTenantId: "DEMO-A", now: 1_000_000 }).allowed, false);
  assert.equal(canAssignRole({ actor: admin, targetRole: "auditor", targetTenantId: "DEMO-B", now: 1_000_000 }).allowed, false);
  assert.equal(canAssignRole({ actor: admin, targetRole: "national-approver", targetTenantId: "DEMO-A", now: 1_000_000 }).allowed, false);
  assert.equal(canAssignRole({ actor: admin, targetRole: "auditor", targetTenantId: "", now: 1_000_000 }).reason, "tenant_scope_missing");
});

test("OIDC configuration requires HTTPS and rejects inline client secrets", () => {
  assert.equal(validateOidcConfig(oidcConfig()).clientId, "ynds-governance");
  assert.equal(validateOidcConfig(oidcConfig()).issuer, "https://identity.example.test");
  assert.equal(validateOidcConfig(oidcConfig({ issuer: "https://identity.example.test/" })).issuer, "https://identity.example.test/");
  assert.throws(() => validateOidcConfig(oidcConfig({ issuer: "http://identity.example.test" })), /HTTPS/u);
  assert.throws(() => validateOidcConfig(oidcConfig({ clientSecret: "do-not-commit" })), /secret reference/u);
  assert.throws(() => validateOidcConfig(oidcConfig({ scopes: ["profile", "email"] })), /openid/u);
});

test("OIDC transaction uses independent state, nonce, and PKCE S256 values", () => {
  const transaction = createOidcTransaction();
  assert.ok(transaction.state.length >= 32);
  assert.ok(transaction.nonce.length >= 32);
  assert.ok(transaction.codeVerifier.length >= 43);
  assert.ok(transaction.codeChallenge.length >= 43);
  assert.notEqual(transaction.state, transaction.nonce);
  assert.notEqual(transaction.codeVerifier, transaction.codeChallenge);
  const url = new URL(buildAuthorizationUrl(oidcConfig(), transaction));
  assert.equal(url.searchParams.get("response_type"), "code");
  assert.equal(url.searchParams.get("code_challenge_method"), "S256");
  assert.equal(url.searchParams.get("code_challenge"), transaction.codeChallenge);
  assert.equal(url.searchParams.get("state"), transaction.state);
  assert.equal(url.searchParams.get("nonce"), transaction.nonce);
  assert.throws(() => buildAuthorizationUrl(oidcConfig(), { ...transaction, state: "short" }), /high entropy/u);
});

test("verified identity mapping checks issuer, audience, expiry, tenant and trusted MFA claims", () => {
  const claims = { iss: "https://identity.example.test", aud: ["ynds-governance"], sub: "subject-42", exp: 2_000, nbf: 900, tenant_id: "DEMO-A", roles: ["institution-admin", "national-approver"], amr: ["pwd", "mfa"] };
  const verification = { signatureVerified: true, issuerVerified: true, audienceVerified: true };
  const mapped = mapVerifiedIdentityClaims({ claims, verification, expectedIssuer: "https://identity.example.test", expectedAudience: "ynds-governance", now: 1_000 });
  assert.equal(mapped.id, "subject-42");
  assert.equal(mapped.tenantId, "DEMO-A");
  assert.deepEqual(mapped.roles, ["institution-admin"]);
  assert.equal(mapped.mfaVerified, true);
  const acrMapped = mapVerifiedIdentityClaims({ claims: { ...claims, amr: ["pwd"], acr: "urn:example:mfa" }, verification, expectedIssuer: claims.iss, expectedAudience: "ynds-governance", now: 1_000, mfaAcrValues: ["urn:example:mfa"] });
  assert.equal(acrMapped.mfaVerified, true);
  assert.throws(() => mapVerifiedIdentityClaims({ claims, verification: { signatureVerified: false, issuerVerified: true, audienceVerified: true }, expectedIssuer: claims.iss, expectedAudience: "ynds-governance", now: 1_000 }), /signature verification/u);
  assert.throws(() => mapVerifiedIdentityClaims({ claims: { ...claims, exp: 999 }, verification, expectedIssuer: claims.iss, expectedAudience: "ynds-governance", now: 1_000 }), /expired/u);
});

test("session cookies are HTTP-only, SameSite Lax, and Secure outside development", () => {
  const production = getSessionCookieOptions({ environment: "production", maxAgeSeconds: 1800 });
  assert.equal(production.httpOnly, true);
  assert.equal(production.secure, true);
  assert.equal(production.sameSite, "Lax");
  assert.equal(production.maxAge, 1800);
  assert.equal(getSessionCookieOptions({ environment: "development", maxAgeSeconds: 1800 }).secure, false);
});

test("package declares provider and durable session-store adapter interfaces", async () => {
  const sessionTypes = await readFile(new URL("../src/index.d.ts", import.meta.url), "utf8");
  const providerTypes = await readFile(new URL("../src/oidc.d.ts", import.meta.url), "utf8");
  assert.match(sessionTypes, /export interface SessionStore/u);
  assert.match(sessionTypes, /revokeAllForSubject/u);
  assert.match(providerTypes, /export interface OidcIdentityProviderAdapter/u);
  assert.match(providerTypes, /exchangeAuthorizationCode/u);
  assert.match(providerTypes, /verifyLogoutToken/u);
});
