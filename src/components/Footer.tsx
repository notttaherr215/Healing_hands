import Link from "next/link";
import { contact, doctor, locations, site, telLink, waLink } from "@/content/site";
import { services } from "@/content/services";

export function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div>
          <h3>{site.name}</h3>
          <p style={{ margin: "0 0 6px" }}>{doctor.name}</p>
          <p style={{ margin: "0 0 6px" }}>{doctor.quals}</p>
          <p style={{ margin: 0 }}>
            Reg. No.: {doctor.registration || "to be added"}
          </p>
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
            <p key={l.id} style={{ marginBottom: 14 }}>
              <b style={{ color: "#fff" }}>{l.name}</b><br />
              {l.lines.join(", ")}<br />
              {l.hours}
            </p>
          ))}
        </div>
        <div>
          <h3>Contact</h3>
          <ul>
            {contact.phones.map((p) => <li key={p}><a href={telLink(p)}>{p}</a></li>)}
            <li><a href={waLink()}>WhatsApp {contact.whatsappDisplay}</a></li>
            <li><a href={`mailto:${contact.email}`}>{contact.email}</a></li>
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
