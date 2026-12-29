BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ynds_owner') THEN CREATE ROLE ynds_owner NOLOGIN; END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'ynds_app_role') THEN CREATE ROLE ynds_app_role NOLOGIN; END IF;
END
$$;

CREATE SCHEMA IF NOT EXISTS ynds AUTHORIZATION ynds_owner;
GRANT USAGE ON SCHEMA ynds TO ynds_app_role;

CREATE TABLE IF NOT EXISTS ynds.governance_sessions (
  session_id_hash bytea PRIMARY KEY,
  subject_id text NOT NULL,
  tenant_id text NOT NULL,
  roles text[] NOT NULL DEFAULT '{}',
  allowed_tenant_ids text[] NOT NULL DEFAULT '{}',
  issued_at timestamptz NOT NULL,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  mfa_verified boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK (expires_at > issued_at)
);

CREATE TABLE IF NOT EXISTS ynds.oidc_login_transactions (
  state_hash bytea PRIMARY KEY,
  payload_ciphertext bytea NOT NULL,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

CREATE TABLE IF NOT EXISTS ynds.audit_chain_heads (
  tenant_id text PRIMARY KEY,
  next_sequence bigint NOT NULL DEFAULT 1 CHECK (next_sequence > 0),
  head_hash text
);

CREATE TABLE IF NOT EXISTS ynds.governance_audit_events (
  tenant_id text NOT NULL,
  sequence bigint NOT NULL CHECK (sequence > 0),
  event_id uuid NOT NULL,
  event jsonb NOT NULL,
  previous_hash text,
  event_hash text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (tenant_id, sequence),
  UNIQUE (tenant_id, event_id)
);

CREATE TABLE IF NOT EXISTS ynds.audit_retention_policies (
  tenant_id text PRIMARY KEY,
  retention_days integer NOT NULL CHECK (retention_days > 0),
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending-review', 'approved', 'suspended')),
  approved_by text,
  approved_at timestamptz,
  effective_from timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK (status <> 'approved' OR (approved_by IS NOT NULL AND approved_at IS NOT NULL AND effective_from IS NOT NULL))
);

CREATE INDEX IF NOT EXISTS governance_sessions_subject_tenant_idx ON ynds.governance_sessions (subject_id, tenant_id);
CREATE INDEX IF NOT EXISTS governance_sessions_expiry_idx ON ynds.governance_sessions (expires_at) WHERE revoked_at IS NULL;
CREATE INDEX IF NOT EXISTS oidc_login_transactions_expiry_idx ON ynds.oidc_login_transactions (expires_at) WHERE consumed_at IS NULL;
CREATE INDEX IF NOT EXISTS governance_audit_events_created_idx ON ynds.governance_audit_events (tenant_id, created_at DESC);

ALTER TABLE ynds.governance_sessions OWNER TO ynds_owner;
ALTER TABLE ynds.oidc_login_transactions OWNER TO ynds_owner;
ALTER TABLE ynds.audit_chain_heads OWNER TO ynds_owner;
ALTER TABLE ynds.governance_audit_events OWNER TO ynds_owner;
ALTER TABLE ynds.audit_retention_policies OWNER TO ynds_owner;

ALTER TABLE ynds.governance_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE ynds.governance_sessions FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS governance_sessions_tenant_scope ON ynds.governance_sessions;
CREATE POLICY governance_sessions_tenant_scope ON ynds.governance_sessions
  USING (tenant_id = current_setting('app.tenant_id', true) OR session_id_hash = digest(current_setting('app.session_id', true), 'sha256'))
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true));

ALTER TABLE ynds.governance_audit_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE ynds.governance_audit_events FORCE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS governance_audit_tenant_scope ON ynds.governance_audit_events;
CREATE POLICY governance_audit_tenant_scope ON ynds.governance_audit_events
  USING (tenant_id = current_setting('app.tenant_id', true))
  WITH CHECK (tenant_id = current_setting('app.tenant_id', true));

CREATE OR REPLACE FUNCTION ynds.reject_audit_mutation()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, ynds, public
AS $$
BEGIN
  RAISE EXCEPTION 'audit events are append-only' USING ERRCODE = '55000';
END;
$$;
ALTER FUNCTION ynds.reject_audit_mutation() OWNER TO ynds_owner;
DROP TRIGGER IF EXISTS governance_audit_events_no_mutation ON ynds.governance_audit_events;
CREATE TRIGGER governance_audit_events_no_mutation
  BEFORE UPDATE OR DELETE ON ynds.governance_audit_events
  FOR EACH ROW EXECUTE FUNCTION ynds.reject_audit_mutation();

CREATE OR REPLACE FUNCTION ynds.store_oidc_transaction(p_state text, p_payload_ciphertext bytea, p_expires_at timestamptz)
RETURNS void
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, ynds, public
AS $$
BEGIN
  IF length(p_state) < 32 OR p_payload_ciphertext IS NULL OR p_expires_at <= clock_timestamp() OR p_expires_at > clock_timestamp() + interval '10 minutes' THEN
    RAISE EXCEPTION 'invalid OIDC transaction payload or expiry';
  END IF;
  INSERT INTO ynds.oidc_login_transactions (state_hash, payload_ciphertext, expires_at)
  VALUES (digest(p_state, 'sha256'), p_payload_ciphertext, p_expires_at);
END;
$$;
ALTER FUNCTION ynds.store_oidc_transaction(text, bytea, timestamptz) OWNER TO ynds_owner;

CREATE OR REPLACE FUNCTION ynds.consume_oidc_transaction(p_state text)
RETURNS bytea
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, ynds, public
AS $$
DECLARE v_payload bytea;
BEGIN
  UPDATE ynds.oidc_login_transactions
     SET consumed_at = clock_timestamp()
   WHERE state_hash = digest(p_state, 'sha256')
     AND consumed_at IS NULL
     AND expires_at > clock_timestamp()
   RETURNING payload_ciphertext INTO v_payload;
  RETURN v_payload;
END;
$$;
ALTER FUNCTION ynds.consume_oidc_transaction(text) OWNER TO ynds_owner;

CREATE OR REPLACE FUNCTION ynds.get_governance_session(p_session_id text)
RETURNS TABLE(session_id text, subject_id text, tenant_id text, roles text[], allowed_tenant_ids text[], issued_at timestamptz, expires_at timestamptz, revoked_at timestamptz, mfa_verified boolean)
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, ynds, public
AS $$
BEGIN
  PERFORM set_config('app.session_id', p_session_id, true);
  RETURN QUERY
    SELECT p_session_id, s.subject_id, s.tenant_id, s.roles, s.allowed_tenant_ids, s.issued_at, s.expires_at, s.revoked_at, s.mfa_verified
      FROM ynds.governance_sessions AS s
     WHERE s.session_id_hash = digest(p_session_id, 'sha256');
END;
$$;
ALTER FUNCTION ynds.get_governance_session(text) OWNER TO ynds_owner;

CREATE OR REPLACE FUNCTION ynds.revoke_governance_session(p_session_id text, p_revoked_at timestamptz)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, ynds, public
AS $$
DECLARE v_tenant_id text;
BEGIN
  PERFORM set_config('app.session_id', p_session_id, true);
  SELECT s.tenant_id INTO v_tenant_id FROM ynds.governance_sessions AS s WHERE s.session_id_hash = digest(p_session_id, 'sha256');
  IF NOT FOUND THEN RETURN false; END IF;
  PERFORM set_config('app.tenant_id', v_tenant_id, true);
  UPDATE ynds.governance_sessions SET revoked_at = p_revoked_at
   WHERE session_id_hash = digest(p_session_id, 'sha256') AND revoked_at IS NULL;
  RETURN FOUND;
END;
$$;
ALTER FUNCTION ynds.revoke_governance_session(text, timestamptz) OWNER TO ynds_owner;

CREATE OR REPLACE FUNCTION ynds.revoke_subject_sessions(p_subject_id text, p_tenant_id text, p_revoked_at timestamptz)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, ynds, public
AS $$
DECLARE v_count integer;
BEGIN
  PERFORM set_config('app.tenant_id', p_tenant_id, true);
  UPDATE ynds.governance_sessions SET revoked_at = p_revoked_at
   WHERE subject_id = p_subject_id AND tenant_id = p_tenant_id AND revoked_at IS NULL;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;
ALTER FUNCTION ynds.revoke_subject_sessions(text, text, timestamptz) OWNER TO ynds_owner;

CREATE OR REPLACE FUNCTION ynds.append_governance_audit_event(p_tenant_id text, p_event jsonb)
RETURNS TABLE(sequence bigint, event_hash text)
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, ynds, public
AS $$
DECLARE v_sequence bigint; v_previous_hash text; v_payload text; v_hash text; v_scope_kind text; v_scope_tenant text;
BEGIN
  IF current_setting('app.tenant_id', true) IS DISTINCT FROM p_tenant_id THEN RAISE EXCEPTION 'audit tenant context mismatch'; END IF;
  v_scope_kind := p_event #>> '{scope,kind}';
  v_scope_tenant := CASE WHEN v_scope_kind = 'global' THEN 'global' ELSE p_event #>> '{scope,institutionId}' END;
  IF v_scope_tenant IS DISTINCT FROM p_tenant_id THEN RAISE EXCEPTION 'audit event scope mismatch'; END IF;
  IF p_event->>'eventId' IS NULL OR p_event->>'occurredAt' IS NULL OR p_event->>'requestId' IS NULL THEN RAISE EXCEPTION 'audit event required fields missing'; END IF;
  PERFORM pg_advisory_xact_lock(hashtextextended(p_tenant_id, 0));
  INSERT INTO ynds.audit_chain_heads (tenant_id, next_sequence, head_hash) VALUES (p_tenant_id, 1, NULL) ON CONFLICT (tenant_id) DO NOTHING;
  SELECT h.next_sequence, h.head_hash INTO v_sequence, v_previous_hash FROM ynds.audit_chain_heads AS h WHERE h.tenant_id = p_tenant_id FOR UPDATE;
  v_payload := jsonb_build_object('tenantId', p_tenant_id, 'sequence', v_sequence, 'previousHash', v_previous_hash, 'event', p_event)::text;
  v_hash := encode(digest(convert_to(v_payload, 'UTF8'), 'sha256'), 'hex');
  INSERT INTO ynds.governance_audit_events (tenant_id, sequence, event_id, event, previous_hash, event_hash)
  VALUES (p_tenant_id, v_sequence, (p_event->>'eventId')::uuid, p_event, v_previous_hash, v_hash);
  UPDATE ynds.audit_chain_heads SET next_sequence = v_sequence + 1, head_hash = v_hash WHERE tenant_id = p_tenant_id;
  RETURN QUERY SELECT v_sequence, v_hash;
END;
$$;
ALTER FUNCTION ynds.append_governance_audit_event(text, jsonb) OWNER TO ynds_owner;

CREATE OR REPLACE FUNCTION ynds.verify_governance_audit_chain(p_tenant_id text)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, ynds, public
AS $$
DECLARE r record; v_previous_hash text := NULL; v_sequence bigint := 0; v_payload text; v_hash text; v_head record;
BEGIN
  IF current_setting('app.tenant_id', true) IS DISTINCT FROM p_tenant_id THEN RAISE EXCEPTION 'audit tenant context mismatch'; END IF;
  FOR r IN SELECT e.sequence, e.event, e.previous_hash, e.event_hash FROM ynds.governance_audit_events AS e WHERE e.tenant_id = p_tenant_id ORDER BY e.sequence LOOP
    IF r.sequence <> v_sequence + 1 OR r.previous_hash IS DISTINCT FROM v_previous_hash THEN RETURN false; END IF;
    v_payload := jsonb_build_object('tenantId', p_tenant_id, 'sequence', r.sequence, 'previousHash', v_previous_hash, 'event', r.event)::text;
    v_hash := encode(digest(convert_to(v_payload, 'UTF8'), 'sha256'), 'hex');
    IF r.event_hash IS DISTINCT FROM v_hash THEN RETURN false; END IF;
    v_previous_hash := v_hash;
    v_sequence := r.sequence;
  END LOOP;
  SELECT h.next_sequence, h.head_hash INTO v_head FROM ynds.audit_chain_heads AS h WHERE h.tenant_id = p_tenant_id;
  IF NOT FOUND THEN RETURN v_sequence = 0; END IF;
  RETURN v_head.next_sequence = v_sequence + 1 AND v_head.head_hash IS NOT DISTINCT FROM v_previous_hash;
END;
$$;
ALTER FUNCTION ynds.verify_governance_audit_chain(text) OWNER TO ynds_owner;

GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA ynds TO ynds_owner;
GRANT USAGE ON SCHEMA ynds TO ynds_app_role;
GRANT INSERT ON ynds.governance_sessions TO ynds_app_role;
GRANT SELECT ON ynds.governance_audit_events TO ynds_app_role;
REVOKE ALL ON ALL TABLES IN SCHEMA ynds FROM PUBLIC;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA ynds FROM PUBLIC;
GRANT EXECUTE ON FUNCTION ynds.store_oidc_transaction(text, bytea, timestamptz) TO ynds_app_role;
GRANT EXECUTE ON FUNCTION ynds.consume_oidc_transaction(text) TO ynds_app_role;
GRANT EXECUTE ON FUNCTION ynds.get_governance_session(text) TO ynds_app_role;
GRANT EXECUTE ON FUNCTION ynds.revoke_governance_session(text, timestamptz) TO ynds_app_role;
GRANT EXECUTE ON FUNCTION ynds.revoke_subject_sessions(text, text, timestamptz) TO ynds_app_role;
GRANT EXECUTE ON FUNCTION ynds.append_governance_audit_event(text, jsonb) TO ynds_app_role;
GRANT EXECUTE ON FUNCTION ynds.verify_governance_audit_chain(text) TO ynds_app_role;

COMMIT;
