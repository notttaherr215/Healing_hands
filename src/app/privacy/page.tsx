import type { Metadata } from "next";
import { PageHeader } from "@/components/Blocks";
import { contact, site } from "@/content/site";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "How Healing Hands Clinic handles personal information on this website.",
};

// TODO-DOCTOR: draft only. Have this reviewed before launch, and update it in Phase 2
// when appointment requests start being stored (DPDP Act 2023 and Rules 2025).
export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy notice" lead="Draft, December 2026. Short version: this website does not collect or store your personal information." crumbs={[{ href: "/privacy/", label: "Privacy" }]} />
      <section className="band">
        <div className="wrap" style={{ maxWidth: 820 }}>
          <h2>What this website collects</h2>
          <p>Nothing that identifies you. The site has no accounts, no cookies and no advertising trackers.</p>
          <h2>Visitor counts</h2>
          <p>To see how many people visit and which pages help them, the site uses Cloudflare Web Analytics. It sets no cookies, does not track you across other websites and does not collect anything that identifies you: it counts page views and records things like the page, the referring website, the country and the type of browser. Cloudflare hosts the site and processes this data on our behalf.</p>
          <h2>The contact form</h2>
          <p>The form on the Contact page does not send anything to us. It only prepares a WhatsApp message or an email on your own device, from what you choose: your name, an optional phone number, who the appointment is for, first visit or follow-up, the place, days, time and language you prefer, and optionally a service. It never asks for medical details. You can read and change the message before you choose to send it. Once sent, it is handled by WhatsApp or your email provider, and by the clinic as a normal conversation.</p>
          <p>Please do not include medical details in the message; we will discuss those in person.</p>
          <h2>Calls, WhatsApp, email and Instagram</h2>
          <p>When you call, WhatsApp, email or message us on Instagram, we use your name and contact details only to respond to you and to arrange your appointment. Messages on WhatsApp and Instagram are also subject to Meta&apos;s own terms, so please keep medical details for the consultation.</p>
          <h2>Confidentiality of your care</h2>
          <p>Information you share during consultations is confidential, as required by the Mental Healthcare Act 2017, and is kept in your clinical record.</p>
          <h2>Your rights</h2>
          <p>Under the Digital Personal Data Protection Act 2023 you can ask what personal data we hold about you, ask us to correct or erase it, and withdraw consent. Contact us at <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
          <h2>Map links</h2>
          <p>Links to Google Maps open Google&apos;s own service, which has its own privacy policy.</p>
          <p className="note">{site.name}, Mazgaon, Mumbai.</p>
        </div>
      </section>
    </>
  );
}
