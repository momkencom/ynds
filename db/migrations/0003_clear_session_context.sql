BEGIN;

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
  -- Do not leave a bearer-session lookup override active for later statements in the same transaction.
  PERFORM set_config('app.session_id', '', true);
END;
$$;

CREATE OR REPLACE FUNCTION ynds.revoke_governance_session(p_session_id text, p_revoked_at timestamptz)
RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, ynds, public
AS $$
DECLARE v_tenant_id text;
BEGIN
  PERFORM set_config('app.session_id', p_session_id, true);
  SELECT s.tenant_id INTO v_tenant_id FROM ynds.governance_sessions AS s WHERE s.session_id_hash = digest(p_session_id, 'sha256');
  PERFORM set_config('app.session_id', '', true);
  IF v_tenant_id IS NULL THEN RETURN false; END IF;
  PERFORM set_config('app.tenant_id', v_tenant_id, true);
  UPDATE ynds.governance_sessions SET revoked_at = p_revoked_at
   WHERE session_id_hash = digest(p_session_id, 'sha256') AND revoked_at IS NULL;
  RETURN FOUND;
END;
$$;

COMMIT;
