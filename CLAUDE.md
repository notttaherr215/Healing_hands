# Healing Hands Clinic website: working rules

Site for Dr Adnan Colombowala's psychiatry clinic in Mazgaon, Mumbai. Next.js 15 App Router,
TypeScript, Tailwind v4 + hand-written CSS in `src/app/globals.css`, static export (`output: "export"`).

- Content lives in typed files under `src/content/`; edit clinic facts only in `site.ts`.
- Source of truth for copy: `docs/source-content.md`.
- NMC (2023 regs, 6 Oct 2026 advertising guidelines): no testimonials, reviews or patient stories;
  no "best", "No. 1", "guaranteed", "cure"; no patient images.
  Show name and qualifications on doctor pages and footer. The registration number is left off the
  site by the family's choice (Dec 2026); it belongs on prescriptions, certificates and receipts. Dr Adnan approves all copy.
- Mental Healthcare Act 2017: state confidentiality; rights-based, non-stigmatising language.
- DPDP Act 2023: collect the minimum; never ask for clinical details in forms. Online booking stores
  only name, phone and booking preferences, for 90 days (see below).
- Crisis strip on every page (112, Tele MANAS 14416). Not an emergency service.
- Mark anything the doctor must confirm with `TODO-DOCTOR`.
- Run `npm run lint`, `npm run build` and `npm run check` (checks the built pages) before calling work done.
  CI also runs `scripts/smoke.mjs` in Chromium (see `.github/workflows/e2e.yml` for the local command).
- Online booking (Dec 2026): `src/components/BookingForm.tsx` + `src/lib/booking.ts` call Supabase (Mumbai) with
  fetch; staff page `/admin/`; database rules in `supabase/booking.sql`; setup in `docs/BOOKING.md`. Still a static
  export: switched on only when `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` are set at build.
  Any change to what is stored must update the SQL checks, the privacy page and the consent text together.
- Admin pages: wrap every `/admin/...` page in `AdminShell` (or `AdminGate` in a client page) and call Supabase with
  `adminFetch`, all from `@/lib/admin-auth`; add tabs in `src/content/admin.ts`. Sign-in is an emailed link only;
  sessions sign out when idle and expire after 7 days. Never log personal data to the console or put it in a
  notification, email or URL.
- Sign-in emails: Supabase Send Email hook -> `workers/auth-mail/index.js` (Cloudflare Worker
  `healing-hands-auth-mail`, sends only to verified staff inboxes in its `AUTH` binding). See `docs/BOOKING.md`.
- New-request emails: `supabase/booking-alert.sql` (trigger, sends only the reference) and
  `workers/booking-alert/index.js` (Cloudflare Worker `healing-hands-alerts`). Recipients and secrets live on
  Cloudflare and in Supabase Vault, never in this public repo.
- Calendar sync: `supabase/booking-calendar.sql` (trigger sends only the reference; `calendar_entry()` needs the
  Vault secret) and `workers/booking-calendar/index.js` (Worker `healing-hands-calendar`, Google service account);
  guide `docs/CALENDAR.md`. Events hold only reference, initials, time and place. Test: `node workers/booking-calendar/test.mjs`.
- Patient records and prescriptions (Dec 2026): `/admin/patients/`, `/admin/prescription/`, `/admin/settings/`
  (`src/components/AdminRecords.tsx`, `RxSheet.tsx`, `AdminLetterhead.tsx`, `src/lib/records.ts`); database rules in
  `supabase/records.sql`; guide `docs/RECORDS.md`. Only `clinic_clinicians` can see records; only the doctor issues.
  Never log record content, never put names or notes in URLs, never add drug or dose defaults.
- WhatsApp reminders (Dec 2026): opt-in tick on the booking form (shown only when `NEXT_PUBLIC_WHATSAPP_REMINDERS=on`),
  `supabase/reminders.sql` (claim/report/opt-out behind Vault secret `reminder_secret`), Cloudflare Worker
  `workers/reminders/` (`healing-hands-reminders`, WhatsApp Cloud API); guide `docs/REMINDERS.md`. The message holds
  only date, time and place: never a name, the specialty or anything clinical.
