# Going live: launch checklist

The site already runs at healingahand.com, but it asks search engines not to index it
(`site.launched = false` in `src/content/site.ts`). Work through this list, then flip that one flag.

Status comes from the live check (`.github/workflows/live-check.yml`, every 6 hours).

## Launch-readiness audit, 12 Dec 2026

**Verdict: technically ready, held by content sign-off.** The site, domain, email and security are done
and checked from CI. What stops `launched: true` is Dr Adnan's sign-off, one NMC question and a handful of
facts only he can give.

| Area | State |
| --- | --- |
| Pages | 38 build cleanly; lint, page checks and the Chromium smoke test (35 pages × 2 sizes, axe) pass |
| Domain | HTTPS only, HSTS, TLS 1.2+, DNSSEC, www → apex, all security headers (checked every 6 h) |
| Email | hello@healingahand.com forwards via Cloudflare Email Routing; MX, one SPF, DKIM cf2024-1, DMARC p=reject; test mail received |
| Privacy | No cookies; booking form stores nothing; Cloudflare Web Analytics only (cookie-free), named in the privacy notice |
| Search | Titles, descriptions, canonicals, sitemap and clinic schema in place; noindex until launch |
| NMC | No testimonials, superlatives, outcome claims or patient numbers; crisis strip on every page |
| Open `TODO-DOCTOR` | 34 in `src/` (`grep -rn TODO-DOCTOR src`); none is a wrong fact on the page today |

## 1. Before launch: content (Dr Adnan)

- [ ] **Dr Adnan reads and approves every page.** NMC treats the website as his advertising.
- [ ] **Registration number: decide, with eyes open.** NMC's 2026 ethical advertising guideline
  (Explanation III) says practitioners publishing electronic posts "should transparently disclose their
  name, qualifications, registration status and SMR/NMR Registration number". The family chose to leave the
  number off (Dec 2026). Showing it in the footer and on his profile is the safer reading of the guideline.
- [ ] Clinical check of the condition guides, service pages and the families page.
- [ ] Hub wording, team, roles and partners: `docs/RESOURCES-NEEDED.md` items 28 to 33.
- [ ] Visit length, online consultations, languages: item 34 (they appear on the site once filled in).
- [ ] Year he started practising (turns "3+" into "In practice since 20…"), dates and roles for the
  outreach events, including the Ashara Mubaraka camps.
- [ ] Consent from the psychiatrists in the ANCIAPP stage photos (item 32).
- [ ] Privacy notice read by someone who knows the DPDP Act 2023 and Rules 2025.

## 2. Domain and email (Taher, Cloudflare): done

- [x] HTTPS, HSTS, TLS 1.2+, HTTP/2, Always Use HTTPS, SSL Full (strict).
- [x] www redirects to the apex. DNSSEC on.
- [x] hello@healingahand.com via Email Routing (`docs/EMAIL.md`), with SPF, DKIM and DMARC.
- [x] Two-factor authentication on Cloudflare and GitHub.
- [ ] Optional: a CAA record (`0 issue "letsencrypt.org"` and Cloudflare's CAs) to limit who can issue
  certificates.

## 3. Launch (one pull request)

- [x] Set `launched: true` in `src/content/site.ts` (12 Dec 2026, on Taher's go; Dr Adnan reviews after
  launch). This removes `noindex` and lets `robots.txt` allow crawling. The pages.dev copies stay
  noindexed through `public/_headers`.
- [x] In `live-check.yml`, the healingahand.com check is `strict`, and it now also checks the domain is
  indexable and robots.txt lists the sitemap.
- [ ] Merge, then confirm on the live site that `robots.txt` allows crawling and pages no longer carry
  `noindex`.

## 4. After launch (Taher): `docs/GOOGLE-BUSINESS.md`

- [ ] Google Business Profile for the Mazgaon clinic (paste-ready text in the guide). Never ask for
  reviews; reply without confirming anyone is a patient.
- [ ] Google Search Console (DNS TXT verification), submit the sitemap; Bing via import.
- [ ] Cloudflare Web Analytics: Pages project > Metrics > Enable (the CSP already allows it).

## 5. Keep it patched

- [x] On Next.js 16.5 since 12 Dec 2026 (PR 23), ahead of Next.js 15's end of support on 31 Jan 2027.
- [ ] Dependabot skips major versions on purpose. Check the support policy page when a new Next.js
  major comes out, and plan the move in its own pull request.
- [ ] Renew `public/.well-known/security.txt` before its `Expires` date (30 Nov 2027).
