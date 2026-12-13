"use client";

import { useEffect, useRef } from "react";
import { atAGlance } from "@/content/site";

// The home page's "at a glance" strip. The page is built ahead of time, so the HTML carries the
// figures as they were at build time. In the browser they are worked out again from today's date
// (the years roll over each January, the patient count grows each month) and count up from zero
// when the strip scrolls into view. Without JavaScript, or when the visitor prefers reduced motion,
// the final figures simply show. The numbers are written straight to the page, so React does not
// re-render 60 times a second.
const fmt = (n: number, plus?: boolean) => `${n.toLocaleString("en-IN")}${plus ? "+" : ""}`;
const DURATION = 1600;

export function Glance({ serviceCount }: { serviceCount: number }) {
  const built = atAGlance(new Date(), serviceCount);
  const ref = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const live = atAGlance(new Date(), serviceCount);
    const figures = Array.from(el.querySelectorAll<HTMLElement>("[data-figure]"));
    const spoken = Array.from(el.querySelectorAll<HTMLElement>("[data-spoken]"));
    const paint = (k: number) => live.forEach((f, i) => { figures[i].textContent = fmt(Math.round(f.value * k), f.plus); });
    live.forEach((f, i) => { spoken[i].textContent = `${fmt(f.value, f.plus)} `; });
    paint(1);

    // Count up only if the strip is still below the fold, so nobody sees numbers jump back to 0.
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.classList.contains("motion-paused");
    if (still || !("IntersectionObserver" in window) || el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
    paint(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const t0 = performance.now();
        const tick = (t: number) => {
          const p = Math.min(1, (t - t0) / DURATION);
          paint(1 - Math.pow(1 - p, 3));
          if (p < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      paint(1);
    };
  }, [serviceCount]);

  return (
    <ul ref={ref}>
      {built.map((f) => (
        <li key={f.id}>
          {/* Screen readers get the final figure once, not every step of the count. */}
          <b aria-hidden="true" data-figure>{fmt(f.value, f.plus)}</b>
          <span className="sr-only" data-spoken>{fmt(f.value, f.plus)} </span>
          <span>{f.label}</span>
        </li>
      ))}
    </ul>
  );
}
