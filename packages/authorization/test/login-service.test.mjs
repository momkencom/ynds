import test from "node:test";
import assert from "node:assert/strict";
import { createAuthorizationGuard } from "../src/index.mjs";
import { createOidcLoginService } from "../src/oidc.mjs";

const config = {
  issuer: "https://identity.example.test", authorizationEndpoint: "https://identity.example.test/authorize",
  tokenEndpoint: "https://identity.example.test/token", jwksUri: "https://identity.example.test/.well-known/jwks.json",
  clientId: "ynds-governance", clientAuthMethod: "client_secret_basic", clientSecretEnv: "YNDS_OIDC_CLIENT_SECRET",
  redirectUri: "https://governance.example.test/auth/callback", scopes: ["openid", "profile"]
};

function createTestStores() {
  const transactions = new Map();
  const sessions = new Map();
  return {
    transactions,
    sessions,
    transactionStore: {
      async save(transaction) { transactions.set(transaction.state, transaction); },
      async consume(state) { const value = transactions.get(state) ?? null; transactions.delete(state); return value; }
    },
    sessionStore: {
      async create(record) { sessions.set(record.id, { ...record }); },
      async getById(id) { return sessions.has(id) ? { ...sessions.get(id) } : null; },
      async revoke(id, revokedAt) {
        const record = sessions.get(id);
        if (!record) return false;
        record.revokedAt = revokedAt;
        return true;
      },
      async revokeAllForSubject(subjectId, revokedAt) {
        let count = 0;
        for (const record of sessions.values()) if (record.subjectId === subjectId && record.revokedAt == null) { record.revokedAt = revokedAt; count += 1; }
        return count;
      }
    }
  };
}

test("OIDC login consumes state once, validates nonce, persists a scoped session, and revokes it on logout", async () => {
  const stores = createTestStores();
  let savedTransaction;
  const provider = {
    async exchangeAuthorizationCode({ code, codeVerifier, redirectUri }) {
      assert.equal(code, "one-time-code");
      assert.ok(codeVerifier.length >= 43);
      assert.equal(redirectUri, config.redirectUri);
      return {
        claims: {
          iss: config.issuer, aud: [config.clientId], sub: "subject-42", exp: 2_000, nbf: 900,
          nonce: savedTransaction.nonce, tenant_id: "DEMO-A", roles: ["contributor"], amr: ["pwd", "mfa"]
        },
        verification: { signatureVerified: true, issuerVerified: true, audienceVerified: true }
      };
    }
  };
  const service = createOidcLoginService({
    config, provider, transactionStore: {
      async save(transaction) { savedTransaction = transaction; await stores.transactionStore.save(transaction); },
      consume: (state) => stores.transactionStore.consume(state)
    },
    sessionStore: stores.sessionStore, clock: () => 1_000_000, sessionIdFactory: () => "session-demo-1"
  });
  const { authorizationUrl } = await service.beginLogin();
  const state = new URL(authorizationUrl).searchParams.get("state");
  const authenticated = await service.completeLogin({ code: "one-time-code", state });
  assert.equal(authenticated.principal.id, "subject-42");
  assert.equal(authenticated.principal.tenantId, "DEMO-A");
  assert.equal(authenticated.principal.session.mfaVerified, true);
  assert.equal(authenticated.session.expiresAt, 2_800_000);
  assert.equal(stores.sessions.has("session-demo-1"), true);
  await assert.rejects(service.completeLogin({ code: "replay", state }), /already consumed/u);
  assert.equal(await service.logout({ sessionId: "session-demo-1" }), true);
  assert.equal(stores.sessions.get("session-demo-1").revokedAt, 1_000_000);
});

test("OIDC login fails closed on nonce mismatch and does not create a session", async () => {
  const stores = createTestStores();
  const service = createOidcLoginService({
    config,
    provider: { async exchangeAuthorizationCode() { return {
      claims: { iss: config.issuer, aud: config.clientId, sub: "subject-42", exp: 2_000, tenant_id: "DEMO-A", roles: ["contributor"], nonce: "wrong-nonce" },
      verification: { signatureVerified: true, issuerVerified: true, audienceVerified: true }
    }; } },
    transactionStore: stores.transactionStore, sessionStore: stores.sessionStore, clock: () => 1_000_000
  });
  const { authorizationUrl } = await service.beginLogin();
  const state = new URL(authorizationUrl).searchParams.get("state");
  await assert.rejects(service.completeLogin({ code: "code", state }), /nonce mismatch/u);
  assert.equal(stores.sessions.size, 0);
});

test("server-side authorization guard loads sessions and enforces tenant scope", async () => {
  const stores = createTestStores();
  await stores.sessionStore.create({
    id: "session-demo-2", subjectId: "subject-42", tenantId: "DEMO-A", roles: ["contributor"],
    allowedTenantIds: [], issuedAt: 900_000, expiresAt: 2_000_000, revokedAt: null, mfaVerified: false
  });
  const guard = createAuthorizationGuard({ sessionStore: stores.sessionStore, clock: () => 1_000_000 });
  assert.equal((await guard({ sessionId: "session-demo-2", action: "contribution:read", resource: { tenantId: "DEMO-A" } })).allowed, true);
  assert.equal((await guard({ sessionId: "session-demo-2", action: "contribution:read", resource: { tenantId: "DEMO-B" } })).reason, "tenant_scope_denied");
  assert.equal((await guard({ sessionId: "missing", action: "contribution:read", resource: { tenantId: "DEMO-A" } })).reason, "session_not_found");
  assert.equal((await guard({ action: "contribution:read", resource: { tenantId: "DEMO-A" } })).reason, "unauthenticated");
});
