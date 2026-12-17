-- Booked times in Dr Adnan's Google Calendar. Run after booking.sql. Safe to run again.
--
-- When staff book, move, close or delete a request on /admin/, a trigger sends only the reference
-- (HH-XXXXX) to the Cloudflare Worker "healing-hands-calendar" (workers/booking-calendar/index.js).
-- The Worker then asks calendar_entry() below for the current state and adds, moves or removes one
-- event in the calendar. Because the Worker always reads the latest state, it does not matter in
-- which order quick changes arrive. A failed or slow call never stops a change being saved.
--
-- What goes to Google: the time, the place, the reference and the person's initials. Never the full
-- name, phone, who it is for, language or anything else.
--
-- The Worker's address and the shared secret are kept in Supabase Vault, not in this public file.
-- Set them once in the SQL editor (the secret must match the Worker's CALENDAR_SECRET):
--   select vault.create_secret('https://healing-hands-calendar.<subdomain>.workers.dev', 'booking_calendar_url');
--   select vault.create_secret('<64 hex characters>', 'booking_calendar_secret');
-- Delete booking_calendar_url to switch the sync off (bookings carry on; the calendar stops changing).
-- To send every upcoming booking once (after setup, or after the sync was off):
--   select private.calendar_push(ref) from public.booking_requests where confirmed_for > now() - interval '1 day';

create extension if not exists pg_net with schema extensions;

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- ---------------------------------------------------------------- what the calendar should show

-- The event exists while a time is booked: status "booked", or "closed" once the time has passed
-- (the visit happened, so it stays in the calendar). Closing a future booking, clearing its time,
-- moving it back to New or Contacted, or deleting the request removes the event. The 90-day
-- deletion in booking.sql removes old events the same way.
create or replace function private.calendar_state(p_ref text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  r record;
  v_words text[];
  v_initials text;
begin
  select ref, name, place, status, confirmed_for into r
    from public.booking_requests where ref = p_ref limit 1;
  if not found or r.confirmed_for is null
     or not (r.status = 'booked' or (r.status = 'closed' and r.confirmed_for < now())) then
    return jsonb_build_object('ref', p_ref, 'active', false);
  end if;
  -- Initials only: first letter of the first and last word of the name ("Asha K Rao" -> "A.R.").
  v_words := regexp_split_to_array(btrim(r.name), '\s+');
  v_initials := upper(left(v_words[1], 1)) || '.';
  if array_length(v_words, 1) > 1 then
    v_initials := v_initials || upper(left(v_words[array_length(v_words, 1)], 1)) || '.';
  end if;
  return jsonb_build_object(
    'ref', r.ref,
    'active', true,
    'start', to_char(r.confirmed_for at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"'),
    'place', r.place,
    'initials', v_initials
  );
end;
$$;

revoke all on function private.calendar_state(text) from public, anon, authenticated;

-- ---------------------------------------------------------------- the one entry point for the Worker

-- The Worker calls this with the publishable key and the shared secret. Without the right secret it
-- returns null, so the public key alone learns nothing (not even whether a reference exists).
-- Both sides are hashed before comparing so the check takes the same time whatever is sent.
create or replace function public.calendar_entry(p_ref text, p_secret text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_secret text;
begin
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'booking_calendar_secret';
  if v_secret is null or char_length(v_secret) < 32 or p_secret is null
     or sha256(convert_to(p_secret, 'UTF8')) <> sha256(convert_to(v_secret, 'UTF8')) then
    return null;
  end if;
  if p_ref is null or p_ref !~ '^HH-[A-Z0-9]{4,8}$' then
    return null;
  end if;
  return private.calendar_state(p_ref);
end;
$$;

revoke all on function public.calendar_entry(text, text) from public, anon, authenticated;
grant execute on function public.calendar_entry(text, text) to anon;

-- ---------------------------------------------------------------- the trigger

create or replace function private.calendar_push(p_ref text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_url text;
  v_secret text;
begin
  select decrypted_secret into v_url from vault.decrypted_secrets where name = 'booking_calendar_url';
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'booking_calendar_secret';
  if v_url is null or v_secret is null then
    return;
  end if;
  -- pg_net sends in the background once the change is saved, so this never slows the admin page.
  perform net.http_post(
    url := v_url,
    body := jsonb_build_object('ref', p_ref),
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-calendar-secret', v_secret),
    timeout_milliseconds := 30000
  );
exception when others then
  return;
end;
$$;

revoke all on function private.calendar_push(text) from public, anon, authenticated;

create or replace function private.booking_calendar()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'DELETE' then
    if old.confirmed_for is not null then
      perform private.calendar_push(old.ref);
    end if;
    return old;
  end if;
  if new.confirmed_for is distinct from old.confirmed_for or new.status is distinct from old.status then
    if new.confirmed_for is not null or old.confirmed_for is not null then
      perform private.calendar_push(new.ref);
    end if;
  end if;
  return new;
exception when others then
  return coalesce(new, old);
end;
$$;

revoke all on function private.booking_calendar() from public, anon, authenticated;

drop trigger if exists booking_calendar on public.booking_requests;
create trigger booking_calendar after update or delete on public.booking_requests
  for each row execute function private.booking_calendar();
