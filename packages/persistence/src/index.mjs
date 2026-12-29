import { validateAuditEvent } from "./audit-validation.mjs";

function requireQuery(db) {
  if (typeof db?.query !== "function") throw new TypeError("A parameterized PostgreSQL query adapter is required");
}
function toMilliseconds(value) {
  if (value == null) return null;
  if (value instanceof Date) return value.getTime();
  const parsed = new Date(value).getTime();
  return Number.isFinite(parsed) ? parsed : null;
}
function mapSession(row, fallbackId) {
  if (!row) return null;
  return {
    id: row.session_id ?? fallbackId, subjectId: row.subject_id, tenantId: row.tenant_id,
    roles: row.roles ?? [], allowedTenantIds: row.allowed_tenant_ids ?? [],
    issuedAt: toMilliseconds(row.issued_at), expiresAt: toMilliseconds(row.expires_at),
    revokedAt: toMilliseconds(row.revoked_at), mfaVerified: row.mfa_verified === true
  };
}

export function createPgDatabase(pool) {
  if (typeof pool?.query !== "function" || typeof pool?.connect !== "function") throw new TypeError("A node-postgres compatible Pool is required");
  return Object.freeze({
    query: (sql, params = []) => pool.query(sql, params),
    async transaction(work) {
      if (typeof work !== "function") throw new TypeError("transaction callback is required");
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const tx = Object.freeze({ query: (sql, params = []) => client.query(sql, params) });
        const result = await work(tx);
        await client.query("COMMIT");
        return result;
      } catch (error) {
        try { await client.query("ROLLBACK"); } catch (rollbackError) { error.rollbackError = rollbackError; }
        throw error;
      } finally { client.release(); }
    }
  });
}

export function createPostgresSessionStore({ db } = {}) {
  requireQuery(db);
  if (typeof db.transaction !== "function") throw new TypeError("Postgres session creation requires transaction support");
  return Object.freeze({
    async create(record) {
      if (!record || !record.id || !record.subjectId || !record.tenantId || !Array.isArray(record.roles) || !Number.isFinite(record.issuedAt) || !Number.isFinite(record.expiresAt)) {
        throw new TypeError("A complete session record is required");
      }
      return db.transaction(async (tx) => {
        await tx.query("SELECT set_config('app.tenant_id', $1, true)", [record.tenantId]);
        await tx.query(
          "INSERT INTO ynds.governance_sessions (session_id_hash, subject_id, tenant_id, roles, allowed_tenant_ids, issued_at, expires_at, revoked_at, mfa_verified) VALUES (digest($1, 'sha256'), $2, $3, $4::text[], $5::text[], to_timestamp($6 / 1000.0), to_timestamp($7 / 1000.0), $8, $9)",
          [record.id, record.subjectId, record.tenantId, record.roles, record.allowedTenantIds ?? [], record.issuedAt, record.expiresAt, record.revokedAt ? new Date(record.revokedAt) : null, record.mfaVerified === true]
        );
      });
    },
    async getById(sessionId) {
      if (typeof sessionId !== "string" || !sessionId) return null;
      const result = await db.query("SELECT * FROM ynds.get_governance_session($1)", [sessionId]);
      return mapSession(result.rows?.[0], sessionId);
    },
    async revoke(sessionId, revokedAt) {
      const result = await db.query("SELECT ynds.revoke_governance_session($1, to_timestamp($2 / 1000.0)) AS revoked", [sessionId, revokedAt]);
      return result.rows?.[0]?.revoked === true;
    },
    async revokeAllForSubject(subjectId, tenantId, revokedAt) {
      return db.transaction(async (tx) => {
        await tx.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
        const result = await tx.query("SELECT ynds.revoke_subject_sessions($1, $2, to_timestamp($3 / 1000.0)) AS revoked_count", [subjectId, tenantId, revokedAt]);
        return Number(result.rows?.[0]?.revoked_count ?? 0);
      });
    }
  });
}

export function createPostgresOidcTransactionStore({ db, seal, open, clock = () => Date.now(), ttlSeconds = 300 } = {}) {
  requireQuery(db);
  if (typeof seal !== "function" || typeof open !== "function") throw new TypeError("OIDC transaction encryption seal/open functions are required");
  if (!Number.isInteger(ttlSeconds) || ttlSeconds < 60 || ttlSeconds > 600) throw new RangeError("OIDC transaction TTL must be between 60 and 600 seconds");
  return Object.freeze({
    async save(transaction) {
      if (!transaction?.state || !transaction?.nonce || !transaction?.codeVerifier) throw new TypeError("A complete OIDC transaction is required");
      const payload = await seal(transaction);
      if (!(Buffer.isBuffer(payload) || payload instanceof Uint8Array)) throw new TypeError("seal must return encrypted bytes");
      const expiresAt = clock() + ttlSeconds * 1000;
      await db.query("SELECT ynds.store_oidc_transaction($1, $2, to_timestamp($3 / 1000.0))", [transaction.state, payload, expiresAt]);
    },
    async consume(state) {
      if (typeof state !== "string" || !state) return null;
      const result = await db.query("SELECT ynds.consume_oidc_transaction($1) AS payload_ciphertext", [state]);
      const ciphertext = result.rows?.[0]?.payload_ciphertext;
      if (!ciphertext) return null;
      const transaction = await open(ciphertext);
      if (!transaction || transaction.state !== state) throw new Error("Decrypted OIDC transaction state mismatch");
      return transaction;
    }
  });
}

export function createPostgresAuditStore({ db } = {}) {
  requireQuery(db);
  if (typeof db.transaction !== "function") throw new TypeError("Audit operations require transaction support for tenant context");
  return Object.freeze({
    async append({ tenantId, event } = {}) {
      const safeEvent = validateAuditEvent(event);
      const eventTenant = safeEvent.scope.kind === "global" ? "global" : safeEvent.scope.institutionId;
      if (tenantId !== eventTenant) throw new TypeError("Audit tenant does not match event scope");
      return db.transaction(async (tx) => {
        await tx.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
        const result = await tx.query("SELECT * FROM ynds.append_governance_audit_event($1, $2::jsonb)", [tenantId, JSON.stringify(safeEvent)]);
        const row = result.rows?.[0];
        if (!row) throw new Error("PostgreSQL audit append returned no sequence or hash");
        return { sequence: Number(row.sequence), eventHash: row.event_hash };
      });
    },
    async list({ tenantId, limit = 50 } = {}) {
      if (typeof tenantId !== "string" || !tenantId) throw new TypeError("tenantId is required");
      if (!Number.isInteger(limit) || limit < 1 || limit > 100) throw new RangeError("Audit list limit must be between 1 and 100");
      return db.transaction(async (tx) => {
        await tx.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
        const result = await tx.query("SELECT event, sequence, event_hash, created_at FROM ynds.governance_audit_events WHERE tenant_id = current_setting('app.tenant_id', true) ORDER BY sequence DESC LIMIT $1", [limit]);
        return result.rows ?? [];
      });
    },
    async verifyChain({ tenantId } = {}) {
      if (typeof tenantId !== "string" || !tenantId) throw new TypeError("tenantId is required");
      return db.transaction(async (tx) => {
        await tx.query("SELECT set_config('app.tenant_id', $1, true)", [tenantId]);
        const result = await tx.query("SELECT ynds.verify_governance_audit_chain($1) AS valid", [tenantId]);
        return result.rows?.[0]?.valid === true;
      });
    }
  });
}

export { validateAuditEvent } from "./audit-validation.mjs";
