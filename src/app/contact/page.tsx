import type { Metadata } from "next";
import { Locations, PageHeader } from "@/components/Blocks";
import { WhatsAppForm } from "@/components/WhatsAppForm";
import { contact, telLink, waLink } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact and appointments",
  description: "Book an appointment with Dr Adnan Colombowala at Healing Hands Clinic, Loonat Manzil, Mazgaon, Mumbai. Call or WhatsApp.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact and appointments" lead="Call, WhatsApp or email to book. You do not need a referral." crumbs={[{ href: "/contact/", label: "Contact" }]} />
      <section className="band">
        <div className="wrap grid-2">
          <div>
            <h2>Request an appointment</h2>
            <p>Fill in a few details and we will open WhatsApp with your message ready to send. The clinic will reply to confirm a time.</p>
            <WhatsAppForm />
          </div>
          <div>
            <h2>Call or message</h2>
            <div className="helplines">
              <div>
                <span><b>Appointments</b><br /><span className="note">Call or WhatsApp</span></span>
                <a href={telLink(contact.booking)}>{contact.booking}</a>
              </div>
              <div>
                <span><b>WhatsApp</b><br /><span className="note">Opens a chat with the booking line</span></span>
                <a href={waLink("Hello, I would like to book an appointment at Healing Hands Clinic.")}>Chat now</a>
              </div>
              {contact.otherPhones.map((p) => (
                <div key={p}>
                  <span><b>Other number</b></span>
                  <a href={telLink(p)}>{p}</a>
                </div>
              ))}
              <div>
                <span><b>Email</b></span>
                <a href={`mailto:${contact.email}`} style={{ fontSize: 16 }}>{contact.email}</a>
              </div>
            </div>
            <div className="callout" style={{ marginTop: 20 }}>
              <p>Healing Hands is not an emergency service. If you or someone else is in immediate danger, call <a href="tel:112">112</a>. For free 24×7 support, call Tele MANAS on <a href="tel:14416">14416</a>.</p>
            </div>
          </div>
        </div>
      </section>
      <section className="band mist">
        <div className="wrap">
          <h2>Locations and timings</h2>
          <Locations />
        </div>
      </section>
    </>
  );
}
