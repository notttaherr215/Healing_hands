import { seoDescription, seoTitle } from "@/lib/seo";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/Blocks";
import { Icon } from "@/components/Art";
import { outreach } from "@/content/outreach";
import { talkInvite } from "@/content/referrals";
import { waLink } from "@/content/site";

// One page per event or programme, so each can be shared and found on its own.
// Facts only, from what the clinic sent (outreach.ts). No students, patients or praise.

export function generateStaticParams() {
  return outreach.map((e) => ({ id: e.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const e = outreach.find((x) => x.id === id);
  return e ? { title: seoTitle(e.title), description: seoDescription(e.body) } : {};
}

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const i = outreach.findIndex((x) => x.id === id);
  if (i < 0) notFound();
  const e = outreach[i];
  const prev = outreach[i - 1];
  const next = outreach[i + 1];
  const meta = [e.when, e.where].filter(Boolean).join(" · ");

  return (
    <>
      <PageHeader
        title={e.title}
        lead={meta}
        crumbs={[{ href: "/community/", label: "Community" }, { href: `/community/${e.id}/`, label: e.title }]}
      />
      <section className="band">
        <div className="wrap event-page">
          <figure className={e.photo ? "event-media" : "event-media is-icon"}>
            {e.photo ? (
              <Image src={e.photo.src} width={e.photo.width} height={e.photo.height} alt={e.photo.alt} sizes="(min-width: 760px) 380px, 100vw" priority />
            ) : (
              <div className="event-icon">
                <Icon name={e.icon ?? "talk"} size={56} />
                {e.iconNote && <small>{e.iconNote}</small>}
              </div>
            )}
          </figure>
          <div className="event-text">
            <span className="tag">{e.kind}</span>
            <p className="lead" style={{ marginTop: 18 }}>{e.body}</p>
            {e.gallery && (
              <ul className="event-gallery">
                {e.gallery.map((g) => (
                  <li key={g.src}>
                    <figure>
                      <Image src={g.src} width={g.width} height={g.height} alt={g.alt} sizes="(min-width: 760px) 320px, 50vw" />
                      {g.caption && <figcaption>{g.caption}</figcaption>}
                    </figure>
                  </li>
                ))}
              </ul>
            )}
            <nav className="event-nav" aria-label="More events">
              {prev ? <Link href={`/community/${prev.id}/`}>← {prev.title}</Link> : <span />}
              {next ? <Link href={`/community/${next.id}/`}>{next.title} →</Link> : <Link href="/community/">All events</Link>}
            </nav>
          </div>
        </div>
      </section>
      <section className="cta">
        <div className="wrap">
          <div className="cta-box">
            <div>
              <h2>Want a talk or workshop like this?</h2>
              <p>Schools, workplaces, societies and trusts: tell us who it&apos;s for and we&apos;ll plan it together.</p>
            </div>
            <div className="btns">
              <a href={waLink(talkInvite)} className="btn btn-navy">Invite us on WhatsApp</a>
              <Link href="/referrals-and-talks/#talks" className="btn btn-ghost">Talk topics</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
