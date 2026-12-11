import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, FaqList, Locations, PageHeader } from "@/components/Blocks";
import { faqs } from "@/content/faqs";

export const metadata: Metadata = {
  title: "Your visit",
  description: "Timings, locations, what to bring and what to expect at your first visit to Healing Hands Clinic, Mazgaon.",
};

const steps = [
  { title: "Get in touch", body: "Call or WhatsApp the clinic to choose a time. You do not need a referral." },
  { title: "Arrive a few minutes early", body: "Bring the documents listed below. A family member or friend is welcome to come with you." },
  { title: "Talk it through", body: "Dr Adnan will listen to your concerns, ask about your history and, for children, about development and school." },
  { title: "Agree a plan together", body: "You will leave knowing what we think is happening, the options, and the next step. Nothing is decided without you." },
];

export default function YourVisit() {
  return (
    <>
      <PageHeader title="Your visit" lead="It is normal to feel nervous before seeing a psychiatrist. Here is what to expect." crumbs={[{ href: "/your-visit/", label: "Your visit" }]} />

      <section className="band">
        <div className="wrap">
          <h2>Your first appointment, step by step</h2>
          <ol className="steps" style={{ marginTop: 20 }}>
            {steps.map((s) => (
              <li key={s.title}><h3>{s.title}</h3><p>{s.body}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band mist">
        <div className="wrap grid-2">
          <div>
            <h2>What to bring</h2>
            <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
              <li>Previous prescriptions and a list of current medicines</li>
              <li>Medical reports, test results and discharge summaries</li>
              <li>For children: school reports, teachers&apos; notes and any earlier assessments</li>
              <li>A short list of the questions you want to ask</li>
            </ul>
          </div>
          <div>
            <h2>Good to know</h2>
            <div className="callout">
              <p><b>Confidentiality.</b> What you share is confidential, as the Mental Healthcare Act 2017 requires. It is shared only with your consent or where the law requires it.</p>
            </div>
            {/* TODO-DOCTOR: typical first-visit length, fees, languages, online consultations */}
            <p style={{ marginTop: 16 }}>The first consultation usually takes longer than follow-ups. For fees, please call or WhatsApp the clinic.</p>
            <p>Healing Hands is not an emergency service. In an emergency call <a href="tel:112">112</a>.</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Where and when</h2>
          <Locations />
        </div>
      </section>

      <section className="band mist">
        <div className="wrap grid-2">
          <div>
            <h2>Questions about visiting</h2>
            <p>See <Link href="/faqs/">all FAQs</Link> for more.</p>
          </div>
          <FaqList items={faqs.filter((f) => f.tags?.includes("visit")).slice(0, 6)} />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
