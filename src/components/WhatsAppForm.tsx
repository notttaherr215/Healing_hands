"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { locations, mailLink, otherPlaces, waLink } from "@/content/site";
import { services } from "@/content/services";

// Phase 1: builds a WhatsApp message or an email on the visitor's device. Nothing is stored or
// sent to a server. Phase 2 replaces this with a stored appointment request (Supabase).
// DPDP: only what's needed to book. No symptoms or medical details.

const places = [
  ...locations.map((l) => ({ name: l.name, when: l.hours, days: l.hoursSchema.days })),
  ...otherPlaces.map((o) => ({ name: o.name, when: o.when, days: ["Thursday"] })), // TODO: derive days if more places are added
];
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const times = ["Earlier in the session", "Later in the session", "Any time"];

export function WhatsAppForm() {
  const [error, setError] = useState("");
  const [place, setPlace] = useState(places[0].name);
  const days = places.find((p) => p.name === place)?.days ?? weekdays;

  function compose(form: HTMLFormElement) {
    const d = new FormData(form);
    const name = String(d.get("name") || "").trim();
    if (!name) {
      setError("Please add a name so we know who to reply to.");
      // Take keyboard and screen-reader users straight to the field that needs fixing.
      (form.elements.namedItem("name") as HTMLInputElement | null)?.focus();
      return null;
    }
    setError("");
    const picked = d.getAll("day").map(String);
    const phone = String(d.get("phone") || "").trim();
    const lines = [
      "Hello, I would like to request an appointment at Healing Hands.",
      `Name: ${name}`,
      phone && `Phone: ${phone}`,
      `For: ${d.get("for")}`,
      `Visit: ${d.get("visit")}`,
      d.get("service") && d.get("service") !== "Not sure" ? `Service: ${d.get("service")}` : "Service: Not sure yet",
      `Where: ${place}`,
      `Preferred days: ${picked.length ? picked.join(", ") : "Any"}`,
      `Preferred time: ${d.get("time")}`,
      `Language: ${d.get("language")}`,
    ].filter(Boolean);
    return lines.join("\n");
  }

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = compose(e.currentTarget);
    if (!text) return;
    const via = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value");
    if (via === "email") window.location.href = mailLink("Appointment request", text);
    else window.open(waLink(text), "_blank", "noopener,noreferrer");
  }

  return (
    <form className="form booking" onSubmit={onSubmit} noValidate>
      <div className="row">
        <label>
          Your name
          <input name="name" autoComplete="name" required aria-invalid={error ? true : undefined} aria-describedby={error ? "booking-err" : undefined} />
        </label>
        <label>
          <span>Phone <span className="hint">(optional)</span></span>
          <input name="phone" type="tel" autoComplete="tel" inputMode="tel" />
        </label>
      </div>

      <fieldset className="radio">
        <legend>The appointment is for</legend>
        {["Myself", "My child", "A family member"].map((v, i) => (
          <label key={v}><input type="radio" name="for" value={v} defaultChecked={i === 0} /> {v}</label>
        ))}
      </fieldset>

      <fieldset className="radio">
        <legend>Is this your first visit?</legend>
        {["First visit", "Follow-up"].map((v, i) => (
          <label key={v}><input type="radio" name="visit" value={v} defaultChecked={i === 0} /> {v}</label>
        ))}
      </fieldset>

      <fieldset className="places">
        <legend>Where would you like to be seen?</legend>
        {places.map((p) => (
          <label key={p.name} className="place">
            <input type="radio" name="place" value={p.name} checked={place === p.name} onChange={() => setPlace(p.name)} />
            <span><b>{p.name}</b><small>{p.when}</small></span>
          </label>
        ))}
      </fieldset>

      <fieldset className="radio days">
        <legend>Preferred days <span className="hint">(pick any)</span></legend>
        {days.map((d) => (
          <label key={d}><input type="checkbox" name="day" value={d} /> <span aria-hidden="true">{d.slice(0, 3)}</span><span className="sr-only">{d}</span></label>
        ))}
      </fieldset>

      <div className="row">
        <label>
          Preferred time
          <select name="time" defaultValue={times[2]}>
            {times.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label>
          Language
          <select name="language" defaultValue="English">
            {["English", "Hindi", "Marathi", "Urdu", "Other"].map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
      </div>

      <label>
        <span>Which service? <span className="hint">(optional)</span></span>
        <select name="service" defaultValue="Not sure">
          <option>Not sure</option>
          {services.map((s) => <option key={s.slug}>{s.title}</option>)}
        </select>
      </label>

      <p className="hint" style={{ margin: 0 }}>
        Please don&apos;t include medical details; we&apos;ll talk about those in person. Nothing is stored here: we only prepare a
        message you can read before sending. <Link href="/privacy/">Privacy notice</Link>.
      </p>
      {error && <p className="err" id="booking-err" role="alert">{error}</p>}
      <div className="btns">
        <button type="submit" name="via" value="whatsapp" className="btn btn-primary">Send on WhatsApp</button>
        <button type="submit" name="via" value="email" className="btn btn-ghost">Send by email</button>
      </div>
    </form>
  );
}
