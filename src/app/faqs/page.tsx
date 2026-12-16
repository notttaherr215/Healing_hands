import { ldJson } from "@/lib/seo";
import type { Metadata } from "next";
import { CtaBand, FaqList, PageHeader } from "@/components/Blocks";
import { faqs } from "@/content/faqs";

export const metadata: Metadata = {
  title: "Frequently asked questions",
  description: "Answers to common questions about getting care at Healing Hands: confidentiality, children, medicines, fees and more.",
};

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
};

export default function FaqsPage() {
  const child = faqs.filter((f) => f.tags?.includes("child"));
  const rest = faqs.filter((f) => !f.tags?.includes("child"));
  return (
    <>
      <PageHeader title="Frequently asked questions" lead="Straight answers to the questions people ask most before their first visit." crumbs={[{ href: "/faqs/", label: "FAQs" }]} />
      <section className="band">
        <div className="wrap grid-2">
          <div>
            <h2>About seeing a psychiatrist</h2>
            <FaqList items={rest} />
          </div>
          <div>
            <h2>About children and teenagers</h2>
            <FaqList items={child} />
          </div>
        </div>
      </section>
      <CtaBand title="Still have a question?" body="Call or WhatsApp the clinic. We are happy to help." />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(faqJsonLd) }} />
    </>
  );
}
