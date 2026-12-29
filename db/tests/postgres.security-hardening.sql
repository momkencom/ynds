\set ON_ERROR_STOP on
BEGIN;
SET ROLE ynds_app_role;
SELECT set_config('app.tenant_id', 'DEMO-A', true);

INSERT INTO ynds.governance_sessions (session_id_hash, subject_id, tenant_id, roles, allowed_tenant_ids, issued_at, expires_at, mfa_verified)
VALUES (digest('session-demo-2', 'sha256'), 'subject-2', 'DEMO-A', ARRAY['contributor'], ARRAY[]::text[], clock_timestamp(), clock_timestamp() + interval '1 hour', false);

DO $$
BEGIN
  IF ynds.revoke_subject_sessions('subject-2', 'DEMO-A', clock_timestamp()) <> 1 THEN RAISE EXCEPTION 'tenant-scoped subject revocation failed'; END IF;
END;
$$;

SELECT set_config('app.tenant_id', 'DEMO-B', true);
DO $$
BEGIN
  BEGIN
    PERFORM ynds.revoke_subject_sessions('subject-2', 'DEMO-A', clock_timestamp());
    RAISE EXCEPTION 'cross-tenant session revocation unexpectedly succeeded';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'cross-tenant session revocation unexpectedly succeeded' THEN RAISE; END IF;
  END;
END;
$$;

DO $$
BEGIN
  BEGIN
    PERFORM * FROM ynds.append_governance_audit_event('DEMO-B', '{"eventId":"66666666-6666-4666-8666-666666666666","occurredAt":"2026-12-30T10:02:00Z","actor":{"id":"subject-2","type":"human","roleId":"contributor"},"action":"contribution:submit","resource":{"type":"contribution","id":"REQ-003"},"scope":{"kind":"institution","institutionId":"DEMO-B"},"outcome":"success","requestId":"77777777-7777-4777-8777-777777777777","payload":{"sensitive":"must-not-be-stored"}}'::jsonb);
    RAISE EXCEPTION 'audit event with arbitrary payload unexpectedly succeeded';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'audit event with arbitrary payload unexpectedly succeeded' THEN RAISE; END IF;
  END;
END;
$$;

DO $$
BEGIN
  BEGIN
    PERFORM * FROM ynds.append_governance_audit_event('DEMO-B', '{"eventId":"88888888-8888-4888-8888-888888888888","occurredAt":"2026-12-30T10:03:00Z","actor":{"id":"subject-2","type":"human","roleId":"contributor"},"action":"contribution:submit","resource":{"type":"contribution","id":"REQ-004"},"scope":{"kind":"institution","institutionId":"DEMO-B"},"outcome":"success","requestId":"99999999-9999-4999-8999-999999999999","reason":null}'::jsonb);
    RAISE EXCEPTION 'audit event with null reason unexpectedly succeeded';
  EXCEPTION WHEN OTHERS THEN
    IF SQLERRM = 'audit event with null reason unexpectedly succeeded' THEN RAISE; END IF;
  END;
END;
$$;

RESET ROLE;
COMMIT;
