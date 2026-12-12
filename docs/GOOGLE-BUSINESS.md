# Google Business Profile, Search Console and analytics: Taher's clicks

Most people in Mumbai find a clinic through Google Maps. These steps put Healing Hands there, and connect
the site to Google Search and to Cloudflare's privacy-friendly visitor counts. None of this can be done from
the repo: each step needs a signed-in owner. Keep name, address, phone and hours **exactly** the same
everywhere (the site, Google, Practo, Justdial), because Google trusts listings that match.

## 1. Google Business Profile: Healing Hands Clinic, Mazgaon (about 20 minutes, plus verification)

1. Go to https://business.google.com and sign in with the clinic's Google account (the one that should own
   the listing long term, ideally the clinic Gmail, not a personal one).
2. **Search first.** Type "Healing Hands Clinic Mazgaon". If a listing exists, choose **Claim this
   business** rather than creating a duplicate.
3. Otherwise choose **Add your business** and fill in, exactly:
   - **Business name:** `Healing Hands Clinic` (no extra keywords: Google suspends names stuffed with
     "best psychiatrist" etc., and NMC forbids "best" anyway)
   - **Primary category:** `Psychiatrist`
   - **Additional categories:** `Mental health clinic`, `Child psychiatrist`, `Counselor` (only those that
     are true today; add `Psychologist` once one works there)
   - **Location:** yes, customers visit. Address:
     `Shop No. 5, 88/89 Loonat Manzil, Matharpakdi Road, near RNZ Service Centre, Mazgaon, Mumbai 400010`
     Drag the pin onto the clinic door.
   - **Service area:** leave empty (patients come to the clinic).
   - **Phone:** `+91 99209 80723`
   - **Website:** `https://healingahand.com`
4. **Verify.** Google offers a video recording, a phone or SMS code, or a postcard. A video showing the
   signboard, the street and the inside of the clinic is usually fastest. Verification can take a few days.
5. **Hours:** Monday to Saturday, 5:00 pm to 9:00 pm. Sunday closed. Add **special hours** for holidays.
6. **Description** (paste, 750 characters max):

   > Healing Hands is a mental health hub in Mazgaon, Mumbai, founded and led by psychiatrist Dr Adnan
   > Colombowala (MBBS, MD Psychiatry, DNB Psychiatry, PDF Child & Adolescent Psychiatry). We offer
   > psychiatric care for children, teenagers, adults and older adults: ADHD, autism and learning
   > assessments, anxiety, depression, OCD, sleep problems, addiction and memory concerns, with therapy
   > and family guidance. Consultations are private and confidential under the Mental Healthcare Act 2017.
   > Evenings, Monday to Saturday. No referral needed. Book by call or WhatsApp on +91 99209 80723.
   > Not an emergency service: in an emergency call 112, or Tele MANAS on 14416.

7. **Services** (the Services tab), one per line: Child & Adolescent Psychiatry; Neurodevelopmental Care &
   Early Intervention; General Adult Psychiatry; Addiction Psychiatry; Geriatric Psychiatry; Women's Mental
   Health; Psychological Interventions & Counselling. Leave prices empty: fees depend on the service.
8. **Booking link:** `https://healingahand.com/contact/`
9. **Photos:** logo, the clinic door and signboard, the waiting area and consultation room. **No patients,
   and no people in the background.** Dr Adnan's portrait is fine.
10. **Attributes:** wheelchair access (only if true), "Appointments recommended", "Online appointments" only
    if offered.

### Dongri (Unity Diagnostics Centre, Thursdays)

Don't create a "Healing Hands" listing there: Google requires the business to be staffed at that address
during all its listed hours, and that centre is Unity's, not Healing Hands'. Instead ask Unity Diagnostics to
list Dr Adnan's Thursday clinic on their own profile, or add an "individual practitioner" listing for
Dr Adnan at that address later if he wants one. Mention Dongri on the Mazgaon listing in a Google post.

### Reviews: the NMC rules

- **Never ask patients for reviews**, offer anything for one, or post reviews on the website. NMC bars
  testimonials and solicited reviews.
- **Reviews that arrive anyway:** reply briefly and never confirm the person is a patient, never mention
  their condition or treatment (confidentiality, Mental Healthcare Act 2017). A safe reply:
  "Thank you for taking the time to write. We can't discuss anyone's care here; if there's something we
  can help with, please call the clinic on +91 99209 80723."
- **Q&A:** answer factual questions (timings, parking, languages) only.

## 2. Google Search Console (after launch, 10 minutes)

The site is noindexed until launch, so do this after `launched: true` is merged.

1. Go to https://search.google.com/search-console and choose **Add property** > **Domain** >
   `healingahand.com`.
2. Copy the TXT record Google shows. In Cloudflare: **healingahand.com** > **DNS** > **Records** >
   **Add record**: Type `TXT`, Name `@`, Content: the `google-site-verification=…` value. Save, then
   **Verify** in Search Console. (Adding a TXT record doesn't affect the SPF record.)
3. **Sitemaps** > submit `https://healingahand.com/sitemap.xml`.
4. Optional: Bing Webmaster Tools > **Import from Google Search Console**.

## 3. Cloudflare Web Analytics (2 minutes, any time)

The site's security headers already allow it (PR 26), and the privacy notice mentions it.

1. Cloudflare dashboard > **Workers & Pages** > **healing-hands** > **Metrics**.
2. Under **Web Analytics**, select **Enable**.
3. Cloudflare adds its small, cookie-free script on the next deployment, so trigger one (any merge to
   main, or **Deployments** > **Retry deployment** on the latest).
4. Visits appear under **Analytics & Logs** > **Web Analytics** within a few minutes.

Don't add Google Analytics or a Meta pixel: they set cookies and track people across sites, which would
need a consent banner under the DPDP Act and sits badly with a mental health site.
