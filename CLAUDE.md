# Healing Hands Clinic website: working rules

Site for Dr Adnan Colombowala's psychiatry clinic in Mazgaon, Mumbai. Next.js 15 App Router,
TypeScript, Tailwind v4 + hand-written CSS in `src/app/globals.css`, static export (`output: "export"`).

- Content lives in typed files under `src/content/`; edit clinic facts only in `site.ts`.
- Source of truth for copy: `docs/source-content.md`.
- NMC (2023 regs, 6 Oct 2026 advertising guidelines): no testimonials, reviews or patient stories;
  no "best", "No. 1", "guaranteed", "cure"; no patient images; show name, qualifications and
  registration number on doctor pages and footer. Dr Adnan approves all copy.
- Mental Healthcare Act 2017: state confidentiality; rights-based, non-stigmatising language.
- DPDP Act 2023: collect the minimum; never ask for clinical details in forms. Phase 1 stores nothing.
- Crisis strip on every page (112, Tele MANAS 14416). Not an emergency service.
- Mark anything the doctor must confirm with `TODO-DOCTOR`.
- Run `npm run lint` and `npm run build` before calling work done.
- Phase 2 (later): Supabase (Mumbai) appointment requests + private admin; remove `output: "export"` then.
