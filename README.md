# Healing Hands Clinic website

Public website for **Healing Hands Clinic**, Mazgaon, Mumbai: psychiatric and psychological care with
Dr Adnan Colombowala. Phase 1 of the plan: a static, mobile-first site with no database.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run lint
npm run build      # static export to ./out
```

## Deploy (Cloudflare Pages)

Build command `npm run build`, output directory `out`, Node 20+. Any static host works (Netlify, Vercel).

## Where things live

| What | Where |
| --- | --- |
| Clinic details, phones, hours, helplines, nav | `src/content/site.ts` (single source of truth) |
| Service copy (8 services), approach steps, community | `src/content/services.ts` |
| 12 condition guides | `src/content/conditions.ts` |
| FAQs | `src/content/faqs.ts` |
| Design system (navy #283777, lime #8DC63F) | `src/app/globals.css` |
| Logo, hero emblem, icons (SVG stand-ins) | `src/components/Art.tsx` |
| Original copy from the family | `docs/source-content.md` |

## Before launch (search the code for `TODO-DOCTOR`)

- MMC/NMC registration number (`doctor.registration` in `site.ts`): required by NMC on doctor pages and footer.
- Which phone is the booking line and which is WhatsApp. Site uses **+91 90679 80717** as primary
  (on both card and flyer); card also lists 99209 80723, flyer lists 73875 52533.
- Final domain (`site.url`), real logo file, Dr Adnan's photo.
- Where ECT/TMS are given, and whether "DCS" means tDCS.
- Fees, first-visit length, consultation languages, online consults.
- Full name for Cortex; role at Unity Foundation.
- Outreach: ANCIAPP panel topic, dates for the St Xavier's workshop and the doctors' meet and greet.
- Clinical review of every condition page, and a legal review of the privacy notice.
