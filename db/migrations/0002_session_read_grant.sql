BEGIN;

-- SELECT remains constrained by governance_sessions_tenant_scope RLS.
GRANT SELECT ON ynds.governance_sessions TO ynds_app_role;

COMMIT;
