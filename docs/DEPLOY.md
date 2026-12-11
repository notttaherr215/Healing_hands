# Deploying to Cloudflare Pages

Live domain: **healingahand.com** (registered with Cloudflare Registrar, 11 Dec 2026).

The site is a static export (`npm run build` writes plain HTML to `out/`), so Cloudflare Pages
hosts it for free and rebuilds on every push to `main`.

## 1. Connect the repo (once, about 5 minutes)

1. Cloudflare dashboard, **Workers & Pages**, **Create**, **Pages**, **Connect to Git**.
2. Authorise GitHub and pick `notttaherr215/Healing_hands`.
3. Build settings:
   - Production branch: `main`
   - Framework preset: `Next.js (Static HTML Export)` (or None)
   - Build command: `npm run build`
   - Build output directory: `out`
   - Node version comes from `.node-version` (22).
4. **Save and Deploy**. The site appears at `https://<project>.pages.dev`.
   Every other branch and pull request gets its own preview URL.

## 2. Attach the domain

**If the domain was bought in Cloudflare:** in the Pages project, **Custom domains**, **Set up a custom
domain**, enter the domain, confirm. Add `www.` too. DNS and HTTPS are set automatically.

**If the domain was bought elsewhere (for example a .in at GoDaddy):**
1. Cloudflare dashboard, **Add a domain**, enter it, choose the Free plan.
2. Cloudflare shows two nameservers. In GoDaddy, **My Products**, the domain, **DNS**, **Nameservers**,
   **Change**, **I'll use my own nameservers**, paste both, save.
3. Wait for Cloudflare to mark the domain Active (minutes to a few hours).
4. Then add it under the Pages project's **Custom domains** as above.

## 3. After the domain is live

The site starts in **soft launch**: `site.launched` is `false` in `src/content/site.ts`, so robots.txt
disallows crawling and every page carries `noindex`. People with the link can visit, but Google
will not list it. Flip it to `true` once the MMC registration number is on the site and Dr Adnan has
approved the copy (NMC treats the site as his advertising).

- `site.url` in `src/content/site.ts` is already `https://healingahand.com` (used for the sitemap,
  canonical links and social previews).
- Add a redirect so `www.` goes to the bare domain (Cloudflare, **Rules**, **Redirect Rules**,
  template "Redirect from WWW to root").
- Submit `https://<domain>/sitemap.xml` in Google Search Console, and create or update the clinic's
  Google Business Profile with the same name, address and phone as the site.

Security headers and long-term caching for static files are in `public/_headers`.
