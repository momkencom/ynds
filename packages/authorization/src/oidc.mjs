import { createHash, randomBytes, randomUUID } from "node:crypto";

const ALLOWED_ROLES = new Set([
  "ynds-technical-steward", "institution-admin", "technical-reviewer", "contributor", "auditor"
]);

function parseEndpoint(value, label, environment) {
  let url;
  try { url = new URL(value); } catch { throw new TypeError(`${label} must be an absolute URL`); }
  const localDevelopment = environment === "development" && url.protocol === "http:" &&
    ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  if (url.protocol !== "https:" && !localDevelopment) throw new TypeError(`${label} must use HTTPS outside localhost development`);
  if (url.username || url.password || url.hash) throw new TypeError(`${label} must not contain credentials or fragments`);
  return url;
}

export function validateOidcConfig(config, { environment = "production" } = {}) {
  if (!config || typeof config !== "object") throw new TypeError("OIDC configuration is required");
  if (Object.hasOwn(config, "clientSecret")) throw new TypeError("Do not provide a client secret directly; use a server-side secret reference");
  const issuer = parseEndpoint(config.issuer, "issuer", environment);
  const authorizationEndpoint = parseEndpoint(config.authorizationEndpoint, "authorizationEndpoint", environment);
  const tokenEndpoint = parseEndpoint(config.tokenEndpoint, "tokenEndpoint", environment);
  const jwksUri = parseEndpoint(config.jwksUri, "jwksUri", environment);
  const redirectUri = parseEndpoint(config.redirectUri, "redirectUri", environment);
  if (typeof config.clientId !== "string" || !config.clientId.trim()) throw new TypeError("clientId is required");
  const clientAuthMethod = config.clientAuthMethod ?? "client_secret_basic";
  if (!["client_secret_basic", "none"].includes(clientAuthMethod)) throw new TypeError("Unsupported OIDC client authentication method");
  if (clientAuthMethod === "client_secret_basic" && !/^[A-Z][A-Z0-9_]{2,}$/u.test(config.clientSecretEnv ?? "")) {
    throw new TypeError("clientSecretEnv must name a server-side environment secret reference");
  }
  const scopes = Array.isArray(config.scopes) ? [...new Set(config.scopes)] : [];
  if (!scopes.includes("openid")) throw new TypeError("OIDC scopes must include openid");
  return Object.freeze({
    issuer: config.issuer,
    authorizationEndpoint: authorizationEndpoint.href,
    tokenEndpoint: tokenEndpoint.href,
    jwksUri: jwksUri.href,
    clientId: config.clientId.trim(),
    clientAuthMethod,
    ...(clientAuthMethod === "client_secret_basic" ? { clientSecretEnv: config.clientSecretEnv } : {}),
    redirectUri: redirectUri.href,
    scopes: Object.freeze(scopes)
  });
}

export function createOidcTransaction() {
  const state = randomBytes(32).toString("base64url");
  const nonce = randomBytes(32).toString("base64url");
  const codeVerifier = randomBytes(32).toString("base64url");
  const codeChallenge = createHash("sha256").update(codeVerifier).digest("base64url");
  return Object.freeze({ state, nonce, codeVerifier, codeChallenge, codeChallengeMethod: "S256" });
}

export function buildAuthorizationUrl(config, transaction, { environment = "production" } = {}) {
  const safeConfig = validateOidcConfig(config, { environment });
  if (!transaction || !transaction.state || !transaction.nonce || !transaction.codeVerifier || !transaction.codeChallenge || transaction.codeChallengeMethod !== "S256") {
    throw new TypeError("A complete PKCE S256 OIDC transaction is required");
  }
  if ([transaction.state, transaction.nonce, transaction.codeVerifier, transaction.codeChallenge].some((value) => typeof value !== "string" || value.length < 32)) {
    throw new TypeError("OIDC state, nonce, verifier, and challenge must be high entropy");
  }
  const url = new URL(safeConfig.authorizationEndpoint);
  url.searchParams.set("response_type", "code");
  url.searchParams.set("client_id", safeConfig.clientId);
  url.searchParams.set("redirect_uri", safeConfig.redirectUri);
  url.searchParams.set("scope", safeConfig.scopes.join(" "));
  url.searchParams.set("state", transaction.state);
  url.searchParams.set("nonce", transaction.nonce);
  url.searchParams.set("code_challenge", transaction.codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");
  return url.href;
}

export function mapVerifiedIdentityClaims({ claims, verification, expectedIssuer, expectedAudience, now = Math.floor(Date.now() / 1000), roleClaim = "roles", tenantClaim = "tenant_id", mfaAcrValues = [] } = {}) {
  if (verification?.signatureVerified !== true || verification?.issuerVerified !== true || verification?.audienceVerified !== true) {
    throw new TypeError("OIDC signature verification must be completed by a vetted provider SDK");
  }
  if (!claims || claims.iss !== expectedIssuer) throw new TypeError("OIDC issuer mismatch");
  const audiences = Array.isArray(claims.aud) ? claims.aud : [claims.aud];
  if (!audiences.includes(expectedAudience)) throw new TypeError("OIDC audience mismatch");
  if (!Number.isFinite(claims.exp) || claims.exp <= now) throw new TypeError("OIDC identity token is expired");
  if (Number.isFinite(claims.nbf) && claims.nbf > now) throw new TypeError("OIDC identity token is not active yet");
  if (typeof claims.sub !== "string" || !claims.sub) throw new TypeError("OIDC subject is required");
  const tenantId = claims[tenantClaim];
  if (typeof tenantId !== "string" || !tenantId) throw new TypeError("A trusted tenant claim is required");
  const suppliedRoles = Array.isArray(claims[roleClaim]) ? claims[roleClaim] : [];
  const roles = [...new Set(suppliedRoles.filter((role) => ALLOWED_ROLES.has(role)))];
  const methods = Array.isArray(claims.amr) ? claims.amr : [];
  const mfaVerified = methods.includes("mfa") || (Array.isArray(mfaAcrValues) && mfaAcrValues.includes(claims.acr));
  return Object.freeze({ id: claims.sub, issuer: claims.iss, tenantId, roles: Object.freeze(roles), mfaVerified });
}

export function getSessionCookieOptions({ environment = "production", maxAgeSeconds = 1800 } = {}) {
  if (!Number.isInteger(maxAgeSeconds) || maxAgeSeconds < 60 || maxAgeSeconds > 43_200) throw new RangeError("Session cookie max age must be between 60 and 43200 seconds");
  return Object.freeze({ httpOnly: true, secure: environment !== "development", sameSite: "Lax", path: "/", maxAge: maxAgeSeconds });
}

export function createOidcLoginService({ config, provider, transactionStore, sessionStore, environment = "production", clock = () => Date.now(), sessionIdFactory = randomUUID, maxAgeSeconds = 1800, roleClaim = "roles", tenantClaim = "tenant_id", mfaAcrValues = [] } = {}) {
  const safeConfig = validateOidcConfig(config, { environment });
  getSessionCookieOptions({ environment, maxAgeSeconds });
  if (typeof provider?.exchangeAuthorizationCode !== "function") throw new TypeError("A vetted OIDC identity provider adapter is required");
  if (typeof transactionStore?.save !== "function" || typeof transactionStore?.consume !== "function") throw new TypeError("A one-time server-side OIDC transaction store is required");
  if (typeof sessionStore?.create !== "function" || typeof sessionStore?.revoke !== "function") throw new TypeError("A server-side SessionStore is required");
  if (typeof clock !== "function" || typeof sessionIdFactory !== "function") throw new TypeError("clock and sessionIdFactory must be functions");
  return Object.freeze({
    async beginLogin() {
      const transaction = createOidcTransaction();
      await transactionStore.save(transaction);
      return Object.freeze({ authorizationUrl: buildAuthorizationUrl(safeConfig, transaction, { environment }) });
    },
    async completeLogin({ code, state } = {}) {
      if (typeof code !== "string" || !code || typeof state !== "string" || !state) throw new TypeError("Authorization code and state are required");
      const transaction = await transactionStore.consume(state);
      if (!transaction || transaction.state !== state) throw new Error("OIDC state is missing, invalid, or already consumed");
      const response = await provider.exchangeAuthorizationCode({ code, codeVerifier: transaction.codeVerifier, redirectUri: safeConfig.redirectUri });
      if (!response?.claims || response.claims.nonce !== transaction.nonce) throw new Error("OIDC nonce mismatch");
      const identity = mapVerifiedIdentityClaims({
        claims: response.claims, verification: response.verification, expectedIssuer: safeConfig.issuer,
        expectedAudience: safeConfig.clientId, now: Math.floor(clock() / 1000), roleClaim, tenantClaim, mfaAcrValues
      });
      const issuedAt = clock();
      if (!Number.isFinite(issuedAt)) throw new TypeError("clock must return a finite Unix timestamp in milliseconds");
      const sessionId = sessionIdFactory();
      if (typeof sessionId !== "string" || !sessionId) throw new TypeError("sessionIdFactory must return a non-empty string");
      const session = Object.freeze({
        id: sessionId, subjectId: identity.id, tenantId: identity.tenantId, roles: [...identity.roles],
        allowedTenantIds: [], issuedAt, expiresAt: issuedAt + maxAgeSeconds * 1000, revokedAt: null,
        mfaVerified: identity.mfaVerified
      });
      await sessionStore.create(session);
      const principal = Object.freeze({
        id: identity.id, roles: [...identity.roles], tenantId: identity.tenantId, allowedTenantIds: [],
        session: Object.freeze({ id: session.id, expiresAt: session.expiresAt, revoked: false, mfaVerified: session.mfaVerified })
      });
      return Object.freeze({ principal, session });
    },
    async logout({ sessionId } = {}) {
      if (typeof sessionId !== "string" || !sessionId) throw new TypeError("sessionId is required");
      return sessionStore.revoke(sessionId, clock());
    }
  });
}
