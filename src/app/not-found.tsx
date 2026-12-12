import type { Metadata } from "next";
import Link from "next/link";

// A 404 should not claim a canonical URL (the layout's "./" would point at /_not-found/).
export const metadata: Metadata = { title: "Page not found", alternates: { canonical: null } };

export default function NotFound() {
  return (
    <section className="band">
      <div className="wrap">
        <p className="kicker">Page not found</p>
        <h1>This page has moved, or never existed</h1>
        <p className="lead">The link may be old. These will get you where you need to be.</p>
        <div className="btns">
          <Link href="/" className="btn btn-navy">Home</Link>
          <Link href="/contact/" className="btn btn-ghost">Book an appointment</Link>
        </div>
        <h2 style={{ marginTop: 56, fontSize: 24 }}>Popular pages</h2>
        <ul className="ticks">
          <li><Link href="/services/">How we can help</Link></li>
          <li><Link href="/conditions/">Conditions we help with</Link></li>
          <li><Link href="/your-visit/">Your first visit</Link></li>
          <li><Link href="/about/">About Healing Hands</Link></li>
        </ul>
        <p className="note" style={{ marginTop: 32 }}>
          If you or someone else is in immediate danger, call <a href="tel:112">112</a>. For free 24×7 support, call Tele MANAS on{" "}
          <a href="tel:14416">14416</a>.
        </p>
      </div>
    </section>
  );
}
