import Link from "next/link";
import Image from "next/image";
import { Approach, CtaBand, DoctorIntro, FaqList, Locations, OutreachStrip, ServiceCard } from "@/components/Blocks";
import { community, services } from "@/content/services";
import { faqs } from "@/content/faqs";
import { contact, hospitalAttachments, photos, site, waLink } from "@/content/site";

const who = [
  { label: "Children", note: "Development, behaviour, learning", href: "/services/child-adolescent-psychiatry/" },
  { label: "Teenagers", note: "Mood, stress, school, screens", href: "/services/child-adolescent-psychiatry/" },
  { label: "Adults", note: "Depression, anxiety, OCD and more", href: "/services/adult-psychiatry/" },
  { label: "Older adults", note: "Memory, mood, sleep", href: "/services/geriatric-psychiatry/" },
  { label: "Women", note: "Pregnancy, postpartum, PMDD", href: "/services/womens-mental-health/" },
  { label: "Families", note: "Addiction, caregiving, guidance", href: "/services/addiction-psychiatry/" },
];

export default function Home() {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <p className="kicker">{site.strapline}</p>
            <h1>
              Understanding minds.
              <span>Nurturing <em>potential.</em></span>
            </h1>
            <p className="lead">
              Psychiatric and psychological care for children, adolescents, adults and older adults at Healing Hands Clinic, Mazgaon,
              with Dr Adnan Colombowala.
            </p>
            <ul className="chips">
              <li>Confidential</li>
              <li>Family-centred</li>
              <li>Evidence-based</li>
              <li>Child & adolescent specialist</li>
            </ul>
            <div className="btns">
              <Link href="/contact/" className="btn btn-primary">Book an appointment</Link>
              <a href={waLink("Hello, I would like to book an appointment at Healing Hands Clinic.")} className="btn btn-ghost">
                WhatsApp {contact.whatsappDisplay}
              </a>
            </div>
          </div>
          <figure className="hero-photo">
            <Image src={photos.clinic.src} width={photos.clinic.width} height={photos.clinic.height} alt={photos.clinic.alt} priority />
          </figure>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <p className="kicker">Who we help</p>
          <h2>Mental health is an essential part of overall well-being</h2>
          <p className="lead">
            Every individual deserves compassionate care, accurate diagnosis and personalised treatment. Our approach combines
            evidence-based psychiatric treatment, psychological interventions, family guidance and early intervention.
          </p>
          <div className="who">
            {who.map((w) => (
              <Link key={w.label} href={w.href}><b>{w.label}</b><span>{w.note}</span></Link>
            ))}
          </div>
        </div>
      </section>

      <section className="band mist">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Our specialised services</p>
              <h2>Care for every stage of life</h2>
            </div>
            <Link href="/services/" className="btn btn-ghost">All services</Link>
          </div>
          <div className="grid svc">{services.map((s) => <ServiceCard key={s.slug} s={s} />)}</div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Beyond the clinic</p>
              <h2>Care that reaches the community</h2>
              <p className="lead" style={{ marginTop: 16 }}>
                Much of Dr Adnan&apos;s work happens outside the consultation room: awareness camps, community programmes,
                education for families and teachers, and voluntary work with trusts across south Mumbai.
              </p>
            </div>
            <Link href="/community/" className="btn btn-ghost">Our community work</Link>
          </div>
          <div className="grid grid-even">
            {community.map((c) => (
              <div key={c.title} className="card"><h3>{c.title}</h3><p>{c.body}</p></div>
            ))}
          </div>
          <OutreachStrip />
          <div className="alongside">
            <span>Working alongside</span>
            <ul className="pills">{hospitalAttachments.map((h) => <li key={h}>{h}</li>)}</ul>
          </div>
        </div>
      </section>

      <Approach />

      <section className="band">
        <div className="wrap"><DoctorIntro /></div>
      </section>

      <section className="band mist">
        <div className="wrap">
          <p className="kicker">Where to find us</p>
          <h2>Where to see Dr Adnan</h2>
          <p className="lead" style={{ marginBottom: 48 }}>His own clinic in Mazgaon, every evening except Sunday, and on set days at other centres.</p>
          <Locations />
        </div>
      </section>

      <section className="band">
        <div className="wrap grid-2">
          <div>
            <p className="kicker">Questions people ask</p>
            <h2>Before your first visit</h2>
            <p className="lead">It is normal to feel unsure about seeing a psychiatrist. These answers may help.</p>
            <Link href="/faqs/" className="btn btn-navy">All FAQs</Link>
          </div>
          <FaqList items={faqs.slice(0, 5)} />
        </div>
      </section>

      <section className="band mist statement">
        <div className="wrap">
          <p className="kicker">Our philosophy</p>
          <h2>Every individual has the potential to grow, recover and lead a meaningful life</h2>
          <p className="lead">
            We aim to create an environment where individuals and families feel heard, understood and supported. {site.closing}
          </p>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
