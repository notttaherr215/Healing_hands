import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, FaqList, Locations, PageHeader, VisitFacts, VisitSteps } from "@/components/Blocks";
import { faqs } from "@/content/faqs";
import { shownVisitFacts } from "@/content/site";

const onPage = ["Is everything I share kept confidential?", "How long is the first appointment?", "What should I bring?"];

export const metadata: Metadata = {
  title: "Your visit: timings and directions, Mazgaon and four hospitals",
  description: "Timings, locations, what to bring and what to expect at your first visit to Healing Hands, Mazgaon, Mumbai.",
};


export default function YourVisit() {
  return (
    <>
      <PageHeader title="Your visit" lead="Nervous about seeing a psychiatrist? That's normal. Here's what to expect, so nothing comes as a surprise." crumbs={[{ href: "/your-visit/", label: "Your visit" }]} />

      <section className="band">
        <div className="wrap">
          <h2>Your first appointment, step by step</h2>
          <VisitSteps />
        </div>
      </section>

      <section className="band mist">
        <div className="wrap grid-2">
          <div>
            <h2>What to bring, if you have it</h2>
            <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
              <li>Previous prescriptions and a list of current medicines</li>
              <li>Medical reports, test results and discharge summaries</li>
              <li>For children: school reports, teachers&apos; notes and any earlier assessments</li>
              <li>A few notes on what you want to ask. It&apos;s easy to forget once you&apos;re in the room</li>
            </ul>
          </div>
          <div>
            <h2>Good to know</h2>
            <div className="callout">
              <p><b>Confidentiality.</b> What you share is confidential, as the Mental Healthcare Act 2017 requires. It is shared only with your consent or where the law requires it.</p>
            </div>
            {/* Visit length, online and languages appear here once filled in visitFacts (site.ts). */}
            <VisitFacts />
            {shownVisitFacts.length === 0 && (
              <p style={{ marginTop: 16 }}>The first consultation usually takes longer than follow-ups. Fees depend on the service: call or WhatsApp and we&apos;ll tell you before you book.</p>
            )}
            <p>Coming because you&apos;re worried about someone else? Read our <Link href="/families/">guide for families and carers</Link>.</p>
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
          {/* Skip the FAQs this page already answers above (confidentiality, length, what to bring). */}
          <FaqList items={faqs.filter((f) => f.tags?.includes("visit") && !onPage.includes(f.q)).slice(0, 5)} />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
