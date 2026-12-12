import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, PageHeader } from "@/components/Blocks";
import { conditions } from "@/content/conditions";

export const metadata: Metadata = {
  title: "Conditions we help with in Mazgaon, Mumbai",
  description: "Plain-language guides to ADHD, autism, learning disorders, depression, anxiety, exam stress, sleep problems, OCD, bipolar disorder, schizophrenia, dementia, postpartum depression, PMDD and addiction.",
};

export default function ConditionsPage() {
  return (
    <>
      <PageHeader
        title="Conditions we help with"
        lead="Plain-language guides: what each condition is, the signs, how it is treated here and what families can do."
        crumbs={[{ href: "/conditions/", label: "Conditions" }]}
      />
      <section className="band">
        <div className="wrap">
          <h2 className="sr-only">All condition guides</h2>
          <div className="grid">
            {conditions.map((c) => (
              <Link key={c.slug} href={`/conditions/${c.slug}/`} className="card">
                <h3>{c.name}</h3>
                <p>{c.summary}</p>
                <span className="more">Read more</span>
              </Link>
            ))}
          </div>
          <p className="note" style={{ marginTop: 28 }}>
            These pages are for general information and are not a diagnosis. Every person is different; please book a consultation to
            discuss your own situation.
          </p>
        </div>
      </section>
      <CtaBand />
    </>
  );
}
