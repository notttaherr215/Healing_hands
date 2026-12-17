import { ldJson } from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { CrisisStrip, Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { MobileBookBar } from "@/components/MobileBookBar";
import { contact, doctor, instagramUrl, listingUrls, locations, site } from "@/content/site";
import { conditions } from "@/content/conditions";
import { services } from "@/content/services";

// Fonts are self-hosted from src/app/fonts (latin subset, variable weight; SIL OFL 1.1), so the
// build never has to reach Google Fonts. Fetching them at build time failed intermittently in CI.
const display = localFont({ src: "./fonts/outfit-latin-var.woff2", weight: "500 700", variable: "--font-display", display: "swap" });
const body = localFont({ src: "./fonts/source-sans-3-latin-var.woff2", weight: "400 700", variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: site.title, template: `%s | ${site.shortName}` },
  description: site.description,
  // No title or description here: Next.js then uses each page's own, so a shared link to a page previews that page.
  openGraph: { siteName: site.shortName, type: "website", locale: "en_IN" },
  alternates: { canonical: "./" },
  robots: site.launched ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#283777", width: "device-width", initialScale: 1 };

const clinicLd = (i: number, id: string) => {
  const l = locations[i];
  return {
    "@type": "MedicalClinic",
    "@id": `${site.url}/#${id}`,
    name: l.name,
    url: site.url,
    telephone: contact.booking,
    email: contact.email,
    medicalSpecialty: "Psychiatric",
    address: {
      "@type": "PostalAddress",
      streetAddress: l.lines.slice(0, -1).join(", "),
      addressLocality: "Mumbai",
      postalCode: l.lines[l.lines.length - 1].match(/\d{6}/)?.[0],
      addressRegion: "Maharashtra",
      addressCountry: "IN",
    },
    openingHoursSpecification: { "@type": "OpeningHoursSpecification", dayOfWeek: l.hoursSchema.days, opens: l.hoursSchema.opens, closes: l.hoursSchema.closes },
    ...(l.mapUrl ? { hasMap: l.mapUrl } : {}),
    sameAs: [instagramUrl, ...listingUrls],
    availableService: services.map((s) => ({ "@type": "MedicalTherapy", name: s.title, url: `${site.url}/services/${s.slug}/` })),
  };
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    clinicLd(0, "mazgaon"),
    {
      "@type": "Physician",
      name: doctor.name,
      description: `${doctor.quals}. ${doctor.role}.`,
      medicalSpecialty: "Psychiatric",
      image: `${site.url}/images/dr-adnan-portrait.webp`,
      url: `${site.url}/about/dr-adnan/`,
      telephone: contact.booking,
      worksFor: { "@id": `${site.url}/#mazgaon` },
      knowsAbout: conditions.map((c) => c.name),
      alumniOf: ["BIMS Belagavi", "Nair Hospital, Mumbai"],
    },
  ],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={`${display.variable} ${body.variable}`}>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only">Skip to content</a>
        <CrisisStrip />
        <Header />
        <main id="main">{children}</main>
        <Footer />
        <MobileBookBar />
        <Reveal />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(jsonLd) }} />
      </body>
    </html>
  );
}
