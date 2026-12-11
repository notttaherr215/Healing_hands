"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { locations, waLink } from "@/content/site";

// Phase 1: builds a WhatsApp message on the visitor's device. Nothing is stored or sent
// to a server. Phase 2 replaces this with a stored appointment request (Supabase).
export function WhatsAppForm() {
  const [error, setError] = useState("");

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    const name = String(d.get("name") || "").trim();
    if (!name) {
      setError("Please add a name so we know who to reply to.");
      return;
    }
    setError("");
    const lines = [
      "Hello, I would like to request an appointment at Healing Hands Clinic.",
      `Name: ${name}`,
      `For: ${d.get("for")}`,
      `Location: ${d.get("location")}`,
      `Preferred days or time: ${String(d.get("when") || "").trim() || "Any"}`,
      `Language: ${d.get("language")}`,
    ];
    window.open(waLink(lines.join("\n")), "_blank", "noopener,noreferrer");
  }

  return (
    <form className="form" onSubmit={onSubmit} noValidate>
      <label>
        Your name
        <input name="name" autoComplete="name" required />
      </label>
      <fieldset className="radio">
        <legend>The appointment is for</legend>
        {["Myself", "My child", "A family member"].map((v, i) => (
          <label key={v}><input type="radio" name="for" value={v} defaultChecked={i === 0} /> {v}</label>
        ))}
      </fieldset>
      <div className="row">
        <label>
          Location
          <select name="location" defaultValue={locations[0].name}>
            {locations.map((l) => <option key={l.id} value={l.name}>{l.name}</option>)}
          </select>
        </label>
        <label>
          Preferred language
          <select name="language" defaultValue="English">
            {["English", "Hindi", "Marathi", "Urdu", "Other"].map((l) => <option key={l}>{l}</option>)}
          </select>
        </label>
      </div>
      <label>
        Preferred days or time <span className="hint">(optional)</span>
        <input name="when" placeholder="For example: weekday evenings after 7 pm" />
      </label>
      <p className="hint" style={{ margin: 0 }}>
        Please do not include medical details. We will discuss them in person. This form stores nothing: it only prepares a
        WhatsApp message you can read before sending. See our <Link href="/privacy/">privacy notice</Link>.
      </p>
      {error && <p className="err" role="alert">{error}</p>}
      <button type="submit" className="btn btn-primary">Continue in WhatsApp</button>
    </form>
  );
}
