import type { Metadata } from "next";
import { Affiliations, CtaBand, DoctorIntro, PageHeader } from "@/components/Blocks";
import { doctor } from "@/content/site";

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
  return (
    <>
      <PageHeader title={doctor.name} lead={doctor.role} crumbs={[{ href: "/about/", label: "About Dr Adnan" }]} />

      <section className="band">
        <div className="wrap">
          <DoctorIntro full />
          <div className="grid-2" style={{ marginTop: 40 }}>
            <div>
              <p>
                With clinical experience in general psychiatry, child and adolescent mental health, neurodevelopmental disorders and
                addiction psychiatry, he believes in providing evidence-based, ethical and compassionate psychiatric care.
              </p>
              <p>
                His clinical approach focuses on understanding each individual&apos;s unique needs, identifying underlying concerns and
                developing personalised treatment plans that involve patients, families and caregivers.
              </p>
            </div>
            <div className="callout">
              <p><b>Registration:</b> {doctor.registration || "Maharashtra Medical Council registration number to be added."}</p>
            </div>
          </div>
        </div>
      </section>

      <section className="band mist">
        <div className="wrap grid-2">
          <div>
            <h2>Academic qualifications</h2>
            <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
              {education.map(([d, w]) => <li key={d}><b>{d}</b><br />{w}</li>)}
            </ul>
          </div>
          <div>
            <h2>Clinical experience</h2>
            <p>Dr Colombowala has gained clinical experience across government hospitals, academic psychiatric departments and private clinical practice.</p>
            <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
              {experience.map((e) => <li key={e}>{e}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <section className="band">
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

      <section className="band navyband">
        <div className="wrap grid-2">
          <div>
            <p className="kicker">Clinical philosophy</p>
            <h2>Psychiatry goes beyond diagnosing and prescribing</h2>
          </div>
          <div>
            <p>
              Dr Colombowala believes effective mental healthcare requires listening, understanding the individual&apos;s circumstances,
              involving families when appropriate and providing continuity of care.
            </p>
            <p>
              His particular interest in child and adolescent psychiatry stems from the importance of early identification, timely
              intervention and empowering parents to support their children&apos;s developmental journey.
            </p>
            <p style={{ margin: 0 }}>
              He aims to create a safe, respectful and non-judgemental environment where patients and families can openly discuss
              their concerns.
            </p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap grid-2">
          <div>
            <p className="kicker">A vision for Healing Hands</p>
            <h2>A comprehensive centre for mental health and neurodevelopmental care</h2>
          </div>
          <div>
            <p>
              The long-term vision is to make quality assessment, early intervention, family support and multidisciplinary care more
              accessible to children with neurodevelopmental disorders and their families.
            </p>
            <p className="lead" style={{ margin: 0 }}>
              Every individual deserves to be understood. Every child deserves an opportunity to reach their potential.
            </p>
          </div>
        </div>
      </section>

      <section className="band mist">
        <div className="wrap"><Affiliations /></div>
      </section>

      <CtaBand
        title="Connect with Dr Adnan Colombowala"
        body="For psychiatric consultations, child and adolescent mental health assessments and developmental concerns."
      />
    </>
  );
}
