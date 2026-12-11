import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, OutreachList, PageHeader } from "@/components/Blocks";
import { community, communityRoles } from "@/content/services";
import { doctor, hospitalAttachments } from "@/content/site";

export const metadata: Metadata = {
  title: "Community outreach",
  description: "Community programmes, awareness camps, school workshops, talks and voluntary work by Dr Adnan Colombowala and Healing Hands Clinic beyond the clinic in Mumbai.",
};

export default function CommunityPage() {
  return (
    <>
      <PageHeader
        title="Beyond the clinic"
        lead={`Mental healthcare works best when whole communities understand it. Much of ${doctor.name}'s work happens outside the consultation room: in camps, schools, trusts and neighbourhoods across south Mumbai.`}
        crumbs={[{ href: "/community/", label: "Community" }]}
      />

      <section className="band">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Our outreach</p>
              <h2>Taking care and awareness to people</h2>
            </div>
          </div>
          <div className="grid grid-even">
            {community.map((c) => (
              <div key={c.title} className="card"><h3>{c.title}</h3><p>{c.body}</p></div>
            ))}
          </div>
        </div>
      </section>

      <section className="band mist" id="recent">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Recent outreach</p>
              <h2>Talks, workshops and events</h2>
              <p className="lead" style={{ marginTop: 16 }}>
                A few recent examples. If your school, society, trust or workplace would like a talk or an awareness camp, we would be glad to hear from you.
              </p>
            </div>
          </div>
          {/* TODO-DOCTOR: add camps and community programmes as they happen (date, place, topic, partner). Photos only without identifiable patients or students. */}
          <OutreachList />
        </div>
      </section>

      <section className="band">
        <div className="wrap grid-2">
          <div>
            <p className="kicker">Working alongside</p>
            <h2>Hospitals and charitable trusts</h2>
            <p className="lead">Dr Adnan is attached to hospitals and trusts in Byculla, Lalbaug, Dongri and Bhendi Bazaar.</p>
            <ul className="pills" style={{ marginTop: 24 }}>{hospitalAttachments.map((h) => <li key={h}>{h}</li>)}</ul>
          </div>
          <div>
            <p className="kicker">Roles in the community</p>
            <h2>Committees and associations</h2>
            <ul className="ticks" style={{ gridTemplateColumns: "1fr", marginTop: 24 }}>
              {communityRoles.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <CtaBand
        title="Invite us to your school, society or workplace"
        body={<>We give talks on recognising early signs, supporting children, stress, addiction and caring for older relatives. <Link href="/referrals-and-talks/#talks">See topics and how to invite us</Link>.</>}
      />
    </>
  );
}
