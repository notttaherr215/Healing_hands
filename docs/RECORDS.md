# Patient records and prescriptions

The doctor's area of the staff pages (Dec 2026). Same sign-in as appointment requests.

| Page | What it does |
| --- | --- |
| `/admin/patients/` | Dashboard (patients, seen today, reviews due/overdue), search by name, phone or `HH-P` number, new patient (can start from an appointment request), patient file with visit notes and prescriptions |
| `/admin/prescription/?id=…` | The prescription on the clinic letterhead. "Print or save as PDF" (A4) |
| `/admin/settings/` | Letterhead details (including the registration number) and the activity log |

## How to open it

1. Go to https://healingahand.com/admin/ and sign in with your staff email (a one-time link is emailed).
2. Use the **Patients** tab. Open the link on the same device and browser.

## Who can see what (supabase/records.sql)

- Only people in `public.clinic_clinicians` can see anything. Being a booking admin is not enough.
- `doctor` (Dr Adnan): everything, and the only role that can **issue** or **void** a prescription.
- `admin` (Taher): can read everything, add and edit patients, write visit notes and draft prescriptions,
  but cannot issue or void them.
- Add or change someone (Supabase SQL editor, after they exist in Authentication > Users):

  ```sql
  insert into public.clinic_clinicians (user_id, role)
  select id, 'doctor' from auth.users where email = 'person@example.com'
  on conflict (user_id) do update set role = excluded.role;
  ```

  Remove: `delete from public.clinic_clinicians where user_id = (select id from auth.users where email = '...');`

## Rules the database enforces

- The public (anon) key has no access to any records table. Tested with `set local role anon`.
- Nothing can be deleted through the API. Patients are archived; prescriptions are voided with a reason.
- Prescription numbers (`HH-RX-00001`) and patient numbers (`HH-P-0001`) come from the database.
- Issuing a prescription stores a snapshot of the letterhead and the patient's details, and freezes it.
  After that only voiding (doctor, with a reason) is allowed. Reprints always match the original.
- Created/updated by and at are set by the database, not the browser.
- `records_audit` logs who did what and when (never the content). Shown on `/admin/settings/`.
- Every text field has a length limit; medicines are checked by `rx_items_ok()`.
- Records are not deleted automatically (unlike booking requests, 90 days).

## Prescriptions: what's on the page

Clinic letterhead, doctor's name, qualifications and registration number, patient name, age/sex,
patient ID, parent/guardian, date, Rx number, allergies, diagnosis, medicines in generic CAPITALS with
strength, dose, timing and duration, investigations, advice, follow-up date, signature block.

- **Registration number**: `TODO-DOCTOR`. Enter it under Letterhead. Until then a blank line prints.
  NMC rules need it on prescriptions; it stays off the public website.
- Teleconsultations: the form warns that List C drugs (Schedule X, NDPS) can't be prescribed by video
  or phone under the Telemedicine Practice Guidelines 2020.
- The medicine suggestions (`src/content/medicines.ts`) are generic names only, no doses.

## Testing

The container can't reach Supabase, so the browser flows were tested against a mocked API with
Playwright, and the database rules with `execute_sql` in a rolled-back transaction as each role.
