import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CtaBand, PageHeader } from "@/components/Blocks";
import { Icon } from "@/components/Art";
import { howItWorks, openRoles, pillars, principles } from "@/content/hub";
import { doctor, hospitalAttachments, photos } from "@/content/site";

export const metadata: Metadata = {
  title: "About Healing Hands",
  description:
    "Healing Hands is a mental health hub in Mazgaon, Mumbai: psychiatry, therapy and assessment, family guidance, community programmes and a network of doctors, founded by Dr Adnan Colombowala.",
};

export default function AboutHub() {
  return (
    <>
      <PageHeader
        title="More than a clinic"
        lead="Healing Hands is a mental health hub for south Mumbai. One place for care, for families, for schools and for the doctors who refer to us."
        crumbs={[{ href: "/about/", label: "About" }]}
      />

      <section className="band">
        <div className="wrap">
          <p className="kicker">What we do</p>
          <h2>Five ways in</h2>
          <ul className="pillars">
            {pillars.map((p) => (
              <li key={p.title}>
                <Link href={p.href} className="pillar">
                  <span className="icon"><Icon name={p.icon} size={26} /></span>
                  <strong>{p.title}</strong>
                  <span>{p.body}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band mist">
        <div className="wrap">
          <p className="kicker">How it works</p>
          <h2>From first message to the right care</h2>
          <ol className="vsteps vsteps-5">
            {howItWorks.map((s, i) => (
              <li key={s.title}>
                <span className="vnum" aria-hidden="true">{i + 1}</span>
                <h3>{s.title}</h3>
                <p>{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="band">
        <div className="wrap lead-grid">
          <figure className="meet-photo">
            <Image src={photos.portrait.src} width={photos.portrait.width} height={photos.portrait.height} alt={photos.portrait.alt} sizes="(min-width: 900px) 340px, 80vw" />
          </figure>
          <div>
            <p className="kicker">Leadership</p>
            <h2>{doctor.name}</h2>
            <p className="role">Founder and lead psychiatrist</p>
            <p className="quals">{doctor.qualsShort}</p>
            {/* TODO-DOCTOR: approve this description of the founder's role. */}
            <p className="lead">
              Dr Adnan founded Healing Hands to be more than one doctor&apos;s practice. He leads clinical care, sets how the hub works,
              and builds its links with schools, hospitals, trusts and fellow doctors.
            </p>
            <p>
              Attached to {hospitalAttachments.length} Mumbai hospitals and trusts, and a member of the Indian Psychiatric Society,
              the Bombay Psychiatric Society and the Indian Association of Private Psychiatry.
            </p>
            <div className="btns">
              <Link href="/about/dr-adnan/" className="btn btn-navy">Dr Adnan&apos;s profile</Link>
            </div>
          </div>
        </div>
      </section>

      <section className="band mist">
        <div className="wrap">
          <p className="kicker">What we stand for</p>
          <h2>Four promises</h2>
          <ul className="principles">
            {principles.map((p) => (
              <li key={p.title}><h3>{p.title}</h3><p>{p.body}</p></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band" id="grow">
        <div className="wrap grid-2">
          <div>
            <p className="kicker">Growing</p>
            <h2>A hub built to grow</h2>
            <blockquote className="vision">
              <p>
                &ldquo;I aspire to develop it into a comprehensive mental health and developmental care initiative, with a special focus
                on children with neurodevelopmental disorders, early intervention, rehabilitation, parental support and inclusive
                development.&rdquo;
              </p>
              <p>
                &ldquo;{doctor.vision[1]}&rdquo;
              </p>
              <footer>{doctor.name}, founder. <Link href="/about/dr-adnan/#story">Why he started Healing Hands</Link></footer>
            </blockquote>
            <p className="lead">
              To get there, Healing Hands is opening its doors to clinicians who share its way of working, so more people can get the
              right care in one place.
            </p>
            <div className="btns">
              <Link href="/referrals-and-talks/#join" className="btn btn-primary">Work with us</Link>
            </div>
          </div>
          <div>
            <h3>Open to</h3>
            <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
              {openRoles.map((r) => <li key={r}>{r}</li>)}
            </ul>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
