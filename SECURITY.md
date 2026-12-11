# Security

This repository holds the source of the Healing Hands Clinic website (healingahand.com).

- **No secrets in the code.** Keys and passwords (for example, Supabase in Phase 2) go in Cloudflare
  environment variables, never in this repository. CI scans every change for committed secrets.
- **No patient data** is stored by the site. Phase 1 collects nothing; the contact form only opens WhatsApp.
- **Reporting a problem:** if you find a security issue with the website, please email the clinic at
  5352adnan@gmail.com rather than opening a public issue.
