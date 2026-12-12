import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/Blocks";
import { helplines } from "@/content/site";
import { conditionBySlug, conditions } from "@/content/conditions";
import { downloads } from "@/content/downloads";

const shortReads = ["exam-stress-and-performance-anxiety", "adhd", "sleep-problems"]
  .map((s) => conditionBySlug(s))
  .filter((c): c is NonNullable<typeof c> => Boolean(c));

export const metadata: Metadata = {
  title: "Resources and helplines",
  description: "Free mental health helplines in India, including Tele MANAS 14416, and plain-language guides from Healing Hands.",
};

export default function ResourcesPage() {
  return (
    <>
      <PageHeader title="Resources and helplines" lead="Free help is available, day and night. Save these numbers." crumbs={[{ href: "/resources/", label: "Resources" }]} />
      <section className="band" id="helplines">
        <div className="wrap grid-2">
          <div>
            <h2>Helplines</h2>
            <p>If you or someone you know is in immediate danger, call <a href="tel:112">112</a> or go to the nearest hospital emergency department.</p>
            <p className="note">Healing Hands Clinic is not an emergency service. Numbers last checked December 2026.</p>
          </div>
          <div className="helplines">
            {helplines.map((h) => (
              <div key={h.name}>
                <span><b>{h.name}</b><br /><span className="note">{h.note}</span></span>
                <a href={`tel:${h.tel}`}>{h.number}</a>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="band" id="read">
        <div className="wrap">
          <p className="kicker">Short reads</p>
          <h2>Five minutes that might help</h2>
          <p className="lead" style={{ marginTop: 16 }}>Plain-language guides to what people ask us about most. General information, not a diagnosis.</p>
          {/* Picks from the condition guides. Phase 3: dated articles, each reviewed by Dr Adnan. */}
          <div className="grid" style={{ marginTop: 28 }}>
            {shortReads.map((c) => (
              <Link key={c.slug} href={`/conditions/${c.slug}/`} className="card">
                <h3>{c.name}</h3>
                <p>{c.summary}</p>
                <span className="more">Read the guide</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="band mist">
        <div className="wrap">
          <h2>Guides for the people around you</h2>
          <div className="grid grid-even" style={{ marginTop: 28 }}>
            <Link href="/families/" className="card">
              <h3>For families and carers</h3>
              <p>Worried about someone you love? How to bring it up, what to do if they say no, and looking after yourself.</p>
              <span className="more">Read the guide</span>
            </Link>
            <Link href="/referrals-and-talks/" className="card">
              <h3>Work with us</h3>
              <p>Refer a patient, join the network as a clinician, or invite us to your school or workplace.</p>
              <span className="more">Find out more</span>
            </Link>
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <h2>All condition guides</h2>
          <ul className="pills" style={{ marginTop: 16 }}>
            {conditions.map((c) => (
              <li key={c.slug}><Link href={`/conditions/${c.slug}/`}>{c.name}</Link></li>
            ))}
          </ul>
        </div>
      </section>
      {downloads.length > 0 && (
        <section className="band mist" id="downloads">
          <div className="wrap">
            <h2>Handouts to keep</h2>
            <div className="grid grid-even" style={{ marginTop: 28 }}>
              {downloads.map((d) => (
                <a key={d.file} href={d.file} className="card" download>
                  <h3>{d.title}</h3>
                  <p>{d.description}</p>
                  <span className="note">{d.kind}, {d.size}. Reviewed {d.reviewed}.</span>
                  <span className="more">Download</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
