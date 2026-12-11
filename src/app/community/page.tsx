import type { Metadata } from "next";
import { CtaBand, PageHeader } from "@/components/Blocks";
import { community } from "@/content/services";
import { hospitalAttachments } from "@/content/site";

export const metadata: Metadata = {
  title: "Community programmes",
  description: "Mental health awareness camps, community programmes and information, education and communication work by Healing Hands Clinic.",
};

export default function CommunityPage() {
  return (
    <>
      <PageHeader title="Community programmes" lead="Mental healthcare works best when communities understand it. We take awareness and care beyond the clinic." crumbs={[{ href: "/community/", label: "Community" }]} />
      <section className="band">
        <div className="wrap">
          <div className="grid">
            {community.map((c) => (
              <div key={c.title} className="card"><h3>{c.title}</h3><p>{c.body}</p></div>
            ))}
          </div>
        </div>
      </section>
      <section className="band mist">
        <div className="wrap grid-2">
          <div>
            <h2>Invite us to your school, society or workplace</h2>
            <p className="lead">We give talks on recognising early signs, supporting children, stress, addiction and caring for older relatives.</p>
            {/* TODO-DOCTOR: add past camps (dates, places, photos without identifiable patients) */}
          </div>
          <div>
            <h3>Working alongside</h3>
            <ul className="pills">{hospitalAttachments.map((h) => <li key={h}>{h}</li>)}</ul>
          </div>
        </div>
      </section>
      <CtaBand title="Organising a camp or talk?" body="Call or WhatsApp the clinic to discuss dates and topics." />
    </>
  );
}
