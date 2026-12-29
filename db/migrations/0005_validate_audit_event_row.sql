BEGIN;

CREATE OR REPLACE FUNCTION ynds.validate_audit_event_row()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = pg_catalog, ynds, public
AS $$
DECLARE v_scope_kind text; v_scope_tenant text;
BEGIN
  IF jsonb_typeof(NEW.event) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'audit event must be a JSON object'; END IF;
  IF NOT (NEW.event ?& ARRAY['eventId','occurredAt','actor','action','resource','scope','outcome','requestId']) THEN RAISE EXCEPTION 'audit event required fields missing'; END IF;
  IF EXISTS (SELECT 1 FROM jsonb_object_keys(NEW.event) AS k(key) WHERE key NOT IN ('eventId','occurredAt','actor','action','resource','scope','outcome','requestId','correlationId','reason')) THEN RAISE EXCEPTION 'audit event contains an unsupported field'; END IF;
  IF jsonb_typeof(NEW.event->'eventId') IS DISTINCT FROM 'string' OR jsonb_typeof(NEW.event->'requestId') IS DISTINCT FROM 'string' OR jsonb_typeof(NEW.event->'occurredAt') IS DISTINCT FROM 'string' THEN RAISE EXCEPTION 'audit event identifiers and timestamp must be strings'; END IF;
  IF NEW.event->>'eventId' !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$' OR NEW.event->>'requestId' !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$' THEN RAISE EXCEPTION 'audit event and request IDs must be UUIDs'; END IF;
  IF (NEW.event->>'eventId')::uuid IS DISTINCT FROM NEW.event_id THEN RAISE EXCEPTION 'audit event ID column mismatch'; END IF;
  IF NEW.event->>'occurredAt' !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]{1,3})?Z$' THEN RAISE EXCEPTION 'audit timestamp must be UTC ISO-8601'; END IF;
  IF jsonb_typeof(NEW.event->'actor') IS DISTINCT FROM 'object' OR NOT ((NEW.event->'actor') ?& ARRAY['id','type','roleId']) OR EXISTS (SELECT 1 FROM jsonb_object_keys(NEW.event->'actor') AS k(key) WHERE key NOT IN ('id','type','roleId')) THEN RAISE EXCEPTION 'invalid audit actor object'; END IF;
  IF jsonb_typeof(NEW.event->'actor'->'id') IS DISTINCT FROM 'string' OR jsonb_typeof(NEW.event->'actor'->'type') IS DISTINCT FROM 'string' OR jsonb_typeof(NEW.event->'actor'->'roleId') IS DISTINCT FROM 'string' THEN RAISE EXCEPTION 'audit actor fields must be strings'; END IF;
  IF NEW.event->'actor'->>'id' !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$' OR NEW.event->'actor'->>'roleId' !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$' OR NEW.event->'actor'->>'type' NOT IN ('human','service') THEN RAISE EXCEPTION 'invalid audit actor values'; END IF;
  IF jsonb_typeof(NEW.event->'action') IS DISTINCT FROM 'string' OR NEW.event->>'action' !~ '^[a-z][a-z0-9]*([:._-][a-z0-9]+)*$' THEN RAISE EXCEPTION 'audit action must be a stable code'; END IF;
  IF jsonb_typeof(NEW.event->'resource') IS DISTINCT FROM 'object' OR NOT ((NEW.event->'resource') ?& ARRAY['type','id']) OR EXISTS (SELECT 1 FROM jsonb_object_keys(NEW.event->'resource') AS k(key) WHERE key NOT IN ('type','id')) THEN RAISE EXCEPTION 'invalid audit resource object'; END IF;
  IF jsonb_typeof(NEW.event->'resource'->'type') IS DISTINCT FROM 'string' OR jsonb_typeof(NEW.event->'resource'->'id') IS DISTINCT FROM 'string' OR NEW.event->'resource'->>'type' !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$' OR NEW.event->'resource'->>'id' !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$' THEN RAISE EXCEPTION 'audit resource identifiers must be opaque codes'; END IF;
  IF jsonb_typeof(NEW.event->'scope') IS DISTINCT FROM 'object' OR NOT ((NEW.event->'scope') ? 'kind') OR EXISTS (SELECT 1 FROM jsonb_object_keys(NEW.event->'scope') AS k(key) WHERE key NOT IN ('kind','institutionId')) THEN RAISE EXCEPTION 'invalid audit scope object'; END IF;
  v_scope_kind := NEW.event->'scope'->>'kind';
  IF v_scope_kind = 'global' THEN
    IF NEW.event->'scope' ? 'institutionId' THEN RAISE EXCEPTION 'global audit scope must not include institutionId'; END IF;
    v_scope_tenant := 'global';
  ELSIF v_scope_kind = 'institution' THEN
    IF jsonb_typeof(NEW.event->'scope'->'institutionId') IS DISTINCT FROM 'string' OR NEW.event->'scope'->>'institutionId' !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$' THEN RAISE EXCEPTION 'institution audit scope requires an opaque institutionId'; END IF;
    v_scope_tenant := NEW.event->'scope'->>'institutionId';
  ELSE
    RAISE EXCEPTION 'invalid audit scope kind';
  END IF;
  IF v_scope_tenant IS DISTINCT FROM NEW.tenant_id THEN RAISE EXCEPTION 'audit row tenant does not match event scope'; END IF;
  IF jsonb_typeof(NEW.event->'outcome') IS DISTINCT FROM 'string' OR NEW.event->>'outcome' NOT IN ('success','denied','failed') THEN RAISE EXCEPTION 'invalid audit outcome'; END IF;
  IF NEW.event ? 'correlationId' AND (jsonb_typeof(NEW.event->'correlationId') IS DISTINCT FROM 'string' OR NEW.event->>'correlationId' !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$') THEN RAISE EXCEPTION 'audit correlation ID must be a UUID'; END IF;
  IF NEW.event ? 'reason' AND (jsonb_typeof(NEW.event->'reason') IS DISTINCT FROM 'string' OR NEW.event->>'reason' !~ '^[a-z][a-z0-9._:-]{0,127}$') THEN RAISE EXCEPTION 'audit reason must be a non-sensitive code'; END IF;
  RETURN NEW;
END;
$$;
ALTER FUNCTION ynds.validate_audit_event_row() OWNER TO ynds_owner;
DROP TRIGGER IF EXISTS governance_audit_events_validate_insert ON ynds.governance_audit_events;
CREATE TRIGGER governance_audit_events_validate_insert
  BEFORE INSERT ON ynds.governance_audit_events
  FOR EACH ROW EXECUTE FUNCTION ynds.validate_audit_event_row();

COMMIT;
