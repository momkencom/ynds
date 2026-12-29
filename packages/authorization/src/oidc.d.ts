export interface OidcClientConfig {
  issuer: string;
  authorizationEndpoint: string;
  tokenEndpoint: string;
  jwksUri: string;
  clientId: string;
  clientAuthMethod?: "client_secret_basic" | "none";
  clientSecretEnv?: string;
  redirectUri: string;
  scopes: string[];
}

export interface OidcTransaction {
  state: string;
  nonce: string;
  codeVerifier: string;
  codeChallenge: string;
  codeChallengeMethod: "S256";
}

export declare function validateOidcConfig(config: OidcClientConfig, options?: { environment?: "development" | "production" }): Readonly<OidcClientConfig>;
export declare function createOidcTransaction(): OidcTransaction;
export declare function buildAuthorizationUrl(config: OidcClientConfig, transaction: OidcTransaction, options?: { environment?: "development" | "production" }): string;
export declare function mapVerifiedIdentityClaims(input: { claims: Record<string, unknown>; verification: { signatureVerified: boolean; issuerVerified: boolean; audienceVerified: boolean }; expectedIssuer: string; expectedAudience: string; now?: number; roleClaim?: string; tenantClaim?: string }): Readonly<{ id: string; issuer: string; tenantId: string; roles: string[]; mfaVerified: boolean }>;
export declare function getSessionCookieOptions(options?: { environment?: "development" | "production"; maxAgeSeconds?: number }): Readonly<{ httpOnly: true; secure: boolean; sameSite: "Lax"; path: "/"; maxAge: number }>;
