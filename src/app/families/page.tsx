import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand, FaqList, PageHeader } from "@/components/Blocks";
import { bringItUp, familySigns, selfCare, urgentSigns } from "@/content/families";
import { faqs } from "@/content/faqs";
import { helplines, waLink } from "@/content/site";

export const metadata: Metadata = {
  title: "For families and carers",
  description: "Worried about someone you love? How to bring it up, what to do if they won't get help, looking after yourself, and when to get urgent help.",
};

export default function FamiliesPage() {
  return (
    <>
      <PageHeader
        title="For families and carers"
        lead="Worried about someone you love? You don't have to wait for them to be ready. Families can come to us first, for guidance and for support for themselves."
        crumbs={[{ href: "/families/", label: "For families" }]}
      />

      <section className="band">
        <div className="wrap grid-2">
          <div>
            <p className="kicker">Trust your instinct</p>
            <h2>Signs it may be time to get help</h2>
            <p className="lead">
              You know them best. If something has felt off for a few weeks, it&apos;s worth talking to someone, even if you aren&apos;t sure
              what it is.
            </p>
            <p>
              Our <Link href="/conditions/">condition guides</Link> explain common signs in plain language.
            </p>
          </div>
          <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
            {familySigns.map((s) => <li key={s}>{s}</li>)}
          </ul>
        </div>
      </section>

      <section className="band mist">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="kicker">Starting the conversation</p>
              <h2>How to bring it up</h2>
            </div>
          </div>
          <ol className="vsteps vsteps-5">
            {bringItUp.map((s, i) => (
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
        <div className="wrap grid-2">
          <div>
            <p className="kicker">If they say no</p>
            <h2>You can come on your own</h2>
            <p className="lead">
              Many families see us first. We can help you understand what may be going on, how to talk about it, and what the options are.
            </p>
            <p>
              If someone is very unwell and at risk, the Mental Healthcare Act 2017 sets out how care can be arranged safely and with
              their rights protected. We can explain what that means in your situation.
            </p>
            {/* TODO-DOCTOR: confirm wording on family-only consultations and MHCA supported admission */}
          </div>
          <div>
            <p className="kicker">Looking after you</p>
            <h2>You matter too</h2>
            <ul className="plain">{selfCare.map((s) => <li key={s}>{s}</li>)}</ul>
          </div>
        </div>
      </section>

      <section className="band mist" id="urgent">
        <div className="wrap grid-2">
          <div>
            <h2>When it can&apos;t wait</h2>
            <p className="lead">Get help the same day if you notice any of these.</p>
            <ul className="ticks" style={{ gridTemplateColumns: "1fr" }}>
              {urgentSigns.map((s) => <li key={s}>{s}</li>)}
            </ul>
          </div>
          <div className="callout">
            <h3>What to do now</h3>
            <p>
              Stay with them, remove anything they could use to hurt themselves, and call <a href="tel:112">112</a> or go to the nearest
              hospital emergency department.
            </p>
            <p>
              For free 24×7 support, call Tele MANAS on <a href={`tel:${helplines[1].tel}`}>{helplines[1].number}</a>.{" "}
              <Link href="/resources/#helplines">More helplines</Link>
            </p>
            <p className="note">Healing Hands is not an emergency service.</p>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap grid-2">
          <div>
            <h2>Questions families ask</h2>
            <p>See <Link href="/faqs/">all FAQs</Link> for more.</p>
          </div>
          <FaqList items={faqs.filter((f) => f.tags?.includes("family"))} />
        </div>
      </section>

      <CtaBand
        title="Want to talk it through first?"
        body={<>Send a WhatsApp message or call. Tell us as much or as little as you like. <a href={waLink("Hello, I am worried about a family member and would like some guidance.")}>Message us about a family member</a>.</>}
      />
    </>
  );
}
