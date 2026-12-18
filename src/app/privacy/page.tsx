import type { Metadata } from "next";
import { PageHeader } from "@/components/Blocks";
import { contact, site } from "@/content/site";
import { keepRequestsDays } from "@/content/booking";
import { bookingOnline, remindersOn } from "@/lib/booking";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: "How Healing Hands Clinic handles personal information on this website.",
};

// TODO-DOCTOR: draft only. Have this reviewed before launch, and update it in Phase 2
// when appointment requests start being stored (DPDP Act 2023 and Rules 2025). The stored-request
// wording below shows only when online booking is switched on (src/lib/booking.ts).
export default function PrivacyPage() {
  return (
    <>
      <PageHeader title="Privacy notice" lead={bookingOnline
        ? `Draft, December 2026. Short version: we keep only what you send us to book an appointment, for ${keepRequestsDays} days at most.`
        : "Draft, December 2026. Short version: this website does not collect or store your personal information."} crumbs={[{ href: "/privacy/", label: "Privacy" }]} />
      <section className="band">
        <div className="wrap" style={{ maxWidth: 820 }}>
          <h2>What this website collects</h2>
          <p>{bookingOnline ? "Only the appointment requests you choose to send. " : "Nothing that identifies you. "}The site has no accounts for the public, no cookies and no advertising trackers.</p>
          <h2>Visitor counts</h2>
          <p>To see how many people visit and which pages help them, the site uses Cloudflare Web Analytics. It sets no cookies, does not track you across other websites and does not collect anything that identifies you: it counts page views and records things like the page, the referring website, the country and the type of browser. Cloudflare hosts the site and processes this data on our behalf.</p>
          {bookingOnline && (
            <>
              <h2>Appointment requests</h2>
              <p>When you press &ldquo;Send request&rdquo; on the Contact page, and tick the box agreeing to it, we store: your name, your phone number, whether you prefer a call or WhatsApp, who the appointment is for, first visit or follow-up, how soon you would like to come, the place, days, time and language you prefer, and optionally a service. Once we agree a time with you, we add that appointment time. We never ask for symptoms or medical details.</p>
              <p>We use these details only to contact you and arrange the appointment. They are stored with Supabase on servers in Mumbai, India, which processes them on our behalf. Only clinic staff who sign in can see them. Staff get an email that a new request has arrived, with its reference only: never your name, number or choices. Once a time is agreed, Dr Adnan&apos;s Google Calendar shows the appointment with its time, place, reference and your initials only, so he can plan his day; Google stores it on our behalf, and the entry is removed when the request is. Each request is deleted automatically {keepRequestsDays} days after you send it, or sooner if you ask.</p>
              <p>If you book by phone, WhatsApp or in person instead, clinic staff may add the same appointment details to this system themselves, handled and deleted in the same way. No new-request email and no WhatsApp reminder is sent for those.</p>
              <p>You can withdraw your consent at any time by asking us to delete your request; give us your name and phone number, or your request reference.</p>
            </>
          )}
          {remindersOn && (
            <>
              <h2>WhatsApp reminders</h2>
              <p>Only if you tick the optional reminder box, we send one WhatsApp message to your number the evening before a visit we have booked with you. It says the date, time and place of the appointment, and nothing else: not your name, the reason for the visit or anything medical. We record whether the reminder was sent.</p>
              <p>To send it, your phone number and those appointment details pass to Meta&apos;s WhatsApp Business Platform, which delivers the message on our behalf under its own terms. Reply STOP to that message, or tell us, and you will get no more reminders. Reminder records are deleted with your request, {keepRequestsDays} days after you sent it.</p>
            </>
          )}
          <h2>{bookingOnline ? "WhatsApp and email from the form" : "The contact form"}</h2>
          <p>{bookingOnline ? "If you choose \"WhatsApp instead\" or \"Email instead\", nothing is stored on our side by the website." : "The form on the Contact page does not send anything to us."} It only prepares a WhatsApp message or an email on your own device, from what you choose: your name, an optional phone number, who the appointment is for, first visit or follow-up, the place, days, time and language you prefer, and optionally a service. It never asks for medical details. You can read and change the message before you choose to send it. Once sent, it is handled by WhatsApp or your email provider, and by the clinic as a normal conversation.</p>
          <p>Please do not include medical details in the message; we will discuss those in person.</p>
          <h2>Calls, WhatsApp, email and Instagram</h2>
          <p>When you call, WhatsApp, email or message us on Instagram, we use your name and contact details only to respond to you and to arrange your appointment. Messages on WhatsApp and Instagram are also subject to Meta&apos;s own terms, so please keep medical details for the consultation.</p>
          <h2>Confidentiality of your care</h2>
          <p>Information you share during consultations is confidential, as required by the Mental Healthcare Act 2017, and is kept in your clinical record. The clinic keeps these records, and the prescriptions written for you, electronically with Supabase on servers in Mumbai, India. Only Dr Adnan and staff he authorises can open them, every change is logged, and nothing about your care is ever shown on this website. Medical records are kept for as long as the law requires, so they are not deleted automatically; you can ask for a copy or for a correction at any time.</p>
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
