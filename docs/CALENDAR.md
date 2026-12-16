# Booked times in Dr Adnan's Google Calendar

When staff press **Book this time** on `/admin/`, the appointment appears in Dr Adnan's Google Calendar
within a few seconds. **Change time** moves it. Clearing the time, moving the request back to New or
Contacted, closing it before the visit, or deleting it removes the event. Closing it after the visit keeps
the event (the visit happened). The **Add to calendar** button still works as a manual fallback.

## What Google sees

Only this, per booking:

- title `Appointment HH-XXXXX (A.R.)`: the reference and the person's initials
- the time (45 minutes by default) and the place, for example "Online consultation"
- a fixed note pointing to `/admin/` for the details, marked private

Never the full name, phone, who the visit is for, language or anything else. Events follow the request:
when a request is deleted (by staff, or automatically after 90 days) its event is deleted too.

## How it works

1. A database trigger (`supabase/booking-calendar.sql`) sends only the reference to the Cloudflare Worker
   `healing-hands-calendar` (`workers/booking-calendar/index.js`) when the time or status changes.
2. The Worker asks the database for that booking's current calendar entry through
   `calendar_entry()`, which answers only with the shared secret and only with the fields above.
3. The Worker signs in to Google as a *service account* (a robot Google account that owns no data) and
   creates, updates or deletes one event, with an id made from the reference, so a booking is never doubled.

A failed sync never blocks a booking. The Worker logs nothing and returns status codes only.

## Set it up (about 20 minutes, once)

You need: the Google account whose calendar should show the bookings (Dr Adnan's), and the Cloudflare
and Supabase dashboards.

### A. Google Cloud: make the robot account

1. Go to https://console.cloud.google.com/ signed in as Taher or Dr Adnan. Top bar, project picker,
   **New project**, name `healing-hands-calendar`, **Create**, then select it.
2. Search bar: **Google Calendar API**, open it, **Enable**.
3. Menu, **IAM & Admin**, **Service accounts**, **Create service account**. Name `calendar-sync`.
   **Create and continue**, skip the roles, **Done**.
4. Open the new account, copy its email (`calendar-sync@healing-hands-calendar.iam.gserviceaccount.com`
   or similar). **Keys** tab, **Add key**, **Create new key**, **JSON**, **Create**. A file downloads.
   Treat it like a password: it goes into Cloudflare in step C and then delete it from Downloads.
   - If Google says key creation is disabled by an organisation policy, the project sits under a Google
     Workspace organisation; make the project with a personal Gmail with no organisation instead.

### B. Google Calendar: let the robot write to the calendar

1. On a computer, open https://calendar.google.com/ as Dr Adnan. Left, **My calendars**, hover his
   calendar (or make a new one called "Clinic bookings", which keeps them separate and easy to hide),
   **⋮**, **Settings and sharing**.
2. **Share with specific people or groups**, **Add people and groups**, paste the service account email,
   permission **Make changes to events**, **Send**.
3. Further down, **Integrate calendar**, copy the **Calendar ID** (his Gmail address for the main
   calendar, or a long `…@group.calendar.google.com` for a separate one).

### C. Cloudflare: create the Worker

1. Make a secret: on any computer run `openssl rand -hex 32` (or ask Claude for one). Call it SECRET.
2. Cloudflare dashboard, **Workers & Pages**, **Create**, **Create Worker**, name `healing-hands-calendar`,
   **Deploy**, then **Edit code**, paste all of `workers/booking-calendar/index.js`, **Deploy**.
3. **Settings**, **Variables and Secrets**, add:
   - `CALENDAR_SECRET` (Secret) = SECRET
   - `GOOGLE_SA_EMAIL` (Secret) = the service account email
   - `GOOGLE_SA_KEY` (Secret) = the `private_key` value from the JSON file, everything from
     `-----BEGIN PRIVATE KEY-----` to `-----END PRIVATE KEY-----\n` (pasting it with the `\n`s is fine)
   - `CALENDAR_ID` (Secret) = the Calendar ID from B3
   - `SUPABASE_URL` (Text) = `https://yedtfhcuxkanfbuckhke.supabase.co`
   - `SUPABASE_KEY` (Text) = the publishable key (the same one Cloudflare Pages uses)
   - `VISIT_MINUTES` (Text, optional) = length of the calendar block, default 45
4. Copy the Worker's address (`https://healing-hands-calendar.<subdomain>.workers.dev`).

### D. Supabase: switch the trigger on

1. **SQL Editor**, **New query**, paste all of `supabase/booking-calendar.sql`, **Run**.
2. New query, with the real values:
   ```sql
   select vault.create_secret('https://healing-hands-calendar.<subdomain>.workers.dev', 'booking_calendar_url');
   select vault.create_secret('<SECRET>', 'booking_calendar_secret');
   ```
3. Send the bookings that already have a time:
   ```sql
   select private.calendar_push(ref) from public.booking_requests where confirmed_for > now() - interval '1 day';
   ```
4. **Test:** on `/admin/`, book a test request for tomorrow. It should show in the calendar within a
   minute. Change the time, then clear it; the event should move, then go.
   If nothing shows, run `select status_code from net._http_response order by created desc limit 5;`:
   `204` worked, `401` the two secrets differ, `503` a Worker setting is missing, `502` Google refused
   (usually the calendar is not shared with the service account, or the Calendar ID is wrong).

## Switch it off

Delete the Vault secret `booking_calendar_url` in Supabase. Bookings carry on; the calendar stops
changing. To stop Google access as well, delete the service account's key in Google Cloud.

## Notes

- `calendar_entry()` is callable with the public key but returns nothing without the 64-character secret,
  so the Supabase advisor's warning about it is expected (like `request_booking()`).
- The service account can only see the one calendar shared with it, and only events.
