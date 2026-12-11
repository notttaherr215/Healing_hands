import type { Metadata } from "next";
import { CtaBand, PageHeader, ServiceCard, VisitSteps } from "@/components/Blocks";
import { services } from "@/content/services";

export const metadata: Metadata = {
  title: "Services",
  description: "Child and adolescent psychiatry, neurodevelopmental care, adult, addiction, geriatric and women's mental health, therapy and brain stimulation treatments in Mazgaon, Mumbai.",
};

export default function Services() {
  return (
    <>
      <PageHeader
        title="How we can help"
        lead="Whether it's your child, yourself or a parent you're worried about, here's what we do. Not sure where you fit? Just ask."
        crumbs={[{ href: "/services/", label: "Services" }]}
      />
      <section className="band">
        <div className="wrap">
          <h2 className="sr-only">All services</h2>
          <div className="grid svc">{services.map((s) => <ServiceCard key={s.slug} s={s} />)}</div>
        </div>
      </section>
      <section className="band mist">
        <div className="wrap">
          <p className="kicker">Whatever brings you in</p>
          <h2>Your first visit, step by step</h2>
          <VisitSteps />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
