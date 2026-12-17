# WhatsApp reminders the day before a visit

Status (Dec 2026): code ready, switched off. It turns on once the clinic has a WhatsApp sender on Meta's
Cloud API and the steps below are done.

## What the patient sees

On the booking form, under the consent box, an optional and unticked box:

> Optional: send me a WhatsApp reminder the day before my appointment. It gives only the date, time and
> place, never my name or anything medical. Reply STOP to end reminders at any time.

The evening before a visit that staff have booked (status Booked, with a time), between 6 and 8:30 pm IST,
they get one message from the approved template:

> Reminder: you have an appointment with Healing Hands Clinic on {{1}} at {{2}}. Place: {{3}}.
> To change it, please call or WhatsApp +91 99209 80723. Reply STOP to stop these reminders.

Example values: `Friday 18 December`, `5:30 pm`, `Healing Hands Clinic, Mazgaon` (or
`Online (video call; we'll send the link)`, or `Home visit`). Never the person's name, the doctor's
specialty, the reason for the visit, or anything clinical: a phone's lock screen, or a parent's phone,
may show it.

## How it works

| Piece | File | Does |
| --- | --- | --- |
| Form tick | `src/components/BookingForm.tsx` | Sends `p_reminder` to `request_booking()`; shown only when `NEXT_PUBLIC_WHATSAPP_REMINDERS=on` |
| Database | `supabase/booking.sql`, `supabase/reminders.sql` | `reminder_ok`, `reminder_state`, `reminder_at`; claim, report and opt-out functions guarded by a Vault secret |
| Sender | `workers/reminders/index.js` (+ `wrangler.toml`) | Cloudflare Worker `healing-hands-reminders`, runs 18:00 and 20:30 IST, sends via the Cloud API, handles STOP |
| Staff page | `src/components/AdminRequests.tsx` | Shows the reminder state, a "Don't send" switch, and a "WhatsApp: Reminder" button to send one by hand |

Each request is reminded once per booked time, even if a send fails (no repeats). Changing the time
lets a new reminder go, unless the person said STOP. A failed send shows on the admin page so staff can
send it by hand. Reminder fields are deleted with the request after 90 days.

**Manual mode works today, with no setup:** in `/admin/`, Upcoming tab, press "WhatsApp: Reminder" on
tomorrow's visits. It opens the clinic's own WhatsApp with the same words.

## Choosing how to send (decision for Taher)

Prices are Meta's India rates from 1 Oct 2026, before 18% GST. Check Meta's pricing page before paying.

| Option | Cost | Setup | Fit |
| --- | --- | --- | --- |
| **A. Meta Cloud API directly, new number** (recommended) | Utility template about ₹0.115 + GST each, so about ₹40 a month at 300 reminders. No monthly fee | About an hour of forms, plus template approval (usually minutes to a day). Needs a SIM that is not on WhatsApp | The code here talks to it directly |
| B. A BSP such as AiSensy or Interakt | Plans about ₹1,500 to ₹2,800 a month, plus a markup on each message | Guided sign-up; some can share the existing number ("coexistence") | Easier forms, much dearer for this volume; needs a small code change for their API |
| C. Keep sending by hand | Free | None | Already live in the admin page |
| SMS fallback | About ₹0.12 to ₹0.18 each | TRAI DLT registration of the clinic, a sender ID and the template first | Not worth it now; WhatsApp is near universal for these patients |

The booking number +91 99209 80723 should stay on the normal WhatsApp app for staff. A number on the
Cloud API can't also be used in the app (except through coexistence, which needs the WhatsApp Business
app and is offered through BSPs). So option A uses a second, cheap SIM that only sends reminders; the
message tells people to call or WhatsApp the main number to change a visit.

New Meta business portfolios can message 250 different people a day without business verification,
which is far more than the clinic needs.

## Setup for option A (about an hour)

1. **SIM.** Get a prepaid SIM that has never been on WhatsApp (or delete WhatsApp from it). It only
   needs to receive one SMS or call for the code.
2. **Meta business portfolio.** business.facebook.com, create one named Healing Hands Clinic, with the
   clinic address and hello@healingahand.com.
3. **App.** developers.facebook.com, My apps, Create app, type Business, add the WhatsApp product, and link
   the portfolio. Under WhatsApp, API Setup, **Add phone number**: display name "Healing Hands Clinic",
   category Health, then verify the SIM's code. Note the **Phone number ID** (not the number).
4. **Payment.** WhatsApp Manager, Payment settings: add a card (prepaid credit in INR).
5. **Template.** WhatsApp Manager, Message templates, Create: category **Utility**, name
   `appointment_reminder`, language **English** (code `en`). Body exactly as in "What the patient sees",
   with sample values. Add a Quick reply button "Stop reminders". Submit. For Hindi later, add a Hindi
   version under the same name and set `WA_LANGS` to `en,hi`.
6. **Token.** Business settings, Users, System users: add one (Admin), Assign assets (the app, and the
   WhatsApp account with full control), Generate token with `whatsapp_business_messaging` and
   `whatsapp_business_management`, expiry **Never**. Copy it once.
7. **Secrets.** Make two random strings (for example `openssl rand -hex 32`): the reminder secret and the
   webhook verify token.
8. **Supabase.** Run `supabase/reminders.sql` (after `booking.sql`), then in the SQL editor:
   `select vault.create_secret('<reminder secret>', 'reminder_secret');`
9. **Worker.** From `workers/reminders/`: `npx wrangler deploy`, then `npx wrangler secret put` for
   `REMINDER_SECRET`, `WA_TOKEN`, `WA_APP_SECRET` (App settings, Basic, App secret) and `WA_VERIFY_TOKEN`.
   In the dashboard add plain-text variables `SUPABASE_KEY` (the publishable key) and `WA_PHONE_ID`.
10. **Webhook.** In the app, WhatsApp, Configuration: callback URL
    `https://healing-hands-reminders.<subdomain>.workers.dev/whatsapp`, verify token from step 7,
    then subscribe to the **messages** field.
11. **Test.** Book a test request for tomorrow on your own number with the reminder box ticked, then
    `curl -X POST -H "x-reminder-secret: <secret>" https://healing-hands-reminders.<subdomain>.workers.dev/run`.
    It answers with counts only, for example `{"claimed":1,"sent":1,"failed":0}`. Reply STOP and check
    the admin page shows "stopped".
12. **Switch on the form.** Cloudflare Pages, `healing-hands`, Settings, Variables: add
    `NEXT_PUBLIC_WHATSAPP_REMINDERS` = `on` for production, then redeploy. The tick box and the privacy
    notice paragraph appear together.

**Switch off:** delete the Vault secret `reminder_secret` (sending stops at once), and remove the Pages
variable (the tick box goes).

## Rules

- No names, notes, diagnoses or the doctor's specialty in the message, the Worker or its logs.
- The Worker answers with status codes or counts only and logs nothing.
- Any change to what is stored updates `booking.sql`, `reminders.sql`, the privacy page and the form's
  tick-box text together.
- TODO-DOCTOR: Dr Adnan to approve the reminder wording before the template is submitted to Meta.
