import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { CtaBand, OutreachCards, ServiceTiles } from "@/components/Blocks";
import { CosyCorner, MindLine } from "@/components/Art";
import { MotionToggle } from "@/components/MotionToggle";
import { services } from "@/content/services";
import { mindThoughts, safePoints, settleWords } from "@/content/home";
import { languageAlternates } from "@/content/languages";
import { atAGlance, contact, doctor, locations, mapLink, otherPlaces, photos, waLink } from "@/content/site";

export const metadata: Metadata = { alternates: languageAlternates("/") };

export default function Home() {
  return (
    <>
      <section className="mind-hero">
        <div className="wrap">
          <p className="kicker">Healing Hands, Mazgaon, Mumbai</p>
          <h1>The thoughts you never say out loud.</h1>
          {/* The offer and both ways to book sit in the first screen, above the art (Dec 2026 audit). */}
          <p className="lead mind-offer">
            Psychiatry, therapy and family support for every age. Evenings, Monday to Saturday, in Mazgaon. You don&apos;t need a
            crisis or the right words to start.
          </p>
          <div className="btns">
            <Link href="/contact/" className="btn btn-primary">Book a first visit</Link>
            <a href={waLink("Hello, I would like to book an appointment at Healing Hands Clinic.")} className="btn btn-ghost">
              WhatsApp {contact.whatsappDisplay}
            </a>
          </div>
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
        </div>
      </section>

      {/* Facts only: NMC forbids advertising patient numbers or achievements (see atAGlance in site.ts). */}
      <section className="glance" aria-label="Healing Hands at a glance">
        <div className="wrap">
          <ul>
            {[...atAGlance, { figure: String(services.length), label: "specialist services under one roof" }].map((g) => (
              <li key={g.label}><b>{g.figure}</b><span>{g.label}</span></li>
            ))}
          </ul>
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
                A mental health hub in Mazgaon: psychiatry, therapy, assessment, family guidance and community programmes, under one
                roof.
              </p>
              <p>
                Founded and led by psychiatrist {doctor.name}. Every plan starts with listening, and is made with you.
              </p>
              <p className="grow-note">
                <b>Growing:</b> we&apos;re opening our doors to psychologists, special educators and therapists.{" "}
                <Link href="/referrals-and-talks/#join">Work with us</Link>
              </p>
              <div className="btns">
                <Link href="/about/" className="btn btn-navy">How Healing Hands works</Link>
                <Link href="/about/dr-adnan/" className="btn btn-ghost">Meet Dr Adnan</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band safe reveal">
        <div className="wrap">
          <div className="safe-head">
            <div>
              <p className="kicker">The clinic</p>
              <h2>A quiet, private place to talk</h2>
              <p className="lead">Calm, private and unhurried.</p>
            </div>
            <div className="safe-art"><CosyCorner /></div>
          </div>
          <div className="safe-body">
            {/* TODO-DOCTOR: add daylight photos of the entrance, waiting area and consultation room (no people). */}
            <figure className="safe-photo">
              <Image src={photos.clinic.src} width={photos.clinic.width} height={photos.clinic.height} alt={photos.clinic.alt} sizes="(min-width: 900px) 340px, 100vw" />
              <figcaption>The clinic door, Loonat Manzil, Mazgaon</figcaption>
            </figure>
            <ul className="safe-points">
              {safePoints.map((p) => (
                <li key={p.title}><h3>{p.title}</h3><p>{p.body}</p></li>
              ))}
            </ul>
          </div>
          {/* The full address and timings for both places are in the footer and on Your visit. */}
          <div className="findus">
            <p>
              <b>{locations[0].name}</b> · {locations[0].lines.join(", ")} · {locations[0].hours}
              <br />Also at {otherPlaces[0].name}: {otherPlaces[0].when}
            </p>
            <div className="btns">
              <a className="btn btn-ghost" href={mapLink(locations[0].mapQuery)}>Open in Google Maps</a>
              <Link href="/your-visit/" className="btn btn-ghost">Your first visit</Link>
            </div>
          </div>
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

      <CtaBand />
    </>
  );
}
