BEGIN;

CREATE OR REPLACE FUNCTION ynds.revoke_subject_sessions(p_subject_id text, p_tenant_id text, p_revoked_at timestamptz)
RETURNS integer
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, ynds, public
AS $$
DECLARE v_count integer;
BEGIN
  IF current_setting('app.tenant_id', true) IS DISTINCT FROM p_tenant_id THEN
    RAISE EXCEPTION 'session tenant context mismatch';
  END IF;
  UPDATE ynds.governance_sessions SET revoked_at = p_revoked_at
   WHERE subject_id = p_subject_id AND tenant_id = p_tenant_id AND revoked_at IS NULL;
  GET DIAGNOSTICS v_count = ROW_COUNT;
  RETURN v_count;
END;
$$;

CREATE OR REPLACE FUNCTION ynds.append_governance_audit_event(p_tenant_id text, p_event jsonb)
RETURNS TABLE(sequence bigint, event_hash text)
LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, ynds, public
AS $$
DECLARE v_sequence bigint; v_previous_hash text; v_payload text; v_hash text; v_scope_kind text; v_scope_tenant text;
BEGIN
  IF current_setting('app.tenant_id', true) IS DISTINCT FROM p_tenant_id THEN RAISE EXCEPTION 'audit tenant context mismatch'; END IF;
  IF jsonb_typeof(p_event) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'audit event must be a JSON object'; END IF;
  IF NOT (p_event ?& ARRAY['eventId','occurredAt','actor','action','resource','scope','outcome','requestId']) THEN RAISE EXCEPTION 'audit event required fields missing'; END IF;
  IF EXISTS (SELECT 1 FROM jsonb_object_keys(p_event) AS k(key) WHERE key NOT IN ('eventId','occurredAt','actor','action','resource','scope','outcome','requestId','correlationId','reason')) THEN RAISE EXCEPTION 'audit event contains an unsupported field'; END IF;
  IF jsonb_typeof(p_event->'actor') IS DISTINCT FROM 'object' OR NOT ((p_event->'actor') ?& ARRAY['id','type','roleId']) OR EXISTS (SELECT 1 FROM jsonb_object_keys(p_event->'actor') AS k(key) WHERE key NOT IN ('id','type','roleId')) THEN RAISE EXCEPTION 'invalid audit actor object'; END IF;
  IF jsonb_typeof(p_event->'resource') IS DISTINCT FROM 'object' OR NOT ((p_event->'resource') ?& ARRAY['type','id']) OR EXISTS (SELECT 1 FROM jsonb_object_keys(p_event->'resource') AS k(key) WHERE key NOT IN ('type','id')) THEN RAISE EXCEPTION 'invalid audit resource object'; END IF;
  IF jsonb_typeof(p_event->'scope') IS DISTINCT FROM 'object' OR NOT ((p_event->'scope') ? 'kind') OR EXISTS (SELECT 1 FROM jsonb_object_keys(p_event->'scope') AS k(key) WHERE key NOT IN ('kind','institutionId')) THEN RAISE EXCEPTION 'invalid audit scope object'; END IF;
  IF p_event->>'eventId' !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$' OR p_event->>'requestId' !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$' THEN RAISE EXCEPTION 'audit event and request IDs must be UUIDs'; END IF;
  IF p_event ? 'correlationId' AND p_event->>'correlationId' !~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}$' THEN RAISE EXCEPTION 'audit correlation ID must be a UUID'; END IF;
  IF p_event->>'occurredAt' !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}(\.[0-9]{1,3})?Z$' THEN RAISE EXCEPTION 'audit timestamp must be UTC ISO-8601'; END IF;
  IF p_event->'actor'->>'id' !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$' OR p_event->'actor'->>'roleId' !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$' OR p_event->'resource'->>'type' !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$' OR p_event->'resource'->>'id' !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$' THEN RAISE EXCEPTION 'audit identifiers must be opaque codes'; END IF;
  IF p_event->'actor'->>'type' NOT IN ('human','service') THEN RAISE EXCEPTION 'invalid audit actor type'; END IF;
  IF p_event->>'action' !~ '^[a-z][a-z0-9]*([:._-][a-z0-9]+)*$' THEN RAISE EXCEPTION 'audit action must be a stable code'; END IF;
  IF p_event->>'outcome' NOT IN ('success','denied','failed') THEN RAISE EXCEPTION 'invalid audit outcome'; END IF;
  IF p_event ? 'reason' AND p_event->>'reason' !~ '^[a-z][a-z0-9._:-]{0,127}$' THEN RAISE EXCEPTION 'audit reason must be a non-sensitive code'; END IF;
  v_scope_kind := p_event #>> '{scope,kind}';
  IF v_scope_kind = 'global' THEN
    IF p_event->'scope' ? 'institutionId' THEN RAISE EXCEPTION 'global audit scope must not include institutionId'; END IF;
    v_scope_tenant := 'global';
  ELSIF v_scope_kind = 'institution' THEN
    v_scope_tenant := p_event #>> '{scope,institutionId}';
    IF v_scope_tenant IS NULL OR v_scope_tenant !~ '^[A-Za-z0-9][A-Za-z0-9._:-]{0,127}$' THEN RAISE EXCEPTION 'institution audit scope requires an opaque institutionId'; END IF;
  ELSE
    RAISE EXCEPTION 'invalid audit scope kind';
  END IF;
  IF v_scope_tenant IS DISTINCT FROM p_tenant_id THEN RAISE EXCEPTION 'audit event scope mismatch'; END IF;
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

COMMIT;
