"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { waLink } from "@/content/site";

// Phones only: Book and WhatsApp stay at the bottom of the screen while you scroll (Dec 2026 audit).
// Hidden on the contact page, which is the booking form itself, and on the staff pages.
export function MobileBookBar() {
  const path = usePathname() || "/";
  if (path.startsWith("/contact") || path.startsWith("/admin")) return null;
  return (
    <div className="bookbar" role="region" aria-label="Book an appointment">
      <Link href="/contact/" className="btn btn-primary">Book a visit</Link>
      <a href={waLink("Hello, I would like to book an appointment at Healing Hands Clinic.")} className="btn btn-ghost">WhatsApp</a>
    </div>
  );
}
