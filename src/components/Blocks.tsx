import { ldJson } from "@/lib/seo";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./Art";
import { type Service } from "@/content/services";
import { visitSteps } from "@/content/home";
import { contact, doctor, hospitalAttachments, instagramUrl, locations, mailLink, mapLink, placeMapLink, memberships, otherPlaces, photos, shownVisitFacts, site, telLink, waLink } from "@/content/site";
import type { Faq } from "@/content/faqs";
import { outreach, type OutreachEvent } from "@/content/outreach";

export function PageHeader({ title, lead, crumbs }: { title: string; lead?: string; crumbs?: { href: string; label: string }[] }) {
  return (
    <section className="phead">
      <div className="wrap">
        {crumbs && (
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            {crumbs.map((c, i) => (
              <span key={c.href}>
                {" / "}
                <Link href={c.href} aria-current={i === crumbs.length - 1 ? "page" : undefined}>{c.label}</Link>
              </span>
            ))}
            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: ldJson({
                  "@context": "https://schema.org",
                  "@type": "BreadcrumbList",
                  itemListElement: [{ href: "/", label: "Home" }, ...crumbs].map((c, i) => ({
                    "@type": "ListItem",
                    position: i + 1,
                    name: c.label,
                    item: `${site.url}${c.href}`,
                  })),
                }),
              }}
            />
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

/** Compact service tiles (icon and name only), for pages that just need the way in. */
export function ServiceTiles({ items }: { items: Service[] }) {
  return (
    <ul className="tiles">
      {items.map((s) => (
        <li key={s.slug}>
          <Link href={`/services/${s.slug}/`} className="tile">
            <span className="icon"><Icon name={s.icon} size={26} /></span>
            <span>{s.title}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Every way to reach the clinic, as quiet pill buttons. */
export function ContactButtons({ call = true }: { call?: boolean }) {
  return (
    <ul className="cbtns">
      {call && (
        <li><a href={telLink(contact.booking)}><Icon name="phone" size={18} /><span>Call</span></a></li>
      )}
      <li>
        <a href={waLink("Hello, I would like to book an appointment at Healing Hands Clinic.")}><Icon name="chat" size={18} /><span>WhatsApp</span></a>
      </li>
      <li><a href={mailLink("Appointment request")}><Icon name="mail" size={18} /><span>Email</span></a></li>
      <li>
        <a href={instagramUrl} target="_blank" rel="noopener noreferrer"><Icon name="instagram" size={18} /><span>Instagram</span></a>
      </li>
    </ul>
  );
}

export function VisitSteps() {
  return (
    <ol className="vsteps">
      {visitSteps.map((s, i) => (
        <li key={s.title}>
          <span className="vnum" aria-hidden="true">{i + 1}</span>
          <h3>{s.title}</h3>
          <p>{s.body}</p>
        </li>
      ))}
    </ol>
  );
}

export function Locations() {
  return (
    <div className="locs">
      {locations.map((l) => (
        <div key={l.id} className="card loc">
          <p className="tag">Our clinic</p>
          <h3>{l.name}</h3>
          <p className="hours">{l.hours}</p>
          <address>{l.lines.map((x) => <span key={x}>{x}<br /></span>)}</address>
          <p>{l.directions}</p>
          <div className="btns" style={{ marginTop: "auto" }}>
            <a className="btn btn-ghost" href={placeMapLink(l)}>Open in Google Maps</a>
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

/** Visit length, online and languages: only the facts Dr Adnan has confirmed. Renders nothing until then. */
export function VisitFacts() {
  if (shownVisitFacts.length === 0) return null;
  return (
    <dl className="facts">
      {shownVisitFacts.map((f) => (
        <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>
      ))}
    </dl>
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

export function CtaBand({ title = "Whenever you're ready, we're here.", body = "Send a WhatsApp message or call. You don't have to explain everything at once." }: { title?: string; body?: ReactNode }) {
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
        <Image src={photos.portrait.src} width={photos.portrait.width} height={photos.portrait.height} alt={photos.portrait.alt} priority={full} />
      </div>
      <div>
        <p className="kicker">The doctor you&apos;ll see</p>
        {/* On his own profile the page title already names him, so this heading says what he does. */}
        <h2>{full ? "A psychiatrist for every age" : doctor.name}</h2>
        <p className="quals">{doctor.qualsShort}</p>
        <p>
          Dr Adnan trained in psychiatry in Belagavi and Mumbai, then did a fellowship in child and adolescent psychiatry at Nair
          Hospital. Today he sees children, teenagers, adults and older adults at his own clinic in Mazgaon.
        </p>
        <p>
          He believes good psychiatry starts with listening: understanding your life and what you want to change, involving your
          family when you want that, and explaining every option in plain words.
        </p>
        {!full && (
          <div className="btns"><Link href="/about/dr-adnan/" className="btn btn-navy">About Dr Adnan</Link></div>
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
            <h3><Link href={`/community/${e.id}/`}>{e.title}</Link></h3>
            <p className="event-meta">{eventMeta(e)}</p>
            <p>{e.body}</p>
            {e.gallery && (
              <ul className="event-gallery">
                {e.gallery.map((g) => (
                  <li key={g.src}>
                    <figure>
                      <Image src={g.src} width={g.width} height={g.height} alt={g.alt} sizes="(min-width: 760px) 240px, 50vw" />
                      {g.caption && <figcaption>{g.caption}</figcaption>}
                    </figure>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * Events as photo cards, for the home page. Only events with a photo get a card; the last tile invites
 * schools and groups in, so the row never shows an empty placeholder (Dec 2026 audit).
 */
export function OutreachCards() {
  const withPhotos = outreach.filter((e) => e.photo);
  return (
    <ul className="ecards">
      {withPhotos.map((e) => (
        <li key={e.id}>
          <Link href={`/community/${e.id}/`} className="ecard">
            <span className="ecard-media">
              <EventMedia e={e} sizes="(min-width: 900px) 360px, 100vw" />
            </span>
            <span className="ecard-text">
              <span className="tag">{e.kind}</span>
              <strong>{e.title}</strong>
              <span className="event-meta">{e.when ?? e.where}</span>
            </span>
          </Link>
        </li>
      ))}
      <li>
        <Link href="/referrals-and-talks/#talks" className="ecard ecard-invite">
          <span className="ecard-text">
            <span className="tag">For schools, workplaces and societies</span>
            <strong>Bring a talk or workshop to your people</strong>
            <span>Exam stress, screens and teens, sleep and burnout, caring for older relatives. Tell us who it&apos;s for.</span>
            <span className="ecard-go">Invite us</span>
          </span>
        </Link>
      </li>
    </ul>
  );
}
