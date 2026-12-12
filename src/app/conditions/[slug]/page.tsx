import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, PageHeader } from "@/components/Blocks";
import { conditionBySlug, conditions } from "@/content/conditions";
import { serviceBySlug } from "@/content/services";
import { helplines, placePhrase, site } from "@/content/site";

export function generateStaticParams() {
  return conditions.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = conditionBySlug(slug);
  // "in Mazgaon, Mumbai" in the title is plain fact, not a claim: it helps local searches find the guide.
  return c ? { title: `${c.name}: help in ${placePhrase}`, description: c.summary } : {};
}

export default async function ConditionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = conditionBySlug(slug);
  if (!c) notFound();
  const service = serviceBySlug(c.service);

  return (
    <>
      <PageHeader title={c.name} lead={c.summary} crumbs={[{ href: "/conditions/", label: "Conditions" }, { href: `/conditions/${c.slug}/`, label: c.name }]} />
      <section className="band">
        <div className="wrap grid-2">
          <div>
            <h2>What it is</h2>
            <p className="lead">{c.what}</p>
            <h2 style={{ marginTop: 32 }}>How it is treated here</h2>
            <p>{c.treatment}</p>
            {service && (
              <p>
                Part of our <Link href={`/services/${service.slug}/`}>{service.title}</Link> service.
              </p>
            )}
          </div>
          <div>
            <h2>Common signs</h2>
            <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
              {c.signs.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>
        </div>
      </section>
      <section className="band mist">
        <div className="wrap grid-2">
          <div>
            <h2>What families can do</h2>
            <ul className="plain">{c.families.map((f) => <li key={f}>{f}</li>)}</ul>
          </div>
          <div className="callout">
            <h3>When to get urgent help</h3>
            <p>{c.urgent}</p>
            <p>
              Free 24×7 support: Tele MANAS <a href={`tel:${helplines[1].tel}`}>{helplines[1].number}</a>.{" "}
              <Link href="/resources/#helplines">More helplines</Link>
            </p>
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <p className="note">This page is general information and not a diagnosis. Signs vary from person to person; a consultation is the right place to discuss your own situation.</p>
        </div>
      </section>
      <CtaBand />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "MedicalWebPage",
            name: c.name,
            url: `${site.url}/conditions/${c.slug}/`,
            description: c.summary,
            inLanguage: "en-IN",
            about: { "@type": "MedicalCondition", name: c.name, signOrSymptom: c.signs.map((s) => ({ "@type": "MedicalSignOrSymptom", name: s })) },
            audience: { "@type": "PeopleAudience", geographicArea: { "@type": "City", name: "Mumbai" } },
            publisher: { "@id": `${site.url}/#mazgaon` },
          }),
        }}
      />
    </>
  );
}
