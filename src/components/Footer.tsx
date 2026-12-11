import Link from "next/link";
import { contact, doctor, locations, otherPlaces, site, telLink, waLink } from "@/content/site";
import { services } from "@/content/services";

export function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div>
          <h3>{site.name}</h3>
          <p>{doctor.name}</p>
          <p>{doctor.quals}</p>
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
            <li>Appointments: <a href={telLink(contact.booking)}>{contact.booking}</a></li>
            <li><a href={waLink()}>WhatsApp {contact.whatsappDisplay}</a></li>
            <li>Other numbers: {contact.otherPhones.map((p, i) => (
              <span key={p}>{i > 0 && ", "}<a href={telLink(p)}>{p}</a></span>
            ))}</li>
            <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
            <li><Link href="/families/">For families and carers</Link></li>
            <li><Link href="/referrals-and-talks/">For doctors, schools and workplaces</Link></li>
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
