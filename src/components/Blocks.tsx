import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Art";
import { approachSteps, type Service } from "@/content/services";
import { doctor, hospitalAttachments, locations, mapLink, memberships, otherPlaces, photos, waLink } from "@/content/site";
import type { Faq } from "@/content/faqs";
import { outreach, type OutreachEvent } from "@/content/outreach";

export function PageHeader({ title, lead, crumbs }: { title: string; lead?: string; crumbs?: { href: string; label: string }[] }) {
  return (
    <section className="phead">
      <div className="wrap">
        {crumbs && (
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            {crumbs.map((c) => (
              <span key={c.href}> / <Link href={c.href}>{c.label}</Link></span>
            ))}
          </nav>
        )}
        <h1>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
    </section>
  );
}

export function ServiceCard({ s }: { s: Service }) {
  return (
    <Link href={`/services/${s.slug}/`} className="card">
      <span className="icon"><Icon name={s.icon} /></span>
      <div>
        <h3>{s.title}</h3>
        <p>{s.short}</p>
        <span className="more">Learn more</span>
      </div>
    </Link>
  );
}

export function Approach({ title = "Our approach to care" }: { title?: string }) {
  return (
    <section className="band navyband">
      <div className="wrap">
        <p className="kicker">How care works here</p>
        <h2>{title}</h2>
        <p className="lead">A comprehensive, patient-centred approach, with families involved whenever it helps.</p>
        <ol className="steps five">
          {approachSteps.map((s) => (
            <li key={s.title}><h3>{s.title}</h3><p>{s.body}</p></li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Locations() {
  return (
    <div className="locs">
      {locations.map((l) => (
        <div key={l.id} className="card loc">
          <p className="tag">Dr Adnan&apos;s clinic</p>
          <h3>{l.name}</h3>
          <p className="hours">{l.hours}</p>
          <address>{l.lines.map((x) => <span key={x}>{x}<br /></span>)}</address>
          <p>{l.directions}</p>
          <div className="btns" style={{ marginTop: "auto" }}>
            <a className="btn btn-ghost" href={mapLink(l.mapQuery)}>Open in Google Maps</a>
          </div>
        </div>
      ))}
      {otherPlaces.map((o) => (
        <div key={o.id} className="card loc">
          <p className="tag">Also consults here</p>
          <h3>{o.name}</h3>
          <p className="hours">{o.when}</p>
          <address>{o.lines.map((x) => <span key={x}>{x}<br /></span>)}</address>
          <div className="btns" style={{ marginTop: "auto" }}>
            <a className="btn btn-ghost" href={mapLink(o.mapQuery)}>Open in Google Maps</a>
          </div>
        </div>
      ))}
      <div className="card loc soon">
        <p className="tag">Coming soon</p>
        <h3>More places to see Dr Adnan</h3>
        <p>Other places and timings where Dr Adnan sees patients will be listed here soon. Until then, call or WhatsApp the clinic to ask.</p>
        <div className="btns" style={{ marginTop: "auto" }}>
          <Link className="btn btn-ghost" href="/contact/">Ask the clinic</Link>
        </div>
      </div>
    </div>
  );
}

export function Affiliations() {
  return (
    <div className="affil">
      <div>
        <h3>Hospital attachments</h3>
        <ul className="pills">{hospitalAttachments.map((h) => <li key={h}>{h}</li>)}</ul>
      </div>
      <div>
        <h3>Memberships</h3>
        <ul className="pills">{memberships.map((m) => <li key={m}>{m}</li>)}</ul>
      </div>
    </div>
  );
}

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="faq">
      {items.map((f) => (
        <details key={f.q}>
          <summary>{f.q}</summary>
          <p>{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function CtaBand({ title = "Take the first step towards better mental health.", body = "Connect with Healing Hands Clinic for a consultation and personalised care." }: { title?: string; body?: ReactNode }) {
  return (
    <section className="cta">
      <div className="wrap">
        <div className="cta-box">
          <div>
            <h2>{title}</h2>
            <p>{body}</p>
          </div>
          <div className="btns">
            <Link href="/contact/" className="btn btn-navy">Book an appointment</Link>
            <a href={waLink("Hello, I would like to book an appointment at Healing Hands Clinic.")} className="btn btn-ghost">WhatsApp us</a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DoctorIntro({ full = false }: { full?: boolean }) {
  return (
    <div className="doc">
      <div className="portrait">
        <Image src={photos.portrait.src} width={photos.portrait.width} height={photos.portrait.height} alt={photos.portrait.alt} />
      </div>
      <div>
        <p className="kicker">Meet your psychiatrist</p>
        <h2>{doctor.name}</h2>
        <p className="quals">{doctor.qualsShort}</p>
        <p>{doctor.role}</p>
        <p>
          Dr Adnan Colombowala is a psychiatrist with specialised training in Child and Adolescent Psychiatry and a strong interest in
          comprehensive mental healthcare across different stages of life. He believes in providing evidence-based, ethical and
          compassionate psychiatric care.
        </p>
        {!full && (
          <div className="btns"><Link href="/about/" className="btn btn-navy">About Dr Adnan</Link></div>
        )}
      </div>
    </div>
  );
}

function EventMedia({ e, sizes }: { e: OutreachEvent; sizes: string }) {
  if (e.photo) {
    return <Image src={e.photo.src} width={e.photo.width} height={e.photo.height} alt={e.photo.alt} sizes={sizes} />;
  }
  return (
    <div className="event-icon">
      <Icon name={e.icon ?? "talk"} size={44} />
      {e.iconNote && <small>{e.iconNote}</small>}
    </div>
  );
}

const eventMeta = (e: OutreachEvent) => [e.when, e.where].filter(Boolean).join(" · ");

/** Full list of recent outreach and events, used on the community page. */
export function OutreachList() {
  return (
    <ol className="events">
      {outreach.map((e) => (
        <li key={e.id} id={e.id} className="event">
          <figure className={e.photo ? "event-media" : "event-media is-icon"}><EventMedia e={e} sizes="(min-width: 760px) 300px, 100vw" /></figure>
          <div className="event-text">
            <span className="tag">{e.kind}</span>
            <h3>{e.title}</h3>
            <p className="event-meta">{eventMeta(e)}</p>
            <p>{e.body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Compact strip of the same events for the home page. */
export function OutreachStrip() {
  return (
    <div className="recent">
      <p className="recent-label">Recently</p>
      <ul className="recent-list">
        {outreach.map((e) => (
          <li key={e.id}>
            <Link href={`/community/#${e.id}`} className="recent-item">
              <span className="recent-thumb"><EventMedia e={{ ...e, iconNote: undefined }} sizes="96px" /></span>
              <span className="recent-text">
                <span className="recent-kind">{e.kind}</span>
                <strong>{e.title}</strong>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
