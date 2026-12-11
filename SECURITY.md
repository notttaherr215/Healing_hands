# Security

This repository holds the source of the Healing Hands Clinic website (healingahand.com).

- **No secrets in the code.** Keys and passwords (for example, Supabase in Phase 2) go in Cloudflare
  environment variables, never in this repository. CI scans every change for committed secrets (gitleaks)
  and audits dependencies (`npm audit`).
- **No patient data** is stored by the site. Phase 1 collects nothing: the booking form only builds a
  WhatsApp message or an email on the visitor's own device, and asks for no clinical details.
- **No third parties.** No analytics, trackers, ads, embeds or external fonts. WhatsApp, Instagram and
  Google Maps are plain links that open in a new tab with `rel="noopener noreferrer"`.
- **Security headers** are set in `public/_headers` (Cloudflare Pages): a Content-Security-Policy that only
  allows this site's own files, HSTS, no framing, nosniff, a strict referrer policy and a
  Permissions-Policy that turns off camera, microphone, location and payment. If a third-party service is
  ever added, its domain must be added to the CSP. The pages.dev copies send `X-Robots-Tag: noindex`.
- **Reporting a problem:** if you find a security issue with the website, please email the clinic at
  5352adnan@gmail.com rather than opening a public issue.

## Settings that live outside the code (owner's clicks)

GitHub (repository settings):
- Make the repository private, or keep it public with secret scanning and push protection on.
- Turn on Dependabot alerts and security updates.
- Actions: set workflow permissions to "Read repository contents".
- Protect `main` (require the `build` and `secrets` checks) where the plan allows it.
- Two-factor authentication on the GitHub account.

Cloudflare (healingahand.com zone):
- SSL/TLS mode **Full (strict)**, **Always Use HTTPS** on, minimum TLS 1.2.
- **DNSSEC** on (one click under DNS > Settings; Cloudflare Registrar adds the DS record itself).
- Email spoofing protection while the domain sends no mail: SPF `v=spf1 -all`, DMARC
  `v=DMARC1; p=reject;` at `_dmarc`, and an empty DKIM record (`*._domainkey` TXT `v=DKIM1; p=`).
  Replace these if a mailbox is set up on the domain later.
- Two-factor authentication on the Cloudflare account.
