import type { SessionRecord, SessionStore, AuthorizationPrincipal } from "./index.mjs";

export interface OidcClientConfig {
  issuer: string; authorizationEndpoint: string; tokenEndpoint: string; jwksUri: string; clientId: string;
  clientAuthMethod?: "client_secret_basic" | "none"; clientSecretEnv?: string; redirectUri: string; scopes: string[];
}
export interface OidcTransaction { state: string; nonce: string; codeVerifier: string; codeChallenge: string; codeChallengeMethod: "S256"; }
export interface VerifiedOidcClaims {
  claims: Record<string, unknown>;
  verification: { signatureVerified: true; issuerVerified: true; audienceVerified: true };
}
export interface OidcIdentityProviderAdapter {
  exchangeAuthorizationCode(input: { code: string; codeVerifier: string; redirectUri: string }): Promise<VerifiedOidcClaims>;
  verifyLogoutToken?(token: string): Promise<{ issuer: string; subject: string; sessionId?: string }>;
}
export interface OidcTransactionStore {
  save(transaction: OidcTransaction): Promise<void>;
  /** Atomically returns and removes the transaction indexed by state. */
  consume(state: string): Promise<OidcTransaction | null>;
}
export interface OidcLoginService {
  beginLogin(): Promise<{ authorizationUrl: string }>;
  completeLogin(input: { code: string; state: string }): Promise<{ principal: AuthorizationPrincipal; session: SessionRecord }>;
  logout(input: { sessionId: string }): Promise<boolean>;
}
export declare function validateOidcConfig(config: OidcClientConfig, options?: { environment?: "development" | "production" }): Readonly<OidcClientConfig>;
export declare function createOidcTransaction(): OidcTransaction;
export declare function buildAuthorizationUrl(config: OidcClientConfig, transaction: OidcTransaction, options?: { environment?: "development" | "production" }): string;
export declare function mapVerifiedIdentityClaims(input: { claims: Record<string, unknown>; verification: { signatureVerified: boolean; issuerVerified: boolean; audienceVerified: boolean }; expectedIssuer: string; expectedAudience: string; now?: number; roleClaim?: string; tenantClaim?: string; mfaAcrValues?: string[] }): Readonly<{ id: string; issuer: string; tenantId: string; roles: string[]; mfaVerified: boolean }>;
export declare function getSessionCookieOptions(options?: { environment?: "development" | "production"; maxAgeSeconds?: number }): Readonly<{ httpOnly: true; secure: boolean; sameSite: "Lax"; path: "/"; maxAge: number }>;
export declare function createOidcLoginService(input: {
  config: OidcClientConfig; provider: Pick<OidcIdentityProviderAdapter, "exchangeAuthorizationCode">;
  transactionStore: OidcTransactionStore; sessionStore: Pick<SessionStore, "create" | "revoke">;
  environment?: "development" | "production"; clock?: () => number; sessionIdFactory?: () => string;
  maxAgeSeconds?: number; roleClaim?: string; tenantClaim?: string; mfaAcrValues?: string[];
}): OidcLoginService;
