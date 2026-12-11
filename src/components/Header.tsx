"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { nav, site, helplines } from "@/content/site";
import { Logo } from "./Art";

export function CrisisStrip() {
  const tm = helplines[1];
  return (
    <div className="crisis" role="note" aria-label="Crisis help">
      <div className="wrap">
        <span>In immediate danger? Call <a href="tel:112">112</a>.</span>
        <span>
          Free 24×7 support: Tele MANAS <a href={`tel:${tm.tel}`}>14416</a>
        </span>
        <Link href="/resources/#helplines" style={{ color: "#e4e9fb" }}>More helplines</Link>
      </div>
    </div>
  );
}

export function Header() {
  const path = usePathname() || "/";
  const isCurrent = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  const links = nav.map((n) => (
    <Link key={n.href} href={n.href} aria-current={isCurrent(n.href) ? "page" : undefined}>
      {n.label}
    </Link>
  ));
  return (
    <header className="hdr">
      <div className="wrap">
        <Link href="/" className="brand" aria-label={`${site.name}, home`}>
          <Logo size={50} />
          <span>
            <b>Healing Hands</b>
            <small>Mental health & neurodevelopmental care</small>
          </span>
        </Link>
        <nav className="mainnav" aria-label="Main">{links}</nav>
        <Link href="/contact/" className="btn btn-primary">Book an appointment</Link>
        <details className="menu">
          <summary aria-label="Open menu">Menu</summary>
          <nav aria-label="Main (mobile)">
            {links}
            <Link href="/contact/" className="btn btn-primary">Book an appointment</Link>
          </nav>
        </details>
      </div>
    </header>
  );
}
