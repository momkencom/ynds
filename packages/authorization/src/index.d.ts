export type YNDSRole = "ynds-technical-steward" | "institution-admin" | "technical-reviewer" | "contributor" | "auditor";

export interface AuthorizationSession { id: string; expiresAt: number; revoked: boolean; mfaVerified: boolean; }
export interface AuthorizationPrincipal { id: string; roles: YNDSRole[]; tenantId?: string; allowedTenantIds?: string[]; session: AuthorizationSession; }
export interface SessionRecord {
  id: string; subjectId: string; tenantId: string; roles: YNDSRole[]; allowedTenantIds?: string[];
  issuedAt: number; expiresAt: number; revokedAt?: number | null; mfaVerified: boolean;
}
export interface SessionStore {
  create(record: SessionRecord): Promise<void>;
  getById(sessionId: string): Promise<SessionRecord | null>;
  revoke(sessionId: string, revokedAt: number): Promise<boolean>;
  revokeAllForSubject(subjectId: string, tenantId: string, revokedAt: number): Promise<number>;
}
export interface AuthorizationDecision { allowed: boolean; reason: string; }
export declare const ROLE_PERMISSIONS: Readonly<Record<YNDSRole, readonly string[]>>;
export declare const KNOWN_ROLES: readonly YNDSRole[];
export declare function isSessionActive(session: AuthorizationSession | undefined, now?: number): boolean;
export declare function authorize(input: { principal?: AuthorizationPrincipal | null; action: string; resource?: { tenantId?: string; createdBy?: string }; now?: number }): AuthorizationDecision;
export declare function canAssignRole(input: { actor: AuthorizationPrincipal; targetRole: YNDSRole | string; targetTenantId: string; now?: number }): AuthorizationDecision;
export declare function createAuthorizationGuard(input: { sessionStore: Pick<SessionStore, "getById">; clock?: () => number }): (input: { sessionId?: string; action: string; resource?: { tenantId?: string; createdBy?: string } }) => Promise<AuthorizationDecision>;
