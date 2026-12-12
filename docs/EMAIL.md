# hello@healingahand.com (Cloudflare Email Routing)

**Status: live since 12 Dec 2026.** hello@healingahand.com forwards to the clinic's private inbox, and the
site shows only hello@. The live-check workflow reports the MX, SPF, DKIM and DMARC records every 6 hours.

A clinic address on the clinic's own domain looks far more trustworthy than a Gmail address. Cloudflare
Email Routing is free. It forwards mail sent to hello@healingahand.com into an existing inbox. Taher does
these clicks; this repo can't reach the Cloudflare dashboard. The steps below are kept for reference.

Official guide: https://developers.cloudflare.com/email-routing/get-started/enable-email-routing/

## Steps (about 10 minutes)

1. In the Cloudflare dashboard, open the **healingahand.com** zone, then **Email** > **Email Routing**, and
   choose **Get started** (or **Enable Email Routing**).
2. **Custom address:** type `hello`. **Action:** Send to an email. **Destination:** the inbox that should
   receive clinic mail.
3. Cloudflare emails that inbox a verification link. Open it and verify.
4. Cloudflare then offers to **add the DNS records** (three MX records and an SPF TXT record). The domain
   already has a strict "no mail" SPF record (`v=spf1 -all`, set on 12 Dec 2026). A domain can have only one
   SPF record, so let Cloudflare **replace** it. If it won't, delete the old `v=spf1 -all` TXT record under
   **DNS** > **Records** and try again. Keep the DMARC record (`_dmarc`) as it is.
5. Back in Email Routing, check that the status says **Routing enabled** and that `hello@` shows as active.
6. Send a test email to hello@healingahand.com from another account and check that it arrives.
7. Tell Claude (or edit it yourself): in `src/content/site.ts`, set `contact.email` to
   `hello@healingahand.com`. The contact page, footer, booking form and search data all update from that
   one line.

## Good to know

- Routing only **receives** mail. Replies still go out from the Gmail address unless Gmail's "Send mail as"
  is set up with an SMTP service. That's fine for now: people mostly write first and call or WhatsApp after.
- Keep the old Gmail address working. Anyone who already has it can still use it.
