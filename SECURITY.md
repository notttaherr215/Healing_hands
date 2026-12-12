# Security

This repository holds the source of the Healing Hands Clinic website (healingahand.com).

- **No secrets in the code.** Keys and passwords (for example, Supabase in Phase 2) go in Cloudflare
  environment variables, never in this repository. CI scans every change for committed secrets (gitleaks)
  and audits dependencies (`npm audit`). CodeQL scans the code and workflows for security bugs on every
  change and weekly. Workflow actions are pinned to exact commits.
- **No patient data** is stored by the site. Phase 1 collects nothing: the booking form only builds a
  WhatsApp message or an email on the visitor's own device, and asks for no clinical details.
- **No third parties.** No analytics, trackers, ads, embeds or external fonts. WhatsApp, Instagram and
  Google Maps are plain links that open in a new tab with `rel="noopener noreferrer"`.
- **Security headers** are set in `public/_headers` (Cloudflare Pages): a Content-Security-Policy that only
  allows this site's own files, HSTS, no framing, nosniff, a strict referrer policy and a
  Permissions-Policy that turns off camera, microphone, location and payment. If a third-party service is
  ever added, its domain must be added to the CSP. The pages.dev copies send `X-Robots-Tag: noindex`.
- **Reporting a problem:** if you find a security issue with the website, please email the clinic at
  hello@healingahand.com rather than opening a public issue.

## Settings that live outside the code (owner's clicks)

GitHub (repository settings). As of 11 Dec 2026 the repository is public, with secret scanning and push
protection on, Dependabot alerts off and `main` unprotected.
- Public or private: public is fine for this site (no secrets, no patient data) and keeps branch
  protection and CodeQL free. On GitHub Free, a private repository loses both.
- Settings > Advanced Security: turn on **Dependabot alerts** and **Dependabot security updates**.
- Settings > Branches: protect `main`, require a pull request and the `build`, `secrets` and `analyze`
  checks, and block force pushes.
- Settings > Actions > General: workflow permissions **Read repository contents**; untick "Allow GitHub
  Actions to create and approve pull requests".
- Settings > General: tick "Automatically delete head branches".
- Two-factor authentication on the GitHub account.

Cloudflare (healingahand.com zone):
- SSL/TLS mode **Full (strict)**, **Always Use HTTPS** on, minimum TLS 1.2.
- **DNSSEC** on (one click under DNS > Settings; Cloudflare Registrar adds the DS record itself).
- Email spoofing protection while the domain sends no mail: SPF `v=spf1 -all`, DMARC
  `v=DMARC1; p=reject;` at `_dmarc`, and an empty DKIM record (`*._domainkey` TXT `v=DKIM1; p=`).
  Replace these if a mailbox is set up on the domain later.
- Two-factor authentication on the Cloudflare account.
