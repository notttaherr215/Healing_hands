"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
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
        <Link href="/resources/#helplines">More helplines</Link>
      </div>
    </div>
  );
}

// No hidden menu: every section is always visible as a row of tabs ("blades").
// The logo row scrolls away; the tab row stays pinned to the top of the screen.
export function Header() {
  const path = usePathname() || "/";
  const isCurrent = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));
  const row = useRef<HTMLDivElement>(null);
  // On phones, bring the current section's tab into view without moving the page.
  useEffect(() => {
    const r = row.current;
    const active = r?.querySelector<HTMLElement>('[aria-current="page"]');
    if (r && active && r.scrollWidth > r.clientWidth) r.scrollLeft = Math.max(0, active.offsetLeft - r.offsetLeft - (r.clientWidth - active.offsetWidth) / 2);
  }, [path]);
  return (
    <>
      <header className="hdr">
        <div className="wrap">
          <Link href="/" className="brand" aria-label={`${site.name}, home`}>
            <Logo size={50} />
            <span>
              <b>Healing Hands</b>
              <small>Mental health & neurodevelopmental care</small>
            </span>
          </Link>
          <Link href="/contact/" className="btn btn-primary">
            <span className="long">Book an appointment</span>
            <span className="short">Book</span>
          </Link>
        </div>
      </header>
      <nav className="blades" aria-label="Main">
        <div className="wrap" ref={row}>
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={isCurrent(n.href) ? "page" : undefined}>
              {n.label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
