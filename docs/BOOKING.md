# Online booking: how it works and how to switch it on

## What it does

- **Patients:** on the Contact page, "Send request" stores the request and shows a reference such as
  `HH-4K7PZ`. Visit lengths vary, so it is a *request* (place, preferred days, time of day), not a fixed
  slot. The clinic confirms by call or WhatsApp. "WhatsApp instead" and "Email instead" still work.
  Places include every clinic and hospital in `src/content/site.ts`, plus online consultation and
  home visit (`src/content/booking.ts`).
- **Clinic staff:** `https://healingahand.com/admin/` (not linked anywhere, not indexed). Enter your staff
  email, open the one-time link Supabase emails you (no passwords). Then:
  - tabs New, Contacted, Upcoming, Booked, Closed and All, with counts; search by name, phone or reference;
    filter by place; newest or oldest first;
  - Call, or one-tap WhatsApp messages (confirm the booked time, reply, "missed you"); sending one moves a
    New request to Contacted;
  - **Book this time** (India time) records the confirmed appointment; **Add to calendar** gives a calendar file;
  - **Export CSV** for a spreadsheet; **Turn on alerts** for a browser notification when a new request
    arrives while the page is open (no names in it); the list refreshes every minute.
- **New-request email:** each new request emails staff "New appointment request HH-XXXXX" with a link to
  `/admin/`. It never contains the person's name, phone or choices. See "New-request emails" below.
- **Data:** Supabase, Mumbai region. Name, phone and booking preferences only, never symptoms. The public
  can only add a request through one checked function; only staff in `booking_admins` can read one, and
  staff can change only the status and the confirmed time. Requests are deleted after 90 days.
- **Checks (in the database, so they hold even if someone skips the form):** name 2 to 80 letters with no
  links, code or symbols; phone tidied to `+91…` (Indian mobiles must be 10 digits starting 6 to 9;
  numbers from abroad need the `+`); every choice must come from the form's lists; a repeat request from
  the same number for the same place within 7 days returns the first reference instead of a duplicate.
  Spam limits: 3 requests per phone number per day, 40 in total per hour. The form also has a hidden trap
  field and ignores sends faster than 2 seconds. Rules: `supabase/booking.sql`.
- **Until it is switched on**, the site works exactly as before (WhatsApp or email only, nothing stored).

## Switch it on

Done on 16 Dec 2026: project `healing-hands` (ref `yedtfhcuxkanfbuckhke`, Mumbai), SQL applied, Cloudflare
Pages variables set for production and preview. The steps are kept here in case it ever needs redoing.

1. **Create the project.** Go to supabase.com and sign up (the clinic Gmail is a good owner). Click
   **New project**: name `healing-hands`, region **South Asia (Mumbai)**, a strong database password
   (save it in your password manager). Free plan is fine.
2. **Create the tables.** Left menu **SQL Editor**, **New query**. Paste all of `supabase/booking.sql`
   and click **Run**. It should say "Success". If it complains about `pg_cron`, go to **Database**,
   **Extensions**, switch on `pg_cron`, and run the file again (it is safe to re-run).
3. **Close public sign-ups.** **Authentication**, **Sign In / Providers**, **Email**: turn **off**
   "Allow new users to sign up". Save. Then **Authentication**, **URL Configuration**: Site URL
   `https://healingahand.com/admin/`; Redirect URLs add `https://healingahand.com/admin/` and
   `https://*.healing-hands-2qu.pages.dev/admin/`. Save.
4. **Add the staff accounts.** **Authentication**, **Users**, **Add user**, **Send invitation** (or Create new
   user with Auto Confirm). Do this for Dr Adnan and for you. Sign-in is by emailed link, so no password.
5. **Make them staff.** Back in **SQL Editor**, run (with the real emails):
   ```sql
   insert into public.booking_admins (user_id)
   select id from auth.users where email in ('adnan@example.com', 'taher@example.com');
   ```
6. **Copy two values.** **Project Settings**, **Data API**: copy the **Project URL**
   (`https://xxxx.supabase.co`). **Project Settings**, **API Keys**: copy the **Publishable key**
   (`sb_publishable_...`). Both are safe to be public. Never copy the *secret* key anywhere.
7. **Give them to Cloudflare.** Cloudflare dashboard, **Workers & Pages**, `healing-hands`, **Settings**,
   **Variables and Secrets**, **Add**, for Production (and Preview if you like):
   - `NEXT_PUBLIC_SUPABASE_URL` = the Project URL
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` = the publishable key

   Type: plain text. Save, then **Deployments**, latest, **Retry deployment** (the values are read at build time).
8. **Keep it awake.** Supabase pauses free projects after 7 quiet days. The "Booking keep-alive"
   workflow pings the project daily (its public URL and key are in the workflow file).
9. **Test.** Send a request on the Contact page, open `/admin/`, sign in, check it is there, delete it.
10. If the project is ever replaced, update the Supabase URL in the CSP in `public/_headers`.

## Day to day

- Bookmark `/admin/` on the phone. Ask for a link, open it on the same phone. You then stay signed in on
  that device: it signs out after 2 hours without a tap, and asks for a new link after 7 days whatever
  happens. **Sign out** on a shared computer. Sign-in links come from `signin@healingahand.com`
  (see "Sign-in emails" below).
- Keep clinical notes in the patient record, never in requests.
- **Someone phoned or walked in?** Press **+ Add appointment** on the Requests page: name, phone,
  who it's for, visit, place, language and (optionally) the agreed time. It is saved through
  `staff_add_booking()` (staff only), shows an "Added by clinic" tag, sends no new-request email and
  never gets a WhatsApp reminder (that needs the person's own tick). With a time it is Booked and goes
  to the calendar. Same 90-day deletion. A patient file is separate: **Patients**, **New patient**
  (which can start from the appointment, or from nothing at all).
- To delete someone's data on request: find them by name or reference and press **Delete**.

## New-request emails

- A database trigger (`supabase/booking-alert.sql`) sends only the reference to the Cloudflare Worker
  `healing-hands-alerts` (code in `workers/booking-alert/index.js`), which emails staff from
  `bookings@healingahand.com` through Cloudflare Email Routing. A failed alert never stops a booking.
- The Worker only answers calls carrying the shared secret (Supabase Vault `booking_alert_secret` =
  Worker secret `ALERT_SECRET`).
- **Who gets them:** Worker secret `ALERT_TO` (comma-separated). Every address must also be a verified
  destination in Cloudflare, **Email**, **Email Routing**, **Destination addresses**, and be listed in the
  Worker's `ALERT` binding. The addresses are kept on Cloudflare, not in this public repo.
- **Switch off:** delete the Vault secret `booking_alert_url` in Supabase (alerts stop at once; bookings
  carry on).

## Sign-in emails

Supabase's built-in mailer allows only 2 emails an hour for the whole project, so sign-in links go out
through the clinic's own domain instead:

- Supabase **Authentication**, **Auth Hooks**, **Send Email** hook (HTTPS) calls the Cloudflare Worker
  `healing-hands-auth-mail` (code in `workers/auth-mail/index.js`). The Worker checks Supabase's
  signature and emails the link from `signin@healingahand.com` through Cloudflare Email Routing, like the
  new-request alerts. No other email service or account; SPF, DKIM and DMARC are unchanged.
- Email Routing sends only to **verified destination addresses**, so a link can only reach a staff inbox
  that is listed in the Worker's `AUTH` binding. To add a staff member: add them to `booking_admins`
  (SQL editor), verify their address in Cloudflare, **Email**, **Email Routing**, **Destination
  addresses**, and add it to the Worker's `AUTH` binding.
- Worker settings on Cloudflare: secret `HOOK_SECRET` (the `v1,whsec_...` value Supabase generates for
  the hook; to rotate, put old and new in it separated by a space, then remove the old), plain text
  `SUPABASE_URL` and `MAIL_FROM`. Without `HOOK_SECRET` it refuses every call.

**One-time setup** (done once by the owner):

1. Supabase, **Authentication**, **Auth Hooks**, **Add hook**, **Send Email hook**. Type **HTTPS**, URL
   `https://healing-hands-auth-mail.<account>.workers.dev`. Press **Generate secret**, copy it, **Create**.
2. Cloudflare, **Workers & Pages**, `healing-hands-auth-mail`, **Settings**, **Variables and Secrets**,
   **Add**, type **Secret**, name `HOOK_SECRET`, paste the value, **Deploy**.
3. Supabase, **Authentication**, **Rate Limits**: set **emails sent per hour** to 30 (the box unlocks
   once the hook is on). Save.
4. Ask for a link on `/admin/`. If none arrives, turn the hook off in Supabase (Auth Hooks, toggle)
   and the built-in mailer takes over again.

## Google Calendar

Booked times can appear in Dr Adnan's Google Calendar automatically (reference, initials, time and place
only). Setup and details: `docs/CALENDAR.md`.

## Security notes

- The only thing the public key can do is call `request_booking()` (checked, rate limited) and
  `booking_ping()` (returns true, reads nothing), plus `calendar_entry()`, which returns nothing without
  the calendar Worker's 64-character secret. Supabase's advisor flags `request_booking()` because
  it runs with the owner's rights: that is on purpose, since the public has no rights on the table itself.
- Staff checks (`is_booking_admin()`, `is_staff()`) run with the caller's own rights and each person can
  see only their own row of `booking_admins`. Staff are added only in the SQL editor.
- Keep **Allow new users to sign up** off in Supabase Auth: invited staff and emailed links still work.
- Leaked-password protection does not apply: nobody signs in with a password.

## Not done yet (ideas)

- WhatsApp alerts to the clinic (needs a WhatsApp Business API account).

## WhatsApp reminders

Optional reminders the day before a booked visit: see `docs/REMINDERS.md`.
