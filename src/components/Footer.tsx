import Link from "next/link";
import { contact, doctor, locations, otherPlaces, site, telLink } from "@/content/site";
import { services } from "@/content/services";
import { ContactButtons } from "./Blocks";

export function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div>
          <h3>Healing Hands</h3>
          <p>A mental health hub in Mazgaon, Mumbai.</p>
          <p>Founder and lead psychiatrist: {doctor.name}, {doctor.quals}</p>
          <ContactButtons call={false} />
        </div>
        <div>
          <h3>Services</h3>
          <ul>
            {services.map((s) => (
              <li key={s.slug}><Link href={`/services/${s.slug}/`}>{s.title}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h3>Visit</h3>
          {locations.map((l) => (
            <p key={l.id}>
              <b>{l.name}</b><br />
              {l.lines.join(", ")}<br />
              {l.hours}
            </p>
          ))}
          {otherPlaces.map((o) => (
            <p key={o.id}>
              <b>{o.name}</b><br />
              {o.when}
            </p>
          ))}
        </div>
        <div>
          <h3>Contact</h3>
          <ul>
            <li>Appointments, call or WhatsApp: <a href={telLink(contact.booking)}>{contact.booking}</a></li>
            <li>Other numbers: {contact.otherPhones.map((p, i) => (
              <span key={p}>{i > 0 && ", "}<a href={telLink(p)}>{p}</a></span>
            ))}</li>
            <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
            <li><Link href="/about/">About Healing Hands</Link></li>
            <li><Link href="/families/">For families and carers</Link></li>
            <li><Link href="/referrals-and-talks/">Work with us</Link></li>
            <li><Link href="/community/">Community programmes</Link></li>
            <li><Link href="/privacy/">Privacy notice</Link></li>
          </ul>
        </div>
        <div className="legal">
          <p>© {new Date().getFullYear()} {site.name}, Mazgaon, Mumbai. {site.closing}</p>
          <p>This website gives general information and is not a substitute for a consultation. Not an emergency service: in an emergency call 112.</p>
        </div>
      </div>
    </footer>
  );
}
