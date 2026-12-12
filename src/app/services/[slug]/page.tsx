import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand, FaqList, PageHeader, ServiceCard } from "@/components/Blocks";
import { serviceBySlug, services } from "@/content/services";
import { faqs } from "@/content/faqs";
import { placePhrase } from "@/content/site";

export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  return s ? { title: `${s.title} in ${placePhrase}`, description: s.short } : {};
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const s = serviceBySlug(slug);
  if (!s) notFound();
  const isChild = s.slug.startsWith("child") || s.slug.startsWith("neuro");
  const related = faqs.filter((f) => (isChild ? f.tags?.includes("child") : f.tags?.includes("visit"))).slice(0, 4);
  const others = services.filter((x) => x.slug !== s.slug).slice(0, 4);

  return (
    <>
      <PageHeader title={s.title} lead={s.lead} crumbs={[{ href: "/services/", label: "Services" }, { href: `/services/${s.slug}/`, label: s.title }]} />

      <section className="band">
        <div className="wrap grid-2">
          <div>
            {s.intro.map((p) => <p key={p} className="lead">{p}</p>)}
            <div className="callout"><p><b>Who this is for:</b> {s.who}</p></div>
          </div>
          <div>
            <h2>{s.listTitle}</h2>
            <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
              {s.items.map((i) => <li key={i}>{i}</li>)}
            </ul>
            <p style={{ marginTop: 20 }}><b>{s.approach}</b></p>
          </div>
        </div>
      </section>

      {s.extra && (
        <section className="band mist">
          <div className="wrap grid-2">
            {s.extra.map((e) => (
              <div key={e.title} className="card"><h3>{e.title}</h3><p>{e.body}</p></div>
            ))}
          </div>
        </section>
      )}

      <section className="band mist">
        <div className="wrap grid-2">
          <div>
            <h2>Common questions</h2>
            <p>Anything else on your mind? <Link href="/contact/">Get in touch</Link>, or read <Link href="/faqs/">all FAQs</Link>.</p>
          </div>
          <FaqList items={related} />
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <h2>Other services</h2>
          <div className="grid svc" style={{ marginTop: 40 }}>{others.map((o) => <ServiceCard key={o.slug} s={o} />)}</div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
