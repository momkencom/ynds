export const ROLE_PERMISSIONS = Object.freeze({
  "ynds-technical-steward": Object.freeze(["governance:read", "contribution:review", "theme:validate", "audit:read", "core:read", "core:maintain"]),
  "institution-admin": Object.freeze(["institution:read", "institution:manage", "extension:manage", "contribution:submit", "contribution:read", "audit:read", "user:manage", "core:read"]),
  "technical-reviewer": Object.freeze(["contribution:read", "contribution:review", "theme:validate", "audit:read", "core:read"]),
  contributor: Object.freeze(["contribution:submit", "contribution:read", "core:read"]),
  auditor: Object.freeze(["audit:read", "institution:read"])
});

export const KNOWN_ROLES = Object.freeze(Object.keys(ROLE_PERMISSIONS));

const PROHIBITED_ACTIONS = new Set([
  "national:approve", "government:certify", "national-identity:ratify", "standard:ratify"
]);
const TENANT_SCOPED_ACTIONS = new Set([
  "institution:read", "institution:manage", "extension:manage",
  "contribution:read", "contribution:submit", "contribution:review",
  "audit:read", "audit:export", "user:manage"
]);
const MFA_REQUIRED_ACTIONS = new Set([
  "institution:manage", "extension:manage", "user:manage", "audit:export", "core:maintain"
]);

export function isSessionActive(session, now = Date.now()) {
  return Boolean(session && session.revoked !== true && Number.isFinite(session.expiresAt) && session.expiresAt > now);
}

export function authorize({ principal, action, resource = {}, now = Date.now() } = {}) {
  if (!principal || typeof principal.id !== "string" || !principal.id || !Array.isArray(principal.roles)) {
    return { allowed: false, reason: "unauthenticated" };
  }
  if (principal.session?.revoked === true) return { allowed: false, reason: "session_revoked" };
  if (!isSessionActive(principal.session, now)) return { allowed: false, reason: "session_expired" };
  if (PROHIBITED_ACTIONS.has(action)) return { allowed: false, reason: "prohibited_authority_action" };
  if (MFA_REQUIRED_ACTIONS.has(action) && principal.session.mfaVerified !== true) {
    return { allowed: false, reason: "mfa_required" };
  }
  if (TENANT_SCOPED_ACTIONS.has(action)) {
    if (typeof resource.tenantId !== "string" || !resource.tenantId) return { allowed: false, reason: "tenant_scope_missing" };
    const assignedTenants = new Set([principal.tenantId, ...(principal.allowedTenantIds ?? [])].filter(Boolean));
    if (!assignedTenants.has(resource.tenantId)) return { allowed: false, reason: "tenant_scope_denied" };
  }
  if (action === "contribution:review" && resource.createdBy === principal.id) {
    return { allowed: false, reason: "separation_of_duties" };
  }
  const granted = principal.roles.some((role) => ROLE_PERMISSIONS[role]?.includes(action));
  return granted ? { allowed: true, reason: "allowed" } : { allowed: false, reason: "permission_denied" };
}

export function canAssignRole({ actor, targetRole, targetTenantId, now = Date.now() } = {}) {
  if (!actor || typeof actor.id !== "string" || !Array.isArray(actor.roles) || !isSessionActive(actor.session, now)) {
    return { allowed: false, reason: "session_inactive" };
  }
  if (typeof targetTenantId !== "string" || !targetTenantId) return { allowed: false, reason: "tenant_scope_missing" };
  if (actor.session.mfaVerified !== true) return { allowed: false, reason: "mfa_required" };
  if (!KNOWN_ROLES.includes(targetRole)) return { allowed: false, reason: "role_not_assignable" };
  if (targetRole === "institution-admin" || targetRole === "ynds-technical-steward") {
    return { allowed: false, reason: "privileged_role_assignment_denied" };
  }
  const roles = new Set(actor.roles);
  const institutionScoped = roles.has("institution-admin") && actor.tenantId === targetTenantId &&
    ["technical-reviewer", "contributor", "auditor"].includes(targetRole);
  const coreScoped = roles.has("ynds-technical-steward") && targetTenantId === "shared-core" && targetRole === "technical-reviewer";
  return institutionScoped || coreScoped
    ? { allowed: true, reason: "allowed" }
    : { allowed: false, reason: "role_assignment_scope_denied" };
}

export function createAuthorizationGuard({ sessionStore, clock = () => Date.now() } = {}) {
  if (typeof sessionStore?.getById !== "function") throw new TypeError("A trusted server-side SessionStore is required");
  if (typeof clock !== "function") throw new TypeError("clock must be a function");
  return async function authorizeRequest({ sessionId, action, resource = {} } = {}) {
    if (typeof sessionId !== "string" || !sessionId) return { allowed: false, reason: "unauthenticated" };
    const record = await sessionStore.getById(sessionId);
    if (!record) return { allowed: false, reason: "session_not_found" };
    const principal = {
      id: record.subjectId,
      roles: Array.isArray(record.roles) ? record.roles : [],
      tenantId: record.tenantId,
      allowedTenantIds: record.allowedTenantIds ?? [],
      session: {
        id: record.id,
        expiresAt: record.expiresAt,
        revoked: record.revokedAt != null,
        mfaVerified: record.mfaVerified === true
      }
    };
    return authorize({ principal, action, resource, now: clock() });
  };
}
