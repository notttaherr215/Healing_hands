# Going live: launch checklist

The site already runs at healingahand.com, but it asks search engines not to index it
(`site.launched = false` in `src/content/site.ts`). Work through this list, then flip that one flag.

Status as of 11 Dec 2026 comes from the live check (`.github/workflows/live-check.yml`, every 6 hours).

## 1. Before launch: content (Dr Adnan)

- [ ] Dr Adnan reads and approves every page. NMC treats the website as his advertising.
- [ ] Clinical check of the condition guides and service pages.
- [ ] Hub wording, team, roles and partners: `docs/RESOURCES-NEEDED.md` items 28 to 33.
- [ ] No open `TODO-DOCTOR` that changes a fact on the page (`grep -rn TODO-DOCTOR src`).

## 2. Before launch: domain and email (Taher, Cloudflare dashboard)

Already in place:
- [x] HTTPS, with plain http redirecting to https.
- [x] HSTS, HTTP/2, TLS 1.1 refused.
- [x] All security headers, checked every 6 hours.

To do:
- [ ] **www:** `www.healingahand.com` serves the site itself (status 200). Add a redirect rule
  (Rules > Redirect Rules > "Redirect from WWW to root") so there is one address.
- [ ] **Email spoofing:** no SPF or DMARC record yet, so anyone can send mail "from" the domain.
  Until the domain sends mail, add these DNS records:
  - `TXT @` → `v=spf1 -all`
  - `TXT _dmarc` → `v=DMARC1; p=reject; adkim=s; aspf=s;`
  - `TXT *._domainkey` → `v=DKIM1; p=`

  If Cloudflare Email Routing is set up later (for example hello@healingahand.com), it replaces the SPF
  record with its own. Keep the DMARC record.
- [ ] **DNSSEC:** DNS > Settings > Enable DNSSEC. Cloudflare Registrar adds the DS record by itself.
- [ ] **SSL/TLS:** set the mode to Full (strict), Always Use HTTPS on, minimum TLS version 1.2.
- [ ] Two-factor authentication on the Cloudflare and GitHub accounts.

## 3. Launch (one pull request)

- [ ] Set `launched: true` in `src/content/site.ts`. This removes `noindex` and lets `robots.txt`
  allow crawling. The pages.dev copies stay noindexed through `public/_headers`.
- [ ] Merge, then confirm on the live site that `robots.txt` allows crawling and pages no longer
  carry `noindex`.

## 4. After launch (Taher)

- [ ] **Google Search Console:** add the domain property (verify with a DNS TXT record in Cloudflare),
  then submit `https://healingahand.com/sitemap.xml`.
- [ ] **Google Business Profile:** create or claim "Healing Hands Clinic" at the Mazgaon address,
  with the same name, address, phone and hours as the site. People in Mumbai find clinics through Maps.
  Don't ask patients for reviews or post testimonials there (NMC).
- [ ] **Bing Webmaster Tools:** import from Search Console (two clicks).
- [ ] **Analytics (optional):** if wanted, use Cloudflare Web Analytics (no cookies, no personal data).
  Its script comes from `static.cloudflareinsights.com`, which must be added to `script-src` and
  `connect-src` in `public/_headers`, and the privacy notice updated, in the same pull request.
- [ ] **Uptime:** the live check already emails the repository owner if pages.dev goes down or loses its
  headers. Once launched, switch the healingahand.com check in `live-check.yml` from `soft` to `strict`.

## 5. Keep it patched

- [ ] **Next.js 16 before 31 Jan 2027.** Next.js 15 gets security releases only until then
  ([support policy](https://nextjs.org/support-policy)). PR 23 moves the site to Next.js 16; merge it
  after the other open PRs.
- [ ] Dependabot skips major versions on purpose. Check the support policy page when a new Next.js
  major comes out, and plan the move in its own pull request.
- [ ] Renew `public/.well-known/security.txt` before its `Expires` date (30 Nov 2027).
