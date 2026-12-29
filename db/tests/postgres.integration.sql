\set ON_ERROR_STOP on
BEGIN;

SET ROLE ynds_app_role;
SELECT set_config('app.tenant_id', 'DEMO-A', true);

INSERT INTO ynds.governance_sessions (session_id_hash, subject_id, tenant_id, roles, allowed_tenant_ids, issued_at, expires_at, mfa_verified)
VALUES (digest('session-demo-1', 'sha256'), 'subject-1', 'DEMO-A', ARRAY['contributor'], ARRAY[]::text[], clock_timestamp(), clock_timestamp() + interval '1 hour', false);

DO $$
DECLARE v_count integer;
BEGIN
  SELECT count(*) INTO v_count FROM ynds.governance_sessions WHERE tenant_id = 'DEMO-A';
  IF v_count <> 1 THEN RAISE EXCEPTION 'tenant-scoped session insert failed'; END IF;
END;
$$;

DO $$
DECLARE v_session record;
BEGIN
  SELECT * INTO v_session FROM ynds.get_governance_session('session-demo-1');
  IF v_session.subject_id <> 'subject-1' OR v_session.tenant_id <> 'DEMO-A' THEN RAISE EXCEPTION 'session lookup failed'; END IF;
END;
$$;

DO $$
BEGIN
  IF NOT ynds.revoke_governance_session('session-demo-1', clock_timestamp()) THEN RAISE EXCEPTION 'session revoke failed'; END IF;
END;
$$;

SELECT ynds.store_oidc_transaction('state-demo-transaction-000000000000000000000000', decode('01020304', 'hex'), clock_timestamp() + interval '5 minutes');
DO $$
DECLARE v_payload bytea;
BEGIN
  v_payload := ynds.consume_oidc_transaction('state-demo-transaction-000000000000000000000000');
  IF encode(v_payload, 'hex') <> '01020304' THEN RAISE EXCEPTION 'OIDC transaction consume failed'; END IF;
  IF ynds.consume_oidc_transaction('state-demo-transaction-000000000000000000000000') IS NOT NULL THEN RAISE EXCEPTION 'OIDC transaction replay was not blocked'; END IF;
END;
$$;

SELECT * FROM ynds.append_governance_audit_event('DEMO-A', '{"eventId":"11111111-1111-4111-8111-111111111111","occurredAt":"2026-12-30T10:00:00Z","actor":{"id":"subject-1","type":"human","roleId":"contributor"},"action":"contribution:submit","resource":{"type":"contribution","id":"REQ-001"},"scope":{"kind":"institution","institutionId":"DEMO-A"},"outcome":"success","requestId":"22222222-2222-4222-8222-222222222222","correlationId":"33333333-3333-4333-8333-333333333333","reason":"submission_accepted"}'::jsonb);
DO $$
BEGIN
  IF NOT ynds.verify_governance_audit_chain('DEMO-A') THEN RAISE EXCEPTION 'audit hash chain verification failed'; END IF;
END;
$$;

SELECT set_config('app.tenant_id', 'DEMO-B', true);
DO $$
DECLARE v_count integer;
BEGIN
  SELECT count(*) INTO v_count FROM ynds.governance_audit_events WHERE tenant_id = 'DEMO-A';
  IF v_count <> 0 THEN RAISE EXCEPTION 'cross-tenant audit read was not isolated'; END IF;
  SELECT count(*) INTO v_count FROM ynds.governance_sessions WHERE tenant_id = 'DEMO-A';
  IF v_count <> 0 THEN RAISE EXCEPTION 'cross-tenant session read was not isolated'; END IF;
END;
$$;
DO $$
BEGIN
  BEGIN
    PERFORM * FROM ynds.append_governance_audit_event('DEMO-A', '{"eventId":"44444444-4444-4444-8444-444444444444","occurredAt":"2026-12-30T10:01:00Z","actor":{"id":"subject-1","type":"human","roleId":"contributor"},"action":"contribution:submit","resource":{"type":"contribution","id":"REQ-002"},"scope":{"kind":"institution","institutionId":"DEMO-A"},"outcome":"success","requestId":"55555555-5555-4555-8555-555555555555"}'::jsonb);
    RAISE EXCEPTION 'cross-tenant audit append unexpectedly succeeded';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'cross-tenant audit append unexpectedly succeeded' THEN RAISE; END IF;
  END;
END;
$$;

RESET ROLE;
SET ROLE ynds_owner;
SELECT set_config('app.tenant_id', 'DEMO-A', true);
DO $$
BEGIN
  BEGIN
    UPDATE ynds.governance_audit_events SET event = '{}'::jsonb WHERE tenant_id = 'DEMO-A';
    RAISE EXCEPTION 'audit UPDATE unexpectedly succeeded';
  EXCEPTION WHEN SQLSTATE '55000' THEN NULL;
  END;
  BEGIN
    DELETE FROM ynds.governance_audit_events WHERE tenant_id = 'DEMO-A';
    RAISE EXCEPTION 'audit DELETE unexpectedly succeeded';
  EXCEPTION WHEN SQLSTATE '55000' THEN NULL;
  END;
END;
$$;

RESET ROLE;
COMMIT;
