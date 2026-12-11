import type { Metadata } from "next";
import { Locations, PageHeader } from "@/components/Blocks";
import { WhatsAppForm } from "@/components/WhatsAppForm";
import { contact, telLink, waLink } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact and appointments",
  description: "Book an appointment with Dr Adnan Colombowala at Healing Hands Clinic, Mazgaon, or ACI Hospitals, Kemps Corner. Call or WhatsApp.",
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
              {contact.phones.map((p, i) => (
                <div key={p}>
                  <span><b>{i === 0 ? "Phone and WhatsApp" : "Phone"}</b></span>
                  <a href={telLink(p)}>{p}</a>
                </div>
              ))}
              <div>
                <span><b>WhatsApp</b></span>
                <a href={waLink("Hello, I would like to book an appointment at Healing Hands Clinic.")}>Chat now</a>
              </div>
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
