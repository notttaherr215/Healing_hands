-- Extra database hardening from the 16 Dec 2026 audit. Safe to run more than once.
-- Applied live to the Mumbai project as migration "audit_hardening_dec16".

-- 1. pg_net (outbound HTTP) is only used by private.booking_alert, which is SECURITY DEFINER and runs
--    as its owner. Visitors (anon) and signed-in staff (authenticated) never need to call it directly,
--    so take their EXECUTE away. The net schema is not exposed by the API today; this keeps it that
--    way even if it ever is.
revoke execute on all functions in schema net from anon, authenticated, public;
revoke usage on schema net from anon, authenticated;

-- 2. Index the prescriptions -> visits foreign key (Supabase performance advisor).
create index if not exists prescriptions_visit on public.prescriptions (visit_id);
