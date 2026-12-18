-- Healing Hands: online appointment requests.
-- Run once in the Supabase SQL editor (project region: Mumbai, ap-south-1). Safe to re-run.
-- Setup steps: docs/BOOKING.md.
--
-- Design (DPDP Act 2023, Mental Healthcare Act 2017):
--  * The public site can do exactly one thing: call request_booking(). It cannot read, list,
--    change or delete any request. The table has no policies for the anon role.
--  * Only the minimum is stored: a name, a phone number and booking preferences. No symptoms,
--    diagnoses or free text. Every column has a check.
--  * Signed-in clinic staff listed in booking_admins can read requests, change their status and
--    delete them. Anyone else who signs in sees nothing.
--  * Requests are deleted automatically 90 days after they were made.
--  * Spam limits: 3 requests per phone number per day, 40 requests in total per hour.

-- ---------------------------------------------------------------- tables

create table if not exists public.booking_requests (
  id          uuid primary key default gen_random_uuid(),
  ref         text not null unique,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz,
  name        text not null check (char_length(name) between 1 and 80),
  phone       text not null check (phone ~ '^\+?[0-9][0-9 ()-]{7,19}$'),
  contact_by  text not null check (contact_by in ('Call', 'WhatsApp')),
  for_whom    text not null check (for_whom in ('Myself', 'My child', 'A family member')),
  visit       text not null check (visit in ('First visit', 'Follow-up')),
  place       text not null check (char_length(place) between 1 and 120),
  days        text[] not null default '{}' check (
                cardinality(days) <= 7
                and days <@ array['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday']),
  time_pref   text not null check (char_length(time_pref) <= 40),
  language    text not null check (language in ('English', 'Hindi', 'Marathi', 'Urdu', 'Gujarati', 'Other')),
  service     text check (char_length(service) <= 120),
  status      text not null default 'new' check (status in ('new', 'contacted', 'booked', 'closed'))
);

-- v2 (17 Dec 2026): when the person would like to come, and the time staff confirmed with them.
alter table public.booking_requests add column if not exists start_pref text
  check (start_pref in ('As soon as possible', 'This week', 'Next week', 'I''m flexible'));
alter table public.booking_requests add column if not exists confirmed_for timestamptz;

-- v3 (Dec 2026): a WhatsApp reminder the day before a booked visit, only if the person ticked the box
-- (false unless they did). reminder_state is set by supabase/reminders.sql, never by the public.
alter table public.booking_requests add column if not exists reminder_ok boolean not null default false;
alter table public.booking_requests add column if not exists reminder_state text
  check (reminder_state in ('queued', 'sent', 'failed', 'opted_out'));
alter table public.booking_requests add column if not exists reminder_at timestamptz;

-- v4 (18 Dec 2026): staff can add an appointment for someone who phoned or walked in, without an
-- online request (staff_add_booking() below). source says which way it came; the same fields, checks
-- and 90-day deletion apply. Clinic-added rows never get a WhatsApp reminder: that needs the person's
-- own tick on the form.
alter table public.booking_requests add column if not exists source text not null default 'online'
  check (source in ('online', 'clinic'));

create index if not exists booking_requests_created_at on public.booking_requests (created_at desc);
create index if not exists booking_requests_phone on public.booking_requests (phone, created_at);

-- Clinic staff who may see requests. Add a row after creating the user in Authentication > Users:
--   insert into public.booking_admins (user_id) select id from auth.users where email = 'someone@example.com';
create table if not exists public.booking_admins (
  user_id uuid primary key references auth.users (id) on delete cascade
);

alter table public.booking_requests enable row level security;
alter table public.booking_admins enable row level security;

-- Supabase grants new tables to anon and authenticated by default. Take that back and grant only
-- what the admin page uses.
revoke all on public.booking_requests from anon, authenticated, public;
revoke all on public.booking_admins from anon, authenticated, public;
grant select, delete on public.booking_requests to authenticated;
grant update (status, confirmed_for, reminder_ok) on public.booking_requests to authenticated;

-- A signed-in person may see only their own row in booking_admins (so the staff check below can run
-- with their own rights instead of the owner's). Nobody can add, change or remove rows over the API:
-- staff are added in the SQL editor only.
grant select on public.booking_admins to authenticated;
drop policy if exists "own row" on public.booking_admins;
create policy "own row" on public.booking_admins for select to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------- who is staff

create or replace function public.is_booking_admin()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (select 1 from public.booking_admins where user_id = auth.uid());
$$;

revoke all on function public.is_booking_admin() from public, anon, authenticated;
grant execute on function public.is_booking_admin() to authenticated;

-- Generic name for "signed-in clinic staff", for other admin areas' policies. Same list.
create or replace function public.is_staff()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (select 1 from public.booking_admins where user_id = auth.uid());
$$;

revoke all on function public.is_staff() from public, anon, authenticated;
grant execute on function public.is_staff() to authenticated;

drop policy if exists "staff read" on public.booking_requests;
drop policy if exists "staff update" on public.booking_requests;
drop policy if exists "staff delete" on public.booking_requests;
create policy "staff read" on public.booking_requests for select to authenticated using ((select public.is_booking_admin()));
create policy "staff update" on public.booking_requests for update to authenticated using ((select public.is_booking_admin())) with check ((select public.is_booking_admin()));
create policy "staff delete" on public.booking_requests for delete to authenticated using ((select public.is_booking_admin()));

create or replace function public.booking_touch()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function public.booking_touch() from public, anon, authenticated;

drop trigger if exists booking_touch on public.booking_requests;
create trigger booking_touch before update on public.booking_requests
  for each row execute function public.booking_touch();

-- ---------------------------------------------------------------- the one public entry point

-- v1 took 10 arguments; v2 added p_start_pref, v3 adds p_reminder (both optional, so older pages keep
-- working). Drop the old ones first so PostgREST never has two candidates to choose from.
drop function if exists public.request_booking(text, text, text, text, text, text, text[], text, text, text);
drop function if exists public.request_booking(text, text, text, text, text, text, text[], text, text, text, text);

create or replace function public.request_booking(
  p_name text,
  p_phone text,
  p_contact_by text,
  p_for_whom text,
  p_visit text,
  p_place text,
  p_days text[],
  p_time_pref text,
  p_language text,
  p_service text default null,
  p_start_pref text default null,
  p_reminder boolean default false
)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
  v_place text := btrim(coalesce(p_place, ''));
  v_service text := nullif(btrim(coalesce(p_service, '')), '');
  v_raw text := btrim(coalesce(p_phone, ''));
  v_digits text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  v_phone text;
  v_ref text;
  -- No 0/O, 1/I/L, so a reference is easy to read out on the phone.
  v_alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  -- Name: 2 to 80 characters, letters in any script, no digits, links or code-like characters.
  if char_length(v_name) < 2 or char_length(v_name) > 80
     or v_name ~ '[0-9<>{}\[\]@/\\:;=_|#$%^*~`"]' or v_name ~* '(https?|www\.)' then
    raise exception 'invalid_name' using errcode = 'P0001';
  end if;

  -- Phone, stored as +<country><number>. India: 10 digits, optionally with 0 or 91 in front.
  if v_raw ~ '^\+' then
    if v_digits ~ '^91' and v_digits !~ '^91[0-9]{10}$' then
      raise exception 'invalid_phone' using errcode = 'P0001';
    end if;
    if char_length(v_digits) between 8 and 15 then v_phone := '+' || v_digits; end if;
  elsif v_digits ~ '^[0-9]{10}$' then
    v_phone := '+91' || v_digits;
  elsif v_digits ~ '^0[0-9]{10}$' then
    v_phone := '+91' || substr(v_digits, 2);
  elsif v_digits ~ '^91[6-9][0-9]{9}$' then
    v_phone := '+' || v_digits;
  end if;
  if v_phone is null or v_raw ~ '[^0-9+ ()-]' then
    raise exception 'invalid_phone' using errcode = 'P0001';
  end if;

  if char_length(v_place) < 2 or v_place ~* '(https?|www\.)' or v_place ~ '[<>]'
     or coalesce(v_service, '') ~* '(https?|www\.)' or coalesce(v_service, '') ~ '[<>]'
     or coalesce(p_time_pref, '') not in ('Earlier in the session', 'Later in the session', 'Any time') then
    raise exception 'invalid_choice' using errcode = 'P0001';
  end if;

  -- The same person asking again for the same place within a week: give back the open request.
  select ref into v_ref from public.booking_requests
   where right(regexp_replace(phone, '[^0-9]', '', 'g'), 10) = right(v_digits, 10)
     and place = v_place and status in ('new', 'contacted')
     and created_at > now() - interval '7 days'
   order by created_at desc limit 1;
  if v_ref is not null then
    -- A yes to reminders on the repeat counts; a missing tick never takes back an earlier yes.
    if coalesce(p_reminder, false) then
      update public.booking_requests set reminder_ok = true where ref = v_ref;
    end if;
    return v_ref;
  end if;

  if (select count(*) from public.booking_requests
      where right(regexp_replace(phone, '[^0-9]', '', 'g'), 10) = right(v_digits, 10)
        and created_at > now() - interval '1 day') >= 3 then
    raise exception 'too_many_for_phone' using errcode = 'P0001';
  end if;
  if (select count(*) from public.booking_requests where created_at > now() - interval '1 hour') >= 40 then
    raise exception 'busy' using errcode = 'P0001';
  end if;

  loop
    v_ref := 'HH-' || (
      select string_agg(substr(v_alphabet, 1 + floor(random() * length(v_alphabet))::int, 1), '')
      from generate_series(1, 5)
    );
    exit when not exists (select 1 from public.booking_requests where ref = v_ref);
  end loop;

  insert into public.booking_requests
    (ref, name, phone, contact_by, for_whom, visit, place, days, time_pref, language, service, start_pref, reminder_ok)
  values
    (v_ref, v_name, v_phone, p_contact_by, p_for_whom, p_visit, v_place,
     coalesce(p_days, '{}'), p_time_pref, p_language, v_service, nullif(btrim(coalesce(p_start_pref, '')), ''),
     coalesce(p_reminder, false));

  return v_ref;
exception
  when check_violation or not_null_violation then
    raise exception 'invalid_choice' using errcode = 'P0001';
end;
$$;

-- Only the public (anon) key may call it: the form never sends a staff token.
revoke all on function public.request_booking(text, text, text, text, text, text, text[], text, text, text, text, boolean) from public, anon, authenticated;
grant execute on function public.request_booking(text, text, text, text, text, text, text[], text, text, text, text, boolean) to anon;

-- ---------------------------------------------------------------- 90-day deletion

create extension if not exists pg_cron;

select cron.unschedule(jobid) from cron.job where jobname = 'booking-requests-retention';
select cron.schedule(
  'booking-requests-retention',
  '30 21 * * *', -- 03:00 IST every day
  $$delete from public.booking_requests where created_at < now() - interval '90 days'$$
);

-- ---------------------------------------------------------------- keep-alive

-- Supabase pauses free projects after 7 days with little activity, which would stop the booking
-- form. .github/workflows/booking-keepalive.yml calls this once a day. It reads nothing and runs with
-- the caller's own (anon) rights.
create or replace function public.booking_ping()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select true;
$$;

revoke all on function public.booking_ping() from public, anon, authenticated;
grant execute on function public.booking_ping() to anon;

-- ---------------------------------------------------------------- appointments added by staff

-- For someone who phoned or walked in: staff on /admin/ add the appointment themselves. Only people in
-- booking_admins may call it. The same name, phone and choice checks as request_booking(); no spam limits
-- (staff are signed in) and no duplicate merge (staff see the list). With a time it is saved as Booked and
-- goes to the calendar; without one it is saved as Contacted. No new-request email (booking-alert.sql
-- skips clinic rows) and never a WhatsApp reminder.
create or replace function public.staff_add_booking(
  p_name text,
  p_phone text,
  p_contact_by text,
  p_for_whom text,
  p_visit text,
  p_place text,
  p_language text,
  p_confirmed_for timestamptz default null
)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
  v_place text := btrim(coalesce(p_place, ''));
  v_raw text := btrim(coalesce(p_phone, ''));
  v_digits text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g');
  v_phone text;
  v_ref text;
  v_alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  if auth.uid() is null or not exists (select 1 from public.booking_admins where user_id = auth.uid()) then
    raise exception 'not_staff' using errcode = '42501';
  end if;

  if char_length(v_name) < 2 or char_length(v_name) > 80
     or v_name ~ '[0-9<>{}\[\]@/\\:;=_|#$%^*~`"]' or v_name ~* '(https?|www\.)' then
    raise exception 'invalid_name' using errcode = 'P0001';
  end if;

  if v_raw ~ '^\+' then
    if v_digits ~ '^91' and v_digits !~ '^91[0-9]{10}$' then
      raise exception 'invalid_phone' using errcode = 'P0001';
    end if;
    if char_length(v_digits) between 8 and 15 then v_phone := '+' || v_digits; end if;
  elsif v_digits ~ '^[0-9]{10}$' then
    v_phone := '+91' || v_digits;
  elsif v_digits ~ '^0[0-9]{10}$' then
    v_phone := '+91' || substr(v_digits, 2);
  elsif v_digits ~ '^91[6-9][0-9]{9}$' then
    v_phone := '+' || v_digits;
  end if;
  if v_phone is null or v_raw ~ '[^0-9+ ()-]' then
    raise exception 'invalid_phone' using errcode = 'P0001';
  end if;

  if char_length(v_place) < 2 or v_place ~* '(https?|www\.)' or v_place ~ '[<>]'
     or (p_confirmed_for is not null
         and (p_confirmed_for < now() - interval '1 day' or p_confirmed_for > now() + interval '1 year')) then
    raise exception 'invalid_choice' using errcode = 'P0001';
  end if;

  loop
    v_ref := 'HH-' || (
      select string_agg(substr(v_alphabet, 1 + floor(random() * length(v_alphabet))::int, 1), '')
      from generate_series(1, 5)
    );
    exit when not exists (select 1 from public.booking_requests where ref = v_ref);
  end loop;

  insert into public.booking_requests
    (ref, name, phone, contact_by, for_whom, visit, place, days, time_pref, language, status, confirmed_for, source)
  values
    (v_ref, v_name, v_phone, p_contact_by, p_for_whom, p_visit, v_place, '{}', 'Any time', p_language,
     case when p_confirmed_for is null then 'contacted' else 'booked' end, p_confirmed_for, 'clinic');

  -- The calendar trigger only watches updates, so tell it about a new booked time here
  -- (only if booking-calendar.sql has been run).
  if p_confirmed_for is not null and to_regprocedure('private.calendar_push(text)') is not null then
    execute 'select private.calendar_push($1)' using v_ref;
  end if;

  return v_ref;
exception
  when check_violation or not_null_violation then
    raise exception 'invalid_choice' using errcode = 'P0001';
end;
$$;

revoke all on function public.staff_add_booking(text, text, text, text, text, text, text, timestamptz) from public, anon, authenticated;
grant execute on function public.staff_add_booking(text, text, text, text, text, text, text, timestamptz) to authenticated;
