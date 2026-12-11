import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, PageHeader } from "@/components/Blocks";
import { referralSteps, schoolHelp, talkInvite, talkTopics } from "@/content/referrals";
import { openRoles } from "@/content/hub";
import { services } from "@/content/services";
import { locations, mailLink, waLink } from "@/content/site";

export const metadata: Metadata = {
  title: "Work with us",
  description: "Refer a patient, join the Healing Hands network as a clinician, bring us into your school, or invite us for a mental health talk.",
};

export default function ReferralsPage() {
  return (
    <>
      <PageHeader
        title="Work with us"
        lead="Good mental healthcare is a team effort. Refer a patient, join the network, or bring us into your school or workplace."
        crumbs={[{ href: "/referrals-and-talks/", label: "Work with us" }]}
      />

      <section className="band" id="refer">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">For doctors and therapists</p>
              <h2>Referring a patient</h2>
            </div>
          </div>
          {/* TODO-DOCTOR: confirm the referral route and whether to share a doctor-to-doctor number */}
          <ol className="vsteps vsteps-3">
            {referralSteps.map((s, i) => (
              <li key={s.title}>
                <span className="vnum" aria-hidden="true">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="grid-2" style={{ marginTop: 64 }}>
            <div>
              <h3>Who we see</h3>
              <p>Children, teenagers, adults and older adults. See our <Link href="/services/">services</Link>:</p>
              <ul className="pills" style={{ marginTop: 16 }}>
                {services.map((s) => <li key={s.slug}><Link href={`/services/${s.slug}/`}>{s.title}</Link></li>)}
              </ul>
            </div>
            <div className="callout">
              <h3>Urgent cases</h3>
              <p>
                Healing Hands is not an emergency service. Anyone at immediate risk of harming themselves or others should go to the nearest
                hospital emergency department, or call <a href="tel:112">112</a>.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="band mist" id="join">
        <div className="wrap grid-2">
          <div>
            <p className="kicker">For clinicians</p>
            <h2>Join the Healing Hands network</h2>
            <p className="lead">
              We&apos;re growing, and we&apos;d like to hear from clinicians who listen first and work as a team.
            </p>
            <p>Send a short note about your work and how you&apos;d like to be involved: sessions at the clinic, shared care or referrals.</p>
            <div className="btns" style={{ marginTop: 28 }}>
              <a className="btn btn-primary" href={mailLink("Working with Healing Hands", "Name:\nRole and qualifications:\nHow I'd like to work with Healing Hands:")}>Email us</a>
              <a className="btn btn-ghost" href={waLink("Hello, I'm a clinician and would like to work with Healing Hands.")}>WhatsApp</a>
            </div>
          </div>
          <div>
            <h3>Open to</h3>
            {/* TODO-DOCTOR: confirm the roles you're open to. */}
            <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
              {openRoles.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="band" id="schools">
        <div className="wrap grid-2">
          <div>
            <p className="kicker">For schools and colleges</p>
            <h2>Worried about a student?</h2>
            <p className="lead">
              Teachers are often the first to notice. We work with families and schools to understand what a child needs and how to support
              them in class.
            </p>
            <p>A student can be seen only with a parent&apos;s or guardian&apos;s consent, and families decide what is shared with the school.</p>
          </div>
          <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
            {schoolHelp.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </div>
      </section>

      <section className="band mist" id="talks">
        <div className="wrap grid-2">
          <div>
            <p className="kicker">Talks and awareness camps</p>
            <h2>Invite us to your school, society or workplace</h2>
            <p className="lead">
              Dr Adnan gives talks and runs awareness sessions for schools, colleges, workplaces, housing societies, trusts and community
              groups. See <Link href="/community/#recent">recent outreach</Link>.
            </p>
            <p>
              Talks are educational and kept general. Anyone who wants advice about their own situation can book a confidential
              consultation.
            </p>
            <p style={{ marginTop: 28 }}>
              <a className="btn btn-primary" href={waLink(talkInvite)}>Invite us for a talk</a>
            </p>
          </div>
          <div>
            <h3>Topics we often cover</h3>
            {/* TODO-DOCTOR: confirm topics, languages and any fee or honorarium */}
            <ul className="topics">
              {talkTopics.map((t) => <li key={t.title}><b>{t.title}</b><span>{t.who}</span></li>)}
            </ul>
          </div>
        </div>
      </section>

      <CtaBand title="Have a question about working together?" body={`Call or WhatsApp the clinic, ${locations[0].hours}.`} />
    </>
  );
}
