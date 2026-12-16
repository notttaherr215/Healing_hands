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
grant update (status) on public.booking_requests to authenticated;

-- ---------------------------------------------------------------- who is staff

create or replace function public.is_booking_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.booking_admins where user_id = auth.uid());
$$;

revoke all on function public.is_booking_admin() from public, anon;
grant execute on function public.is_booking_admin() to authenticated;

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

drop trigger if exists booking_touch on public.booking_requests;
create trigger booking_touch before update on public.booking_requests
  for each row execute function public.booking_touch();

-- ---------------------------------------------------------------- the one public entry point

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
  p_service text default null
)
returns text
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_phone text := btrim(p_phone);
  -- Last 10 digits, so +91 98200 12345 and 098200-12345 count as the same number.
  v_digits text := right(regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g'), 10);
  v_ref text;
  -- No 0/O, 1/I/L, so a reference is easy to read out on the phone.
  v_alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  if (select count(*) from public.booking_requests
      where right(regexp_replace(phone, '[^0-9]', '', 'g'), 10) = v_digits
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
    (ref, name, phone, contact_by, for_whom, visit, place, days, time_pref, language, service)
  values
    (v_ref, btrim(p_name), v_phone, p_contact_by, p_for_whom, p_visit, btrim(p_place),
     coalesce(p_days, '{}'), p_time_pref, p_language, nullif(btrim(p_service), ''));

  return v_ref;
end;
$$;

revoke all on function public.request_booking(text, text, text, text, text, text, text[], text, text, text) from public;
grant execute on function public.request_booking(text, text, text, text, text, text, text[], text, text, text) to anon, authenticated;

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
-- form. .github/workflows/booking-keepalive.yml calls this once a day. It reveals nothing.
create or replace function public.booking_ping()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select count(*) from public.booking_requests) >= 0;
$$;

revoke all on function public.booking_ping() from public;
grant execute on function public.booking_ping() to anon;
