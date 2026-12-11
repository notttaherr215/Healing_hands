import type { Metadata } from "next";
import { Affiliations, CtaBand, DoctorIntro, PageHeader } from "@/components/Blocks";
import Link from "next/link";
import { doctor, locations, otherPlaces } from "@/content/site";

export const metadata: Metadata = {
  title: `About ${doctor.name}`,
  description: `${doctor.name}, ${doctor.quals}. Consultant psychiatrist at Healing Hands Clinic, Mazgaon, Mumbai.`,
};

const education = [
  ["MBBS", "Government Medical College, Dhule, Maharashtra"],
  ["MD Psychiatry", "BIMS, Belagavi, Karnataka"],
  ["DNB Psychiatry", "National Board of Examinations in Medical Sciences (NBEMS), New Delhi"],
  ["Post-Doctoral Fellowship (PDF), Child and Adolescent Psychiatry", "Nair Hospital, Mumbai"],
];

const experience = [
  "Medical Officer, TB Hospital, Mumbai",
  "MD Psychiatry Residency, BIMS, Belagavi",
  "Senior Resident, Bandra Bhabha Hospital, Mumbai",
  "Fellowship Training, Child and Adolescent Psychiatry, Nair Hospital, Mumbai",
  "Consultant Psychiatrist, Healing Hands Clinic, Mazgaon, Mumbai",
];

const interests: [string, string[]][] = [
  ["Child & adolescent psychiatry", ["Autism spectrum disorder", "ADHD", "Specific learning disorders", "Intellectual developmental disorders", "Childhood anxiety and depression", "Behavioural and emotional difficulties", "Adolescent mental health"]],
  ["Neurodevelopmental psychiatry", ["Early identification and intervention", "Developmental and behavioural assessment", "Parent counselling and psychoeducation", "School-based support and coordination", "Functional and adaptive development"]],
  ["General psychiatry", ["Depression and anxiety disorders", "Bipolar affective disorder", "Schizophrenia and psychotic disorders", "OCD and stress-related disorders", "Sleep disorders"]],
  ["Addiction psychiatry", ["Alcohol and substance use disorders", "Tobacco dependence", "Internet and gaming addiction", "Relapse prevention"]],
  ["Geriatric psychiatry", ["Dementia and memory disorders", "Depression and anxiety in older adults", "Behavioural and psychological symptoms of dementia"]],
];

export default function About() {
  // The story section shows only once Dr Adnan has sent his story (see doctor.story in site.ts).
  // Sections below it swap background so the page keeps alternating white and mist.
  const hasStory = doctor.story.length > 0;
  const band = (mist: boolean) => `band${mist === hasStory ? " mist" : ""}`;
  return (
    <>
      <PageHeader title="Dr Adnan Colombowala" lead="Founder and lead psychiatrist, Healing Hands" crumbs={[{ href: "/about/", label: "About" }, { href: "/about/dr-adnan/", label: "Dr Adnan" }]} />

      <section className="band">
        <div className="wrap">
          <DoctorIntro full />
          <div className="grid-2" style={{ marginTop: 40 }}>
            <div>
              <p>
                His work spans general psychiatry, children and teenagers, developmental conditions such as autism and ADHD, and
                addiction. Most days that means sitting with someone who has been carrying something for a long time, and working out
                together what would help.
              </p>
              <p>
                He involves families when you want that, explains things in plain language, and keeps the plan yours.
              </p>
            </div>
            <div className="callout">
              <h3>Where to see him</h3>
              {locations.map((l) => <p key={l.id}><b>{l.name}</b><br />{l.hours}</p>)}
              {otherPlaces.map((o) => <p key={o.id}><b>{o.name}</b><br />{o.when}</p>)}
              <p><Link href="/your-visit/">Directions and what to bring</Link></p>
            </div>
          </div>
        </div>
      </section>

      {hasStory && (
        <section className="band mist story">
          <div className="wrap grid-2">
            <div>
              <p className="kicker">In his own words</p>
              <h2>Why I started Healing Hands</h2>
            </div>
            <div>
              {doctor.story.map((p) => <p key={p}>{p}</p>)}
            </div>
          </div>
        </section>
      )}

      <section className={band(false)}>
        <div className="wrap grid-2">
          <div>
            <h2>Academic qualifications</h2>
            <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
              {education.map(([d, w]) => <li key={d}><b>{d}</b><br />{w}</li>)}
            </ul>
          </div>
          <div>
            <h2>Clinical experience</h2>
            <p>Government hospitals, teaching departments and now his own practice.</p>
            <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
              {experience.map((e) => <li key={e}>{e}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className={band(true)}>
        <div className="wrap">
          <h2>Areas of clinical interest</h2>
          <div className="grid" style={{ marginTop: 20 }}>
            {interests.map(([t, items]) => (
              <div key={t} className="card">
                <h3>{t}</h3>
                <ul className="plain">{items.map((i) => <li key={i}>{i}</li>)}</ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className={band(false)}>
        <div className="wrap grid-2">
          <div>
            <p className="kicker">What he believes</p>
            <h2>Psychiatry is more than a diagnosis and a prescription</h2>
          </div>
          <div>
            <p>
              It starts with listening: to what has been happening, to your circumstances, and to what you want to change. Then
              staying with you over time, rather than handing over a prescription and moving on.
            </p>
            <p>
              With children, he believes the earlier a difficulty is spotted, the more can be done about it, and that parents are the
              most important part of any plan.
            </p>
            <p style={{ margin: 0 }}>
              Above all, he wants the clinic to be somewhere you can say what&apos;s really going on without feeling judged.
            </p>
          </div>
        </div>
      </section>

      <section className={band(true)}>
        <div className="wrap grid-2">
          <div>
            <p className="kicker">Looking ahead</p>
            <h2>Where Healing Hands is going</h2>
          </div>
          <div>
            <p>
              In time, Dr Adnan hopes to grow Healing Hands into a place where children with developmental needs, and their families,
              can find assessment, early help and therapy under one roof, closer to home and easier to reach.
            </p>
            <p className="lead" style={{ margin: 0 }}>
              Everyone deserves to be understood. Every child deserves the chance to find their own way.
            </p>
          </div>
        </div>
      </section>

      <section className={band(false)}>
        <div className="wrap"><Affiliations /></div>
      </section>

      <CtaBand
        title="Want to talk to Dr Adnan?"
        body="Send a WhatsApp message or call the clinic, and we'll find an evening that suits you."
      />
    </>
  );
}
