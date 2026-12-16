"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { contact, locations, mailLink, otherPlaces, telLink, waLink } from "@/content/site";
import { bookingModes, keepRequestsDays } from "@/content/booking";
import { services } from "@/content/services";
import { BookingError, bookingOnline, sendBooking, type BookingRequest } from "@/lib/booking";

// Appointment requests. With Supabase configured (src/lib/booking.ts), "Send request" stores the
// request and shows a reference; WhatsApp and email stay as alternatives. Without it, the form only
// prepares a WhatsApp message or an email on the visitor's device and nothing is stored.
// DPDP: only what's needed to book. No symptoms, medical details or free text.

const places = [
  ...locations.map((l) => ({ name: l.name, when: l.hours, days: l.hoursSchema.days })),
  ...otherPlaces.map((o) => ({ name: o.name, when: o.when, days: o.days })),
  ...bookingModes,
];
const weekdays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const times = ["Earlier in the session", "Later in the session", "Any time"];
const languages = ["English", "Hindi", "Marathi", "Urdu", "Other"];

type Sent = { ref: string; phone: string; contactBy: string; text: string };

const problems: Record<BookingError["code"], string> = {
  too_many_for_phone: "We already have a few requests from this number today. We'll be in touch; to add anything, please WhatsApp or call us.",
  busy: "Lots of requests are coming in right now. Please try again in a few minutes, or send it on WhatsApp.",
  invalid: "Something in the form didn't look right. Please check the details, or send it on WhatsApp instead.",
  network: "We couldn't reach the booking system. Check your connection, or send it on WhatsApp instead.",
  auth: "The booking system isn't available right now. Please send it on WhatsApp or by email instead.",
  unknown: "The booking system isn't available right now. Please send it on WhatsApp or by email instead.",
};

export function BookingForm() {
  const [error, setError] = useState<{ field?: string; text: string } | null>(null);
  const [place, setPlace] = useState(places[0].name);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);
  const doneRef = useRef<HTMLDivElement>(null);
  const days = places.find((p) => p.name === place)?.days ?? weekdays;

  function fail(form: HTMLFormElement, field: string | undefined, text: string) {
    setError({ field, text });
    // Take keyboard and screen-reader users straight to the field that needs fixing.
    const el = field ? form.elements.namedItem(field) : null;
    if (el instanceof HTMLElement) el.focus();
  }

  function read(form: HTMLFormElement, stored: boolean): { req: BookingRequest; text: string } | null {
    const d = new FormData(form);
    const name = String(d.get("name") || "").trim();
    const phone = String(d.get("phone") || "").trim();
    if (!name) {
      fail(form, "name", "Please add a name so we know who to reply to.");
      return null;
    }
    if (stored && phone.replace(/\D/g, "").length < 8) {
      fail(form, "phone", "Please add a phone number so we can confirm your time.");
      return null;
    }
    if (stored && !d.get("consent")) {
      fail(form, "consent", "Please tick the box so we can keep your request until we call you back.");
      return null;
    }
    setError(null);
    const service = String(d.get("service") || "");
    const req: BookingRequest = {
      name,
      phone,
      contactBy: d.get("contact") === "Call" ? "Call" : "WhatsApp",
      forWhom: String(d.get("for")),
      visit: String(d.get("visit")),
      place,
      days: d.getAll("day").map(String),
      timePref: String(d.get("time")),
      language: String(d.get("language")),
      service: service && service !== "Not sure" ? service : null,
    };
    const text = [
      "Hello, I would like to request an appointment at Healing Hands.",
      `Name: ${req.name}`,
      req.phone && `Phone: ${req.phone}`,
      `For: ${req.forWhom}`,
      `Visit: ${req.visit}`,
      `Service: ${req.service || "Not sure yet"}`,
      `Where: ${req.place}`,
      `Preferred days: ${req.days.length ? req.days.join(", ") : "Any"}`,
      `Preferred time: ${req.timePref}`,
      `Language: ${req.language}`,
    ].filter(Boolean).join("\n");
    return { req, text };
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const via = (e.nativeEvent as SubmitEvent).submitter?.getAttribute("value") || (bookingOnline ? "request" : "whatsapp");
    const stored = bookingOnline && via === "request";
    const got = read(form, stored);
    if (!got) return;
    if (via === "email") return void (window.location.href = mailLink("Appointment request", got.text));
    if (!stored) return void window.open(waLink(got.text), "_blank", "noopener,noreferrer");

    setBusy(true);
    try {
      const ref = await sendBooking(got.req);
      setSent({ ref, phone: got.req.phone, contactBy: got.req.contactBy, text: `Reference: ${ref}\n${got.text}` });
      requestAnimationFrame(() => doneRef.current?.focus());
    } catch (err) {
      const code = err instanceof BookingError ? err.code : "unknown";
      setError({ text: problems[code] });
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="form booking-done" ref={doneRef} tabIndex={-1} role="status">
        <p className="kicker" style={{ margin: 0 }}>Request received</p>
        <h3>Thank you. Your reference is <span className="ref">{sent.ref}</span></h3>
        <p>
          We&apos;ll {sent.contactBy === "Call" ? "call" : "WhatsApp"} you on <b>{sent.phone}</b> to confirm a day and time.
          {/* TODO-DOCTOR: add a reply time here (for example "within one working day") once Dr Adnan agrees one. */}
        </p>
        <p className="hint">
          Rather talk now? Call us on <a href={telLink(contact.booking)}>{contact.booking}</a>, or{" "}
          <a href={waLink(sent.text)} target="_blank" rel="noopener noreferrer">send the request on WhatsApp too</a>.
          Your details are kept for {keepRequestsDays} days at most, then deleted.
        </p>
        <button type="button" className="btn btn-ghost" onClick={() => setSent(null)}>Make another request</button>
      </div>
    );
  }

  const invalid = (field: string) => (error?.field === field ? { "aria-invalid": true, "aria-describedby": "booking-err" } : {});

  return (
    <form className="form booking" onSubmit={onSubmit} noValidate aria-busy={busy || undefined}>
      <div className="row">
        <label>
          Your name
          <input name="name" autoComplete="name" required maxLength={80} {...invalid("name")} />
        </label>
        <label>
          {bookingOnline ? <span>Phone</span> : <span>Phone <span className="hint">(optional)</span></span>}
          <input name="phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={20} required={bookingOnline} {...invalid("phone")} />
        </label>
      </div>

      {bookingOnline && (
        <fieldset className="radio">
          <legend>How should we reach you?</legend>
          {["WhatsApp", "Call"].map((v, i) => (
            <label key={v}><input type="radio" name="contact" value={v} defaultChecked={i === 0} /> {v}</label>
          ))}
        </fieldset>
      )}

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
            {languages.map((l) => <option key={l}>{l}</option>)}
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

      {bookingOnline ? (
        <>
          <label className="consent">
            <input type="checkbox" name="consent" value="yes" {...invalid("consent")} />
            <span>
              I agree that Healing Hands may keep these details to arrange this appointment. They are seen only by the clinic
              and deleted within {keepRequestsDays} days. <Link href="/privacy/">Privacy notice</Link>.
            </span>
          </label>
          <p className="hint" style={{ margin: 0 }}>
            Please don&apos;t include medical details; we&apos;ll talk about those in person. Visit lengths vary, so we&apos;ll
            confirm the exact time with you.
          </p>
        </>
      ) : (
        <p className="hint" style={{ margin: 0 }}>
          Please don&apos;t include medical details; we&apos;ll talk about those in person. Nothing is stored here: we only prepare a
          message you can read before sending. <Link href="/privacy/">Privacy notice</Link>.
        </p>
      )}
      {error && <p className="err" id="booking-err" role="alert">{error.text}</p>}
      <div className="btns">
        {bookingOnline ? (
          <>
            <button type="submit" name="via" value="request" className="btn btn-primary" disabled={busy}>{busy ? "Sending…" : "Send request"}</button>
            <button type="submit" name="via" value="whatsapp" className="btn btn-ghost" disabled={busy}>WhatsApp instead</button>
            <button type="submit" name="via" value="email" className="btn btn-ghost" disabled={busy}>Email instead</button>
          </>
        ) : (
          <>
            <button type="submit" name="via" value="whatsapp" className="btn btn-primary">Send on WhatsApp</button>
            <button type="submit" name="via" value="email" className="btn btn-ghost">Send by email</button>
          </>
        )}
      </div>
    </form>
  );
}
