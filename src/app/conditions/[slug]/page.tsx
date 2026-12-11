import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, PageHeader } from "@/components/Blocks";
import { conditionBySlug, conditions } from "@/content/conditions";
import { serviceBySlug } from "@/content/services";
import { helplines } from "@/content/site";

export function generateStaticParams() {
  return conditions.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const c = conditionBySlug(slug);
  return c ? { title: c.name, description: c.summary } : {};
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
    </>
  );
}
