import Link from "next/link";
import Image from "next/image";
import { CtaBand, Locations, OutreachCards, ServiceTiles, VisitSteps } from "@/components/Blocks";
import { CosyCorner, FlowLine, Icon, MindLine } from "@/components/Art";
import { MotionToggle } from "@/components/MotionToggle";
import { services } from "@/content/services";
import { mindThoughts, safePoints, settleWords } from "@/content/home";
import { pillars } from "@/content/hub";
import { contact, doctor, photos, waLink } from "@/content/site";

export default function Home() {
  return (
    <>
      <section className="mind-hero">
        <div className="wrap">
          <p className="kicker">Healing Hands, Mazgaon, Mumbai</p>
          <h1>The thoughts you never say out loud.</h1>
          <div className="mind-stage">
            <div className="mind-art"><MindLine /></div>
            <ul className="mind-thoughts" aria-label="Thoughts people often keep to themselves">
              {mindThoughts.map((t, i) => (
                <li key={t} style={{ animationDelay: `${(1.8 + i * 2.4).toFixed(1)}s` }}>{t}</li>
              ))}
            </ul>
            <MotionToggle />
          </div>
          <p className="mind-truth">Ugly, honest, human. And far more common than anyone admits.</p>
          <p className="lead">
            You don&apos;t need a crisis, a diagnosis or the right words to talk about them. A first conversation is enough to start.
          </p>
          <div className="btns">
            <Link href="/contact/" className="btn btn-primary">Book a first visit</Link>
            <a href={waLink("Hello, I would like to book an appointment at Healing Hands Clinic.")} className="btn btn-ghost">
              WhatsApp {contact.whatsappDisplay}
            </a>
          </div>
        </div>
      </section>

      <section className="band meet reveal">
        <div className="wrap">
          <ul className="settle" aria-hidden="true">
            {settleWords.map((w) => <li key={w}>{w}</li>)}
          </ul>
          <p className="settle-line">You don&apos;t have to sort them out on your own.</p>
          <div className="meet-grid">
            <figure className="meet-photo">
              <Image src={photos.portrait.src} width={photos.portrait.width} height={photos.portrait.height} alt={photos.portrait.alt} sizes="(min-width: 900px) 380px, 80vw" />
            </figure>
            <div>
              <p className="kicker">Say them here</p>
              <h2>One place for your mind</h2>
              <p className="lead">
                Healing Hands is a mental health hub in Mazgaon: psychiatry, therapy and assessment, family guidance and community
                programmes, under one roof.
              </p>
              <p>
                Founded and led by psychiatrist {doctor.name}. Every plan starts with listening, and is made with you, not for you.
              </p>
              <div className="btns">
                <Link href="/about/" className="btn btn-navy">How Healing Hands works</Link>
                <Link href="/about/dr-adnan/" className="btn btn-ghost">Meet Dr Adnan</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band mist reveal">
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

      <section className="band safe reveal">
        <div className="wrap">
          <div className="safe-head">
            <div>
              <p className="kicker">The clinic</p>
              <h2>A quiet, private place to talk</h2>
              <p className="lead">Calm, private, and nobody will rush you.</p>
            </div>
            <div className="safe-art"><CosyCorner /></div>
          </div>
          <div className="safe-body">
            {/* TODO-DOCTOR: swap in real photos of the entrance, waiting area and consultation room (no people). */}
            <figure className="safe-photo">
              <Image src={photos.room.src} width={photos.room.width} height={photos.room.height} alt={photos.room.alt} sizes="(min-width: 900px) 340px, 100vw" />
              <figcaption>A corner of the consultation room</figcaption>
            </figure>
            <ul className="safe-points">
              {safePoints.map((p) => (
                <li key={p.title}><h3>{p.title}</h3><p>{p.body}</p></li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="band mist reveal">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Beyond the clinic</p>
              <h2>Out in the community</h2>
              <p className="lead" style={{ marginTop: 16 }}>Conferences, school workshops and evenings with fellow doctors.</p>
            </div>
            <Link href="/community/" className="btn btn-ghost">All events</Link>
          </div>
          <OutreachCards />
        </div>
      </section>

      <section className="band reveal">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">How we can help</p>
              <h2>Care for every age</h2>
            </div>
            <Link href="/services/" className="btn btn-ghost">All services</Link>
          </div>
          <ServiceTiles items={services} />
        </div>
      </section>

      <section className="band mist visit reveal">
        <FlowLine />
        <div className="wrap">
          <p className="kicker">Your first visit</p>
          <h2>What happens when you come in</h2>
          <VisitSteps />
          <p className="visit-more"><Link href="/your-visit/">Timings, directions and what to bring</Link></p>
        </div>
      </section>

      <section className="band reveal">
        <div className="wrap">
          <p className="kicker">Where to find us</p>
          <h2>Come and see us</h2>
          <div style={{ marginTop: 40 }}><Locations /></div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
