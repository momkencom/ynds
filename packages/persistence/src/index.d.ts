import type { SessionRecord, SessionStore } from "../../authorization/src/index.mjs";

export interface PgQueryResult<Row = Record<string, unknown>> { rows: Row[]; rowCount: number | null; }
export interface PgQueryable { query(sql: string, params?: unknown[]): Promise<PgQueryResult>; }
export interface PgClient extends PgQueryable { release(): void; }
export interface PgPool extends PgQueryable { connect(): Promise<PgClient>; }
export interface PgTransaction { query(sql: string, params?: unknown[]): Promise<PgQueryResult>; }
export interface PgDatabase extends PgQueryable { transaction<T>(work: (tx: PgTransaction) => Promise<T>): Promise<T>; }
export interface PostgresSessionStoreOptions { db: PgDatabase; }
export interface PostgresOidcTransactionStoreOptions {
  db: PgDatabase; seal(value: unknown): Promise<Uint8Array> | Uint8Array;
  open(value: Uint8Array): Promise<unknown> | unknown; clock?: () => number; ttlSeconds?: number;
}
export interface AuditEvent {
  eventId: string; occurredAt: string; actor: { id: string; type: "human" | "service"; roleId: string };
  action: string; resource: { type: string; id: string };
  scope: { kind: "global" } | { kind: "institution"; institutionId: string };
  outcome: "success" | "denied" | "failed"; requestId: string; correlationId?: string; reason?: string;
}
export declare function createPgDatabase(pool: PgPool): PgDatabase;
export declare function createPostgresSessionStore(options: PostgresSessionStoreOptions): SessionStore;
export declare function createPostgresOidcTransactionStore(options: PostgresOidcTransactionStoreOptions): {
  save(transaction: { state: string; nonce: string; codeVerifier: string; [key: string]: unknown }): Promise<void>;
  consume(state: string): Promise<Record<string, unknown> | null>;
};
export declare function createPostgresAuditStore(options: { db: PgDatabase }): {
  append(input: { tenantId: string; event: AuditEvent }): Promise<{ sequence: number; eventHash: string }>;
  list(input: { tenantId: string; limit?: number }): Promise<Array<{ event: AuditEvent; sequence: number; event_hash: string; created_at: Date }>>;
  verifyChain(input: { tenantId: string }): Promise<boolean>;
};
export declare function validateAuditEvent(event: unknown): AuditEvent;
