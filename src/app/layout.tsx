import type { Metadata, Viewport } from "next";
import { Outfit, Source_Sans_3 } from "next/font/google";
import "./globals.css";
import { CrisisStrip, Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { contact, doctor, locations, site } from "@/content/site";

const display = Outfit({ subsets: ["latin"], weight: ["500", "600", "700"], variable: "--font-display" });
const body = Source_Sans_3({ subsets: ["latin"], weight: ["400", "600", "700"], variable: "--font-body" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} | Psychiatrist in Mazgaon, Mumbai | ${doctor.name}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { title: site.name, description: site.description, type: "website", locale: "en_IN" },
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
    telephone: contact.phones[0],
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
      url: `${site.url}/about/`,
      telephone: contact.phones[0],
      worksFor: { "@id": `${site.url}/#mazgaon` },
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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </body>
    </html>
  );
}
