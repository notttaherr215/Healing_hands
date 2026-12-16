import type { Metadata } from "next";
import { ContactButtons, Locations, PageHeader, VisitFacts } from "@/components/Blocks";
import { BookingForm } from "@/components/BookingForm";
import { contact, instagramUrl, telLink } from "@/content/site";
import { bookingOnline } from "@/lib/booking";

export const metadata: Metadata = {
  title: "Book an appointment: psychiatry in Mazgaon, Mumbai",
  description: "Book an appointment at Healing Hands, Mazgaon, Mumbai, in a minute. WhatsApp, call or email. No referral needed.",
};

export default function ContactPage() {
  return (
    <>
      <PageHeader title="Contact and appointments" lead="Book in a minute. No referral needed." crumbs={[{ href: "/contact/", label: "Contact" }]} />
      <section className="band">
        <div className="wrap contact-grid">
          <div>
            {/* Phones: the quick buttons come first, so nobody has to scroll past the form to call. */}
            <div className="contact-quick">
              <p className="note">Prefer to call or message? One tap:</p>
              <div className="cbtns-grid"><ContactButtons /></div>
            <VisitFacts />
            </div>
            <h2>Request an appointment</h2>
            <p>
              {bookingOnline
                ? "Pick what suits you and send your request. We'll call or WhatsApp you to confirm a time. In person, online or at home."
                : "Pick what suits you, then send it on WhatsApp or by email. We'll reply to confirm a time."}
            </p>
            <BookingForm />
          </div>
          <div className="contact-side">
            <h2>Call or message</h2>
            <div className="cbtns-grid"><ContactButtons /></div>
            <VisitFacts />
            <div className="helplines" style={{ marginTop: 28 }}>
              <div>
                <span><b>Appointments</b><br /><span className="note">Call or WhatsApp</span></span>
                <a href={telLink(contact.booking)}>{contact.booking}</a>
              </div>
              {contact.showOtherPhones && (
                <div>
                  <span><b>Other numbers</b></span>
                  <span className="nums">
                    {contact.otherPhones.map((p) => (
                      <a key={p} href={telLink(p)}>{p}</a>
                    ))}
                  </span>
                </div>
              )}
              <div>
                <span><b>Email</b></span>
                <a href={`mailto:${contact.email}`} style={{ fontSize: 16 }}>{contact.email}</a>
              </div>
              <div>
                <span><b>Instagram</b></span>
                <a href={instagramUrl} target="_blank" rel="noopener noreferrer">@{contact.instagram}</a>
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
