import Link from "next/link";
import type { LangPage } from "@/content/languages";
import { contact, doctor, locations, mapLink, placeMapLink, otherPlaces, telLink, waLink } from "@/content/site";

// A one-page summary of the clinic in another language. Facts come from site.ts, so the address,
// numbers and hours stay in step with the English site.
export function LanguagePage({ l }: { l: LangPage }) {
  const clinic = locations[0];
  return (
    <div lang={l.code} dir={l.dir} className={`langpage lang-${l.code}`}>
      <section className="phead">
        <div className="wrap">
          <h1>{l.heading}</h1>
          <p className="lead">{l.lead}</p>
          <div className="btns">
            <a href={waLink(l.whatsappText)} className="btn btn-primary">{l.buttons.whatsapp}</a>
            <a href={telLink(contact.booking)} className="btn btn-ghost"><span>{l.buttons.call}</span> <bdi dir="ltr">{contact.booking}</bdi></a>
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap grid-2">
          <div>
            <h2>{l.helpHeading}</h2>
            <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
              {l.help.map((h) => <li key={h}>{h}</li>)}
            </ul>
            <div className="callout" style={{ marginTop: 28 }}><p>{l.confidential}</p></div>
          </div>
          <div>
            <h2>{l.whereHeading}</h2>
            <p>
              <b>Healing Hands Clinic, Mazgaon</b><br />
              <bdi dir="ltr">{clinic.lines.join(", ")}</bdi><br />
              {l.clinicHours}
            </p>
            <p><a href={placeMapLink(clinic)}>Google Maps</a></p>
            {otherPlaces.map((o) => (
              <p key={o.id}>{l.places[o.id]}<br /><a href={mapLink(o.mapQuery)}>Google Maps</a></p>
            ))}
            <h2 style={{ marginTop: 36 }}>{l.bookHeading}</h2>
            <p>{l.book}</p>
            <p><bdi dir="ltr">{contact.booking}</bdi> · <bdi dir="ltr">{contact.email}</bdi></p>
            <p className="note">{l.doctorLabel}: {l.doctorName}<br /><bdi dir="ltr">{doctor.quals}</bdi></p>
          </div>
        </div>
      </section>
      <section className="band mist">
        <div className="wrap">
          <h2>{l.emergencyHeading}</h2>
          <p className="lead">{l.emergency}</p>
          <p className="note" style={{ marginTop: 28 }}>{l.note} <Link href="/" lang="en" dir="ltr">{l.buttons.english}</Link></p>
        </div>
      </section>
    </div>
  );
}
