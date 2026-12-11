import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/Blocks";
import { helplines } from "@/content/site";
import { conditions } from "@/content/conditions";

export const metadata: Metadata = {
  title: "Resources and helplines",
  description: "Free mental health helplines in India, including Tele MANAS 14416, and plain-language guides from Healing Hands Clinic.",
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
      <section className="band mist">
        <div className="wrap">
          <h2>Guides to common conditions</h2>
          <ul className="pills" style={{ marginTop: 16 }}>
            {conditions.map((c) => (
              <li key={c.slug}><Link href={`/conditions/${c.slug}/`}>{c.name}</Link></li>
            ))}
          </ul>
          {/* Phase 3: articles section, each reviewed and dated by Dr Adnan */}
        </div>
      </section>
    </>
  );
}
