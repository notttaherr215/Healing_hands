import Link from "next/link";
import Image from "next/image";
import { CtaBand, FaqList, Locations, OutreachStrip, ServiceCard, VisitSteps } from "@/components/Blocks";
import { CosyCorner, FlowLine, MindLine } from "@/components/Art";
import { services } from "@/content/services";
import { faqs } from "@/content/faqs";
import { mindThoughts, safePoints, settleWords, thoughts } from "@/content/home";
import { contact, doctor, photos, waLink } from "@/content/site";

export default function Home() {
  return (
    <>
      <section className="mind-hero">
        <div className="wrap">
          <p className="kicker">Healing Hands Clinic, Mazgaon</p>
          <h1>The thoughts you never say out loud.</h1>
          <div className="mind-stage">
            <div className="mind-art"><MindLine /></div>
            <ul className="mind-thoughts" aria-label="Thoughts people often keep to themselves">
              {mindThoughts.map((t, i) => (
                <li key={t} style={{ animationDelay: `${(1.8 + i * 2.4).toFixed(1)}s` }}>{t}</li>
              ))}
            </ul>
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
              <h2>Meet Dr Adnan, and a quiet room to talk in</h2>
              <p className="quals">{doctor.qualsShort}</p>
              <p className="lead">
                {doctor.name} is a psychiatrist for children, teenagers and adults, at his own small clinic on Matharpakdi Road in Mazgaon.
              </p>
              <p>
                He listens first. He explains what&apos;s going on in plain words, doesn&apos;t rush you, and works out a plan with you, not
                for you. The door stays closed, and what you share is confidential.
              </p>
              <div className="btns">
                <Link href="/about/" className="btn btn-navy">Meet Dr Adnan</Link>
                <Link href="/your-visit/" className="btn btn-ghost">What a first visit is like</Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="band mist reveal">
        <div className="wrap">
          <p className="kicker">Find your starting point</p>
          <h2>Sound like you, or someone you love?</h2>
          <p className="lead">Each of these opens a short, plain-language guide, so you can read a little before you decide anything.</p>
          <ul className="thoughts">
            {thoughts.map((t) => (
              <li key={t.text}>
                <Link href={t.href} className="thought">
                  <span className="thought-text">{t.text}</span>
                  <span className="thought-label">{t.label}</span>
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
              <p className="lead">
                Healing Hands is a small clinic on Matharpakdi Road in Mazgaon. It&apos;s calm, it&apos;s private, and nobody will rush you.
              </p>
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

      <section className="band mist visit reveal">
        <FlowLine />
        <div className="wrap">
          <p className="kicker">Your first visit</p>
          <h2>What happens when you come in</h2>
          <p className="lead">Here&apos;s what to expect, so there are no surprises. There&apos;s no pressure to decide anything on the day.</p>
          <VisitSteps />
          <p className="visit-more"><Link href="/your-visit/">More about your visit, timings and what to bring</Link></p>
        </div>
      </section>

      <section className="band reveal">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">How we can help</p>
              <h2>Care for every age, from first words to later life</h2>
            </div>
            <Link href="/services/" className="btn btn-ghost">All services</Link>
          </div>
          <div className="grid svc">{services.map((s) => <ServiceCard key={s.slug} s={s} />)}</div>
        </div>
      </section>

      <section className="band mist reveal">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Beyond the clinic</p>
              <h2>Out in the community, too</h2>
              <p className="lead" style={{ marginTop: 16 }}>
                Talks in schools, awareness camps, and time given to local trusts across south Mumbai. Mental health is easier to talk
                about when it&apos;s talked about everywhere.
              </p>
            </div>
            <Link href="/community/" className="btn btn-ghost">Community work</Link>
          </div>
          <OutreachStrip />
        </div>
      </section>

      <section className="band reveal">
        <div className="wrap">
          <p className="kicker">Where to find us</p>
          <h2>Come and see us</h2>
          <p className="lead" style={{ marginBottom: 48 }}>At the clinic in Mazgaon every evening except Sunday, and on set days at other centres.</p>
          <Locations />
        </div>
      </section>

      <section className="band mist reveal">
        <div className="wrap grid-2">
          <div>
            <p className="kicker">Questions people ask</p>
            <h2>Before your first visit</h2>
            <p className="lead">It&apos;s normal to feel unsure about seeing a psychiatrist. These might help.</p>
            <Link href="/faqs/" className="btn btn-navy">All questions</Link>
          </div>
          <FaqList items={faqs.slice(0, 5)} />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
