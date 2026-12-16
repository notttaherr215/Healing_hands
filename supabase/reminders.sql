-- WhatsApp reminders the day before a booked visit. Run after booking.sql. Safe to run again.
-- Guide: docs/REMINDERS.md.
--
-- How it works:
--  * The person ticks "Send me a WhatsApp reminder" on the booking form (booking_requests.reminder_ok).
--    Nobody gets a reminder without that tick, and staff can switch it off on the admin page.
--  * Twice each evening the Cloudflare Worker "healing-hands-reminders" (workers/reminders/index.js)
--    calls reminders_claim() with a shared secret. It gets back only what the message needs for
--    visits booked for tomorrow (IST): the phone number, the time and the place. Never a name.
--  * The Worker sends the approved WhatsApp template and reports each result with reminders_report().
--  * A reply of STOP reaches the Worker from WhatsApp, which calls reminders_opt_out().
--  * Each request is claimed once per booked time: no repeats, even if a send fails. If the visit is
--    moved, a reminder for the new time can go again (unless the person said STOP).
--
-- The shared secret lives in Supabase Vault and in the Worker's REMINDER_SECRET, never in this file:
--   select vault.create_secret('<64 hex characters>', 'reminder_secret');
-- Delete that Vault secret to switch reminders off at once.

-- ---------------------------------------------------------------- moving a visit resets the reminder

create or replace function public.booking_reminder_reset()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.confirmed_for is distinct from old.confirmed_for and coalesce(old.reminder_state, '') <> 'opted_out' then
    new.reminder_state := null;
    new.reminder_at := null;
  end if;
  return new;
end;
$$;

revoke all on function public.booking_reminder_reset() from public, anon, authenticated;

drop trigger if exists booking_reminder_reset on public.booking_requests;
create trigger booking_reminder_reset before update on public.booking_requests
  for each row execute function public.booking_reminder_reset();

-- ---------------------------------------------------------------- the secret check

-- Not exposed over the API (only "public" is).
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

create or replace function private.reminder_secret_ok(p_secret text)
returns boolean
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_secret text;
begin
  select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'reminder_secret';
  if v_secret is null or char_length(v_secret) < 32 then
    raise exception 'not_configured' using errcode = 'P0001';
  end if;
  return p_secret is not null and p_secret = v_secret;
end;
$$;

revoke all on function private.reminder_secret_ok(text) from public, anon, authenticated;

-- ---------------------------------------------------------------- for the Worker only

-- Visits booked for tomorrow (IST) whose person agreed to a reminder and that have not had one.
-- Marks them "queued" in the same step, so a second run (or a second Worker) never sends twice.
create or replace function public.reminders_claim(p_secret text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_from timestamptz := (date_trunc('day', now() at time zone 'Asia/Kolkata') + interval '1 day') at time zone 'Asia/Kolkata';
  v_out jsonb;
begin
  if not private.reminder_secret_ok(p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  with due as (
    select id from public.booking_requests
     where status = 'booked' and reminder_ok and reminder_state is null
       and confirmed_for >= v_from and confirmed_for < v_from + interval '1 day'
     order by confirmed_for
     limit 200
     for update skip locked
  ), claimed as (
    update public.booking_requests b
       set reminder_state = 'queued', reminder_at = now()
      from due where b.id = due.id
    returning b.id, b.phone, b.confirmed_for, b.place, b.language
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'id', id, 'phone', phone, 'at', confirmed_for, 'place', place, 'language', language)), '[]'::jsonb)
    into v_out from claimed;
  return v_out;
end;
$$;

-- What happened to one claimed reminder: true sent, false failed.
create or replace function public.reminders_report(p_secret text, p_id uuid, p_ok boolean)
returns boolean
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if not private.reminder_secret_ok(p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  update public.booking_requests
     set reminder_state = case when p_ok then 'sent' else 'failed' end, reminder_at = now()
   where id = p_id and reminder_state = 'queued';
  return found;
end;
$$;

-- The person replied STOP: no more reminders for any request from that number.
-- Returns how many requests were switched off (0 if the number isn't known).
create or replace function public.reminders_opt_out(p_secret text, p_phone text)
returns integer
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_digits text := right(regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g'), 10);
  v_count integer;
begin
  if not private.reminder_secret_ok(p_secret) then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if char_length(v_digits) < 8 then
    return 0;
  end if;
  update public.booking_requests
     set reminder_ok = false, reminder_state = 'opted_out', reminder_at = now()
   where right(regexp_replace(phone, '[^0-9]', '', 'g'), 10) = v_digits
     and (reminder_ok or reminder_state is distinct from 'opted_out');
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- The Worker calls these with the public key; the secret is what protects them.
revoke all on function public.reminders_claim(text) from public, anon, authenticated;
revoke all on function public.reminders_report(text, uuid, boolean) from public, anon, authenticated;
revoke all on function public.reminders_opt_out(text, text) from public, anon, authenticated;
grant execute on function public.reminders_claim(text) to anon;
grant execute on function public.reminders_report(text, uuid, boolean) to anon;
grant execute on function public.reminders_opt_out(text, text) to anon;
