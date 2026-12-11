import type { Metadata } from "next";
import { Approach, CtaBand, PageHeader, ServiceCard } from "@/components/Blocks";
import { services } from "@/content/services";

export const metadata: Metadata = {
  title: "Services",
  description: "Child and adolescent psychiatry, neurodevelopmental care, adult, addiction, geriatric and women's mental health, therapy and brain stimulation treatments in Mazgaon, Mumbai.",
};

export default function Services() {
  return (
    <>
      <PageHeader
        title="Our specialised services"
        lead="Comprehensive psychiatric and psychological care for children, adolescents, adults and older adults."
        crumbs={[{ href: "/services/", label: "Services" }]}
      />
      <section className="band">
        <div className="wrap">
          <div className="grid svc">{services.map((s) => <ServiceCard key={s.slug} s={s} />)}</div>
        </div>
      </section>
      <Approach />
      <CtaBand />
    </>
  );
}
