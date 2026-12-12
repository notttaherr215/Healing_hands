"use client";

import { useSyncExternalStore } from "react";

// Pause control for the looping hero animation (WCAG 2.2.2: anything that moves for more than five
// seconds needs a way to stop it). Pausing puts the page back in its calm, still layout. It is hidden
// when the device already asks for reduced motion, because then nothing moves. Nothing is stored.
//
// The "motion-paused" class on <html> is the single source of truth: it outlasts a visit to another
// page, and the button simply reads it.
const subscribe = (onChange: () => void) => {
  const watch = new MutationObserver(onChange);
  watch.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => watch.disconnect();
};
const isPaused = () => document.documentElement.classList.contains("motion-paused");

export function MotionToggle() {
  const paused = useSyncExternalStore(subscribe, isPaused, () => false);
  const toggle = () => document.documentElement.classList.toggle("motion-paused", !paused);

  return (
    <button type="button" className="motion-toggle" aria-label="Pause animation" aria-pressed={paused} title={paused ? "Play animation" : "Pause animation"} onClick={toggle}>
      <svg viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
        {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h2.8v11H4zM9.2 2.5H12v11H9.2z" />}
      </svg>
    </button>
  );
}
