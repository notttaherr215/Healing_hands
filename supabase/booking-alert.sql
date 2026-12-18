-- New-request email alert. Run after booking.sql. Safe to run again.
--
-- When a new request is saved from the website, the database asks the Cloudflare Worker "healing-hands-alerts"
-- (workers/booking-alert/index.js) to email staff. Only the reference (HH-XXXXX) leaves the database:
-- no name, phone or choices. A failed or slow alert never stops a booking being saved.
--
-- The Worker's address and the shared secret are kept in Supabase Vault, not in this public file.
-- Set them once in the SQL editor (the secret must match the Worker's ALERT_SECRET):
--   select vault.create_secret('https://healing-hands-alerts.<subdomain>.workers.dev', 'booking_alert_url');
--   select vault.create_secret('<64 hex characters>', 'booking_alert_secret');
-- Change one later with vault.update_secret(id, new_value). Delete either to switch alerts off.

create extension if not exists pg_net with schema extensions;

-- Not exposed over the API (only "public" is), so nobody can call this over the internet.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.booking_alert()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  -- Staff added it themselves (phone call or walk-in, staff_add_booking in booking.sql): no email.
  if new.source = 'clinic' then
    return new;
  end if;
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'booking_alert_url';
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'booking_alert_secret';
  if v_url is null or v_secret is null then
    return new;
  end if;
  -- pg_net sends in the background after the booking is saved, so this wait never slows the form.
  perform net.http_post(
    url := v_url,
    body := jsonb_build_object('ref', new.ref),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-alert-secret', v_secret),
    timeout_milliseconds := 30000
  );
  return new;
exception when others then
  return new;
end;
$$;

revoke all on function private.booking_alert() from public, anon, authenticated;

drop trigger if exists booking_alert on public.booking_requests;
create trigger booking_alert after insert on public.booking_requests
  for each row execute function private.booking_alert();
