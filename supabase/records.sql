-- Healing Hands: patient records and prescriptions (the doctor's area of /admin/).
-- Run once in the Supabase SQL editor after booking.sql (project region: Mumbai, ap-south-1). Safe to re-run.
-- Setup steps: docs/RECORDS.md.
--
-- Design (DPDP Act 2023, Mental Healthcare Act 2017 s.23 confidentiality, NMC Telemedicine Guidelines 2020):
--  * Nothing here is public. The anon role has no grants and no policies on any table.
--  * Access is narrower than the booking page: only people in clinic_clinicians can see records.
--      doctor  can do everything, and is the only role that can issue (sign) a prescription.
--      admin   can read everything, add and edit patients, write visit notes and draft prescriptions,
--              but cannot issue one. Taher's role, so he can run the clinic side without signing.
--  * Records are kept (no automatic deletion): medical records must be retained. Nothing can be
--    deleted through the API. Patients are archived, prescriptions are voided with a reason.
--  * An issued prescription is frozen: a trigger takes a snapshot of the letterhead and the patient at
--    the moment of issue, and refuses any later change except voiding it.
--  * Every insert/update is written to records_audit (who, when, which row, what action), never the
--    content itself, so the audit trail holds no clinical data.

-- ---------------------------------------------------------------- who may see records

-- The role checks run as the caller (security invoker): the "own row" policy below lets each person
-- read only their own entry, which is all the checks need.
create table if not exists public.clinic_clinicians (
  user_id  uuid primary key references auth.users (id) on delete cascade,
  role     text not null check (role in ('doctor', 'admin')),
  added_at timestamptz not null default now()
);
alter table public.clinic_clinicians enable row level security;
revoke all on public.clinic_clinicians from anon, authenticated, public;
grant select on public.clinic_clinicians to authenticated;

create or replace function public.clinic_role()
returns text language sql stable security invoker set search_path = '' as $$
  select role from public.clinic_clinicians where user_id = auth.uid();
$$;
create or replace function public.is_clinician()
returns boolean language sql stable security invoker set search_path = '' as $$
  select exists (select 1 from public.clinic_clinicians where user_id = auth.uid());
$$;
create or replace function public.is_doctor()
returns boolean language sql stable security invoker set search_path = '' as $$
  select exists (select 1 from public.clinic_clinicians where user_id = auth.uid() and role = 'doctor');
$$;
revoke all on function public.clinic_role() from public, anon;
revoke all on function public.is_clinician() from public, anon;
revoke all on function public.is_doctor() from public, anon;
grant execute on function public.clinic_role() to authenticated;
grant execute on function public.is_clinician() to authenticated;
grant execute on function public.is_doctor() to authenticated;

drop policy if exists "own row" on public.clinic_clinicians;
create policy "own row" on public.clinic_clinicians for select to authenticated using (user_id = (select auth.uid()));

-- ---------------------------------------------------------------- letterhead (one row)

create table if not exists public.clinic_letterhead (
  id             int primary key default 1 check (id = 1),
  doctor_name    text not null default 'Dr Adnan Colombowala' check (char_length(doctor_name) between 1 and 80),
  qualifications text not null default 'MBBS, MD (Psychiatry), DNB (Psychiatry), PDF (Child & Adolescent Psychiatry)' check (char_length(qualifications) <= 200),
  title_line     text not null default 'Consultant Psychiatrist' check (char_length(title_line) <= 120),
  reg_no         text check (char_length(reg_no) <= 40),
  reg_council    text not null default 'Maharashtra Medical Council' check (char_length(reg_council) <= 80),
  clinic_name    text not null default 'Healing Hands Clinic' check (char_length(clinic_name) <= 80),
  address        text not null default 'Shop No. 5, 88/89 Loonat Manzil, Matharpakdi Road, Mazgaon, Mumbai 400010' check (char_length(address) <= 200),
  phone          text not null default '+91 99209 80723' check (char_length(phone) <= 60),
  email          text not null default 'hello@healingahand.com' check (char_length(email) <= 80),
  website        text not null default 'healingahand.com' check (char_length(website) <= 80),
  hours          text not null default 'Mon to Sat, 5 to 9 pm' check (char_length(hours) <= 120),
  footer_note    text not null default 'In an emergency call 112. Tele MANAS: 14416 (free, 24x7).' check (char_length(footer_note) <= 200),
  updated_at     timestamptz,
  updated_by     uuid
);
insert into public.clinic_letterhead (id) values (1) on conflict (id) do nothing;
alter table public.clinic_letterhead enable row level security;
revoke all on public.clinic_letterhead from anon, authenticated, public;
grant select on public.clinic_letterhead to authenticated;
grant update (doctor_name, qualifications, title_line, reg_no, reg_council, clinic_name, address, phone, email, website, hours, footer_note)
  on public.clinic_letterhead to authenticated;
drop policy if exists "clinicians read" on public.clinic_letterhead;
drop policy if exists "clinicians update" on public.clinic_letterhead;
create policy "clinicians read" on public.clinic_letterhead for select to authenticated using ((select public.is_clinician()));
create policy "clinicians update" on public.clinic_letterhead for update to authenticated
  using ((select public.is_clinician())) with check ((select public.is_clinician()));

-- ---------------------------------------------------------------- patients

create sequence if not exists public.patient_no_seq;
create table if not exists public.patients (
  id            uuid primary key default gen_random_uuid(),
  patient_no    text not null unique default ('HH-P-' || lpad(nextval('public.patient_no_seq')::text, 4, '0')),
  full_name     text not null check (char_length(btrim(full_name)) between 1 and 100),
  sex           text not null default 'Not stated' check (sex in ('Female', 'Male', 'Other', 'Not stated')),
  dob           date check (dob between date '1900-01-01' and current_date),
  age_years     int check (age_years between 0 and 120),
  phone         text check (phone ~ '^\+?[0-9][0-9 ()-]{7,19}$'),
  guardian_name text check (char_length(guardian_name) <= 100),
  address       text check (char_length(address) <= 300),
  language      text check (char_length(language) <= 30),
  allergies     text check (char_length(allergies) <= 500),
  booking_ref   text check (booking_ref ~ '^HH-[A-Z0-9]{5}$'),
  archived      boolean not null default false,
  created_at    timestamptz not null default now(),
  created_by    uuid default auth.uid(),
  updated_at    timestamptz,
  updated_by    uuid
);
create index if not exists patients_name on public.patients (lower(full_name));
create index if not exists patients_phone on public.patients (phone);

-- ---------------------------------------------------------------- visits (clinical notes)

create table if not exists public.visits (
  id          uuid primary key default gen_random_uuid(),
  patient_id  uuid not null references public.patients (id),
  seen_on     date not null default (now() at time zone 'Asia/Kolkata')::date check (seen_on <= current_date + 1),
  place       text check (char_length(place) <= 120),
  mode        text not null default 'In person' check (mode in ('In person', 'Video', 'Phone')),
  complaints  text check (char_length(complaints) <= 4000),
  findings    text check (char_length(findings) <= 4000),
  diagnosis   text check (char_length(diagnosis) <= 500),
  plan        text check (char_length(plan) <= 4000),
  next_review date,
  created_at  timestamptz not null default now(),
  created_by  uuid default auth.uid(),
  updated_at  timestamptz,
  updated_by  uuid
);
create index if not exists visits_patient on public.visits (patient_id, seen_on desc);

-- ---------------------------------------------------------------- prescriptions

-- items is a list of medicines: [{"name","strength","dose","when","duration","notes"}], free text only.
create or replace function public.rx_items_ok(items jsonb)
returns boolean language sql immutable set search_path = '' as $$
  select jsonb_typeof(items) = 'array'
     and jsonb_array_length(items) <= 25
     and not exists (
       select 1 from jsonb_array_elements(items) e
       where jsonb_typeof(e) <> 'object'
          or char_length(coalesce(e->>'name', '')) not between 1 and 120
          or char_length(coalesce(e->>'strength', '')) > 60
          or char_length(coalesce(e->>'dose', '')) > 80
          or char_length(coalesce(e->>'when', '')) > 60
          or char_length(coalesce(e->>'duration', '')) > 60
          or char_length(coalesce(e->>'notes', '')) > 200
     );
$$;

create sequence if not exists public.rx_no_seq;
create table if not exists public.prescriptions (
  id             uuid primary key default gen_random_uuid(),
  rx_no          text not null unique default ('HH-RX-' || lpad(nextval('public.rx_no_seq')::text, 5, '0')),
  patient_id     uuid not null references public.patients (id),
  visit_id       uuid references public.visits (id),
  status         text not null default 'draft' check (status in ('draft', 'issued', 'void')),
  consult_mode   text not null default 'In person' check (consult_mode in ('In person', 'Video', 'Phone')),
  diagnosis      text check (char_length(diagnosis) <= 500),
  items          jsonb not null default '[]' check (public.rx_items_ok(items)),
  investigations text check (char_length(investigations) <= 1000),
  advice         text check (char_length(advice) <= 2000),
  follow_up      date,
  issued_at      timestamptz,
  issued_by      uuid,
  snapshot       jsonb,
  void_reason    text check (char_length(void_reason) <= 300),
  created_at     timestamptz not null default now(),
  created_by     uuid default auth.uid(),
  updated_at     timestamptz,
  updated_by     uuid
);
create index if not exists prescriptions_patient on public.prescriptions (patient_id, created_at desc);

-- ---------------------------------------------------------------- triggers

create or replace function public.records_touch()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'INSERT' and tg_table_name <> 'clinic_letterhead' then
    new.created_at := now();
    new.created_by := auth.uid();
  else
    new.updated_at := now();
    new.updated_by := auth.uid();
  end if;
  return new;
end;
$$;

-- Issuing freezes a prescription; after that it can only be voided.
create or replace function public.rx_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  p public.patients;
  l public.clinic_letterhead;
  reason text;
begin
  if tg_op = 'INSERT' then
    if new.status <> 'draft' then raise exception 'new prescriptions start as drafts'; end if;
    new.issued_at := null; new.issued_by := null; new.snapshot := null; new.void_reason := null;
    return new;
  end if;

  if old.status = 'void' then
    raise exception 'a voided prescription cannot be changed';
  end if;

  if old.status = 'issued' then
    if new.status <> 'void' or new.void_reason is null or btrim(new.void_reason) = '' then
      raise exception 'an issued prescription cannot be edited; void it with a reason and write a new one';
    end if;
    if not public.is_doctor() then raise exception 'only the doctor can void a prescription'; end if;
    -- Keep every other column exactly as issued.
    reason := btrim(new.void_reason);
    new := old;
    new.status := 'void';
    new.void_reason := reason;
    new.updated_at := now();
    new.updated_by := auth.uid();
    return new;
  end if;

  -- old.status = 'draft'
  if new.status = 'void' then
    -- Discarding a draft: kept for the record, never deleted.
    new.void_reason := coalesce(nullif(btrim(new.void_reason), ''), 'Draft discarded');
    return new;
  end if;
  if new.status = 'issued' then
    if not public.is_doctor() then raise exception 'only the doctor can issue a prescription'; end if;
    if jsonb_array_length(new.items) = 0 and coalesce(btrim(new.advice), '') = '' then
      raise exception 'add at least one medicine or some advice before issuing';
    end if;
    select * into p from public.patients where id = new.patient_id;
    select * into l from public.clinic_letterhead where id = 1;
    new.issued_at := now();
    new.issued_by := auth.uid();
    new.snapshot := jsonb_build_object(
      'letterhead', to_jsonb(l) - 'updated_at' - 'updated_by' - 'id',
      'patient', jsonb_build_object(
        'patient_no', p.patient_no, 'full_name', p.full_name, 'sex', p.sex,
        'age', coalesce(extract(year from age(current_date, p.dob))::int, p.age_years),
        'phone', p.phone, 'guardian_name', p.guardian_name, 'address', p.address, 'allergies', p.allergies));
  else
    new.issued_at := null; new.issued_by := null; new.snapshot := null;
  end if;
  new.void_reason := null;
  return new;
end;
$$;

create table if not exists public.records_audit (
  id      bigserial primary key,
  at      timestamptz not null default now(),
  user_id uuid,
  tbl     text not null,
  row_id  text not null,
  action  text not null
);
create index if not exists records_audit_at on public.records_audit (at desc);

create or replace function public.records_audit_row()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.records_audit (user_id, tbl, row_id, action)
  values (auth.uid(), tg_table_name, coalesce(new.id::text, ''),
          case when tg_op = 'UPDATE' and to_jsonb(new)->>'status' is distinct from to_jsonb(old)->>'status'
               then to_jsonb(new)->>'status' else lower(tg_op) end);
  return null;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['patients', 'visits', 'prescriptions', 'clinic_letterhead'] loop
    execute format('drop trigger if exists records_touch on public.%I', t);
    execute format('create trigger records_touch before insert or update on public.%I for each row execute function public.records_touch()', t);
    execute format('drop trigger if exists records_audit on public.%I', t);
    execute format('create trigger records_audit after insert or update on public.%I for each row execute function public.records_audit_row()', t);
  end loop;
end $$;

drop trigger if exists rx_guard on public.prescriptions;
-- Named so it runs after records_touch (triggers fire in name order).
drop trigger if exists rx_zguard on public.prescriptions;
create trigger rx_zguard before insert or update on public.prescriptions for each row execute function public.rx_guard();

-- ---------------------------------------------------------------- access

alter table public.patients enable row level security;
alter table public.visits enable row level security;
alter table public.prescriptions enable row level security;
alter table public.records_audit enable row level security;

revoke all on public.patients, public.visits, public.prescriptions, public.records_audit from anon, authenticated, public;
grant select on public.patients, public.visits, public.prescriptions to authenticated;
-- Column lists, so numbers, audit fields and the issue snapshot are only ever set by the database.
grant insert (full_name, sex, dob, age_years, phone, guardian_name, address, language, allergies, booking_ref)
  on public.patients to authenticated;
grant update (full_name, sex, dob, age_years, phone, guardian_name, address, language, allergies, booking_ref, archived)
  on public.patients to authenticated;
grant insert (patient_id, seen_on, place, mode, complaints, findings, diagnosis, plan, next_review) on public.visits to authenticated;
grant update (seen_on, place, mode, complaints, findings, diagnosis, plan, next_review) on public.visits to authenticated;
grant insert (patient_id, visit_id, consult_mode, diagnosis, items, investigations, advice, follow_up) on public.prescriptions to authenticated;
grant update (visit_id, status, consult_mode, diagnosis, items, investigations, advice, follow_up, void_reason) on public.prescriptions to authenticated;

do $$
declare t text;
begin
  foreach t in array array['patients', 'visits', 'prescriptions'] loop
    execute format('drop policy if exists "clinicians read" on public.%I', t);
    execute format('drop policy if exists "clinicians add" on public.%I', t);
    execute format('drop policy if exists "clinicians edit" on public.%I', t);
    execute format('create policy "clinicians read" on public.%I for select to authenticated using ((select public.is_clinician()))', t);
    execute format('create policy "clinicians add" on public.%I for insert to authenticated with check ((select public.is_clinician()))', t);
    execute format('create policy "clinicians edit" on public.%I for update to authenticated using ((select public.is_clinician())) with check ((select public.is_clinician()))', t);
  end loop;
end $$;

drop policy if exists "clinicians read" on public.records_audit;
create policy "clinicians read" on public.records_audit for select to authenticated using ((select public.is_clinician()));

-- ---------------------------------------------------------------- clinicians
-- Add people after they exist in Authentication > Users (the booking setup already invited both):
--   insert into public.clinic_clinicians (user_id, role) select id, 'doctor' from auth.users where email = '...'
--   on conflict (user_id) do update set role = excluded.role;
-- The repo is public, so the clinic's own staff emails are not written here (see docs/RECORDS.md).

-- ---------------------------------------------------------------- activity log with names

-- The log shows staff emails rather than ids. Only clinicians get rows back.
create or replace function public.records_activity()
returns table (id bigint, at timestamptz, who text, tbl text, row_id text, action text)
language sql stable security definer set search_path = '' as $$
  select a.id, a.at, coalesce(u.email, 'system'), a.tbl, a.row_id, a.action
  from public.records_audit a left join auth.users u on u.id = a.user_id
  where public.is_clinician()
  order by a.at desc
  limit 200;
$$;
revoke all on function public.records_activity() from public, anon;
grant execute on function public.records_activity() to authenticated;

-- Trigger functions are not for calling directly (Supabase security advisor).
revoke all on function public.rx_guard() from public, anon, authenticated;
revoke all on function public.records_audit_row() from public, anon, authenticated;
revoke all on function public.records_touch() from public, anon, authenticated;
revoke all on function public.rx_items_ok(jsonb) from anon;
