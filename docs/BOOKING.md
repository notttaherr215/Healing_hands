# Online booking: how it works and how to switch it on

## What it does

- **Patients:** on the Contact page, "Send request" stores the request and shows a reference such as
  `HH-4K7PZ`. Visit lengths vary, so it is a *request* (place, preferred days, time of day), not a fixed
  slot. The clinic confirms by call or WhatsApp. "WhatsApp instead" and "Email instead" still work.
  Places include every clinic and hospital in `src/content/site.ts`, plus online consultation and
  home visit (`src/content/booking.ts`).
- **Clinic staff:** `https://healingahand.com/admin/` (not linked anywhere, not indexed). Enter your staff
  email, open the one-time link Supabase emails you (no passwords), and see
  requests, call or WhatsApp the person in one tap, mark them New, Contacted, Booked or Closed, and
  delete them.
- **Data:** Supabase, Mumbai region. Name, phone and booking preferences only, never symptoms. The public
  can only add a request; only staff in `booking_admins` can read one. Requests are deleted after 90 days.
  Spam limits: 3 requests per phone number per day, 40 in total per hour. Rules: `supabase/booking.sql`.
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

- Bookmark `/admin/` on the phone. Ask for a link, open it on the same phone. Sign-in lasts an hour, for that
  browser tab only. Supabase's built-in mailer allows only a few links an hour, which is plenty for two people.
- Keep clinical notes in the patient record, never in requests.
- To delete someone's data on request: find them by name or reference and press **Delete**.

## Not done yet (ideas)

- Email or WhatsApp alerts to the clinic when a new request arrives (needs an email service such as
  Resend, and a Supabase Edge Function).
- Picking a confirmed date and time in the admin page and sending a confirmation.
