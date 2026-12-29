export type ExternalApprovalDecision = "approved" | "rejected" | "returned";
export interface ApprovalEvidenceEnvelope {
  schemaVersion: "1.0";
  authorityId: string;
  decisionId: string;
  decision: ExternalApprovalDecision;
  issuedAt: string;
  expiresAt: string;
  evidenceReference: string;
  institutionId: string;
  verificationKeyId: string;
  signature: string;
}
export interface ApprovalIssuerKey {
  authorityId: string;
  keyId: string;
  status: "active" | "revoked" | "suspended";
  publicKey: string | object;
  institutionIds: string[];
  validFrom?: number;
  validUntil?: number;
  revokedAt?: number | null;
}
export interface VerifiedApprovalEvidence {
  verified: true;
  authorityId: string;
  decisionId: string;
  decision: ExternalApprovalDecision;
  issuedAt: string;
  expiresAt: string;
  evidenceReference: string;
  institutionId: string;
  verificationKeyId: string;
}
export class ApprovalEvidenceError extends Error { code: string; }
export declare function canonicalizeApprovalEvidence(envelope: ApprovalEvidenceEnvelope): string;
export declare function evaluateApprovalIntegrationReadiness(input?: { enabled?: boolean; writtenAuthorization?: { verified: boolean; authorityId: string; documentReference: string; verifiedAt: string }; issuerRegistry?: ApprovalIssuerKey[] }): Readonly<{ enabled: boolean; reason: string }>;
export declare function verifyApprovalEvidence(input: {
  envelope: ApprovalEvidenceEnvelope;
  expectedInstitutionId: string;
  issuerRegistry?: ApprovalIssuerKey[];
  now?: number;
  clockSkewMs?: number;
  maxValidityMs?: number;
  claimDecisionId: (input: { authorityId: string; decisionId: string; institutionId: string }) => Promise<boolean> | boolean;
}): Promise<VerifiedApprovalEvidence>;
