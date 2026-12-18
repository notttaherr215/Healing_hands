"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { adminFetch, AdminAuthError } from "@/lib/admin-session";
import { cleanName, normalisePhone, prettyPhone, statuses, type ReminderState, type Status, type StoredRequest } from "@/lib/booking";
import { bookingForWhom, bookingLanguages, bookingPlaces, keepRequestsDays } from "@/content/booking";
import { site } from "@/content/site";

// Booking requests for clinic staff: search, filters, one-tap call / WhatsApp with ready-made messages,
// confirm a date and time, calendar file, CSV export, and a quiet check for new requests every minute.
// Staff only (row-level security in supabase/booking.sql). Never add clinical notes here.

const labels: Record<Status, string> = { new: "New", contacted: "Contacted", booked: "Booked", closed: "Closed" };
const SEEN = "hh-admin-last-seen";
const POLL_MS = 60_000;

const ist = (iso: string, opts: Intl.DateTimeFormatOptions) => new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", ...opts });
const shortWhen = (iso: string) => ist(iso, { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const longWhen = (iso: string) => ist(iso, { weekday: "long", day: "numeric", month: "long", hour: "numeric", minute: "2-digit" });

function ago(iso: string, now: number): string {
  const m = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60000));
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return `${d} day${d === 1 ? "" : "s"} ago`;
}

/** datetime-local value ("2026-12-18T17:30") in IST for a stored timestamp, and back. */
function toLocalInput(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() + 330 * 60000);
  return d.toISOString().slice(0, 16);
}
function fromLocalInput(v: string): string | null {
  return v ? new Date(`${v}:00+05:30`).toISOString() : null;
}

const waTo = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(text)}`;
const firstName = (n: string) => n.split(" ")[0];

function messages(r: StoredRequest): { id: string; label: string; text: string }[] {
  const hi = `Hello ${firstName(r.name)}, this is ${site.name}`;
  const list = [
    { id: "reply", label: "Reply", text: `${hi} about your appointment request ${r.ref} (${r.place}). When would be a good time to talk, or which day suits you?` },
    { id: "missed", label: "Missed you", text: `${hi}. We tried to call you about your appointment request ${r.ref}. Please reply with a good time to call you back.` },
  ];
  if (r.confirmed_for) {
    const online = /online/i.test(r.place);
    const home = /home visit/i.test(r.place);
    const where = online ? "by video call (we'll send you the link before the time)" : home ? "at your home" : `at ${r.place}`;
    // The same words as the automatic reminder (docs/REMINDERS.md), for sending by hand from the clinic phone.
    list.push({
      id: "remind",
      label: "Reminder",
      text: `Reminder: you have an appointment with ${site.name} on ${longWhen(r.confirmed_for)}. Place: ${online ? "online (video call; we'll send the link)" : home ? "home visit" : r.place}. To change it, please reply here or call us.`,
    });
    list.unshift({
      id: "confirm",
      label: "Confirm",
      text: `${hi}. Your appointment with Dr Adnan Colombowala is confirmed for ${longWhen(r.confirmed_for)}, ${where}. Reference ${r.ref}. Please reply here if you need to change it.`,
    });
  }
  return list;
}

const reminderLabels: Record<ReminderState, string> = {
  queued: "being sent",
  sent: "sent",
  failed: "couldn't be sent; send it by hand",
  opted_out: "stopped (they replied STOP)",
};

function reminderText(r: StoredRequest): string {
  if (r.reminder_state) return `${reminderLabels[r.reminder_state]}${r.reminder_at && r.reminder_state !== "queued" ? `, ${shortWhen(r.reminder_at)}` : ""}`;
  if (!r.reminder_ok) return "not asked for";
  return r.confirmed_for ? "will go the evening before" : "agreed; goes once a time is booked";
}

function icsFile(r: StoredRequest): string {
  const start = new Date(r.confirmed_for!);
  const end = new Date(start.getTime() + 45 * 60000);
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (s: string) => s.replace(/[\\,;]/g, (c) => "\\" + c).replace(/\r?\n|\r/g, "\\n");
  const ics = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Healing Hands//Admin//EN", "BEGIN:VEVENT",
    `UID:${r.id}@healingahand.com`, `DTSTAMP:${f(new Date())}`, `DTSTART:${f(start)}`, `DTEND:${f(end)}`,
    `SUMMARY:${esc(`${r.name} (${r.ref})`)}`, `LOCATION:${esc(r.place)}`,
    `DESCRIPTION:${esc(`${prettyPhone(r.phone)} · ${r.for_whom} · ${r.visit} · ${r.language}`)}`,
    "END:VEVENT", "END:VCALENDAR",
  ].join("\r\n");
  return "data:text/calendar;charset=utf-8," + encodeURIComponent(ics);
}

function csv(rows: StoredRequest[]): string {
  const cols: (keyof StoredRequest)[] = ["ref", "source", "created_at", "status", "confirmed_for", "name", "phone", "contact_by", "for_whom", "visit", "place", "start_pref", "days", "time_pref", "language", "service", "reminder_ok", "reminder_state"];
  const cell = (v: unknown) => {
    const s = Array.isArray(v) ? v.join(" ") : v == null ? "" : String(v);
    // Quote everything; neutralise spreadsheet formulas.
    return `"${(/^[=+\-@\t\r]/.test(s) ? "'" + s : s).replace(/"/g, '""')}"`;
  };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => cell(r[c])).join(","))].join("\r\n");
}

// ---------------------------------------------------------------- data

async function load(): Promise<StoredRequest[]> {
  const res = await adminFetch("/rest/v1/booking_requests?select=*&order=created_at.desc&limit=1000");
  if (!res.ok) throw new AdminAuthError(res.status === 403 ? "auth" : "server");
  return res.json();
}
async function patch(id: string, body: Partial<Pick<StoredRequest, "status" | "confirmed_for" | "reminder_ok">>): Promise<void> {
  const res = await adminFetch(`/rest/v1/booking_requests?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { Prefer: "return=minimal" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new AdminAuthError("server");
}
async function remove(id: string): Promise<void> {
  const res = await adminFetch(`/rest/v1/booking_requests?id=eq.${encodeURIComponent(id)}`, { method: "DELETE", headers: { Prefer: "return=minimal" } });
  if (!res.ok) throw new AdminAuthError("server");
}

// ---------------------------------------------------------------- adding an appointment by hand

type NewAppointment = {
  p_name: string; p_phone: string; p_contact_by: string; p_for_whom: string; p_visit: string;
  p_place: string; p_language: string; p_confirmed_for: string | null;
};

/** Saves an appointment for someone who phoned or walked in (staff_add_booking in supabase/booking.sql). */
async function addAppointment(a: NewAppointment): Promise<string> {
  const res = await adminFetch("/rest/v1/rpc/staff_add_booking", { method: "POST", body: JSON.stringify(a) });
  if (res.ok) return res.json();
  const body = await res.json().catch(() => ({}));
  const msg = String((body as { message?: string }).message || "");
  if (msg === "invalid_name") throw new Error("Please check the name: letters only, no numbers or links.");
  if (msg === "invalid_phone") throw new Error("Please check the phone number, for example 98200 12345 or +91 98200 12345.");
  if (msg === "invalid_choice") throw new Error("Please check the place and time. A time can be from yesterday up to a year ahead.");
  throw new AdminAuthError("server");
}

// Who the appointment is for, worded from the clinic's side; the stored values are the form's.
const forWhomLabel: Record<string, string> = { Myself: "The person themselves", "My child": "Their child", "A family member": "A family member of theirs" };

function AddAppointment({ onAdded, onCancel }: { onAdded: (ref: string, booked: boolean) => void; onCancel: () => void }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const name = cleanName(String(f.get("name") || ""));
    const phone = normalisePhone(String(f.get("phone") || ""));
    if (!name) return setError("Please check the name: letters only, no numbers or links.");
    if (!phone) return setError("Please check the phone number, for example 98200 12345 or +91 98200 12345.");
    const at = fromLocalInput(String(f.get("at") || ""));
    setBusy(true);
    setError("");
    try {
      const ref = await addAppointment({
        p_name: name, p_phone: phone, p_contact_by: String(f.get("contact_by")), p_for_whom: String(f.get("for_whom")),
        p_visit: String(f.get("visit")), p_place: String(f.get("place")), p_language: String(f.get("language")), p_confirmed_for: at,
      });
      onAdded(ref, Boolean(at));
    } catch (err) {
      setError(err instanceof AdminAuthError ? "Couldn't save it. Check the connection and try again." : (err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-add" aria-labelledby="add-h">
      <h2 id="add-h">Add an appointment</h2>
      <p className="note">For someone who phoned, messaged or walked in. It goes in the list like an online request, with the same {keepRequestsDays}-day deletion. Only name, phone and booking details: never notes or symptoms.</p>
      <form className="form rec-form" onSubmit={submit} noValidate>
        <div className="row">
          <label>Name<input name="name" required maxLength={80} autoComplete="off" /></label>
          <label>Phone<input name="phone" type="tel" inputMode="tel" required maxLength={20} placeholder="98200 12345" autoComplete="off" /></label>
          <label>
            They prefer
            <select name="contact_by" defaultValue="WhatsApp"><option>WhatsApp</option><option>Call</option></select>
          </label>
        </div>
        <div className="row">
          <label>
            Appointment for
            <select name="for_whom" defaultValue="Myself">{bookingForWhom.map((v) => <option key={v} value={v}>{forWhomLabel[v] ?? v}</option>)}</select>
          </label>
          <label>
            Visit
            <select name="visit" defaultValue="First visit"><option>First visit</option><option>Follow-up</option></select>
          </label>
          <label>
            Language
            <select name="language" defaultValue="English">{bookingLanguages.map((l) => <option key={l}>{l}</option>)}</select>
          </label>
        </div>
        <div className="row">
          <label>
            Place
            <select name="place" defaultValue={bookingPlaces[0]?.name}>{bookingPlaces.map((p) => <option key={p.name}>{p.name}</option>)}</select>
          </label>
          <label>
            Date and time (optional)
            <input type="datetime-local" name="at" />
            <span className="hint">With a time it&apos;s saved as Booked and goes on the calendar. Without one, as Contacted.</span>
          </label>
        </div>
        {error && <p className="err" role="alert">{error}</p>}
        <div className="btns">
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Saving…" : "Add appointment"}</button>
          <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>
        </div>
      </form>
    </section>
  );
}

// ---------------------------------------------------------------- page

type Filter = Status | "all" | "upcoming";

export function AdminRequests() {
  const [rows, setRows] = useState<StoredRequest[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<Filter>("new");
  const [q, setQ] = useState("");
  const [place, setPlace] = useState("all");
  const [sort, setSort] = useState<"newest" | "oldest">("newest");
  const [lastSeen, setLastSeen] = useState(0);
  // "Now" for ages and the Upcoming list; moves on with every refresh, not on every render.
  const [now, setNow] = useState(0);
  const [alerts, setAlerts] = useState<NotificationPermission | "unsupported">("unsupported");
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState("");
  const known = useRef<Set<string> | null>(null);

  const fail = useCallback((err: unknown) => {
    setError(err instanceof AdminAuthError && err.code === "network" ? "Couldn't reach the server. Check the connection." : "Something went wrong. Please try again.");
  }, []);

  const refresh = useCallback(async (quiet = false) => {
    if (!quiet) setBusy(true);
    try {
      const data = await load();
      // Appointments staff added themselves are not "new" news.
      const fresh = known.current ? data.filter((r) => !known.current!.has(r.id) && r.source !== "clinic") : [];
      known.current = new Set(data.map((r) => r.id));
      setNow(Date.now());
      setRows(data);
      setError("");
      if (fresh.length && typeof Notification !== "undefined" && Notification.permission === "granted") {
        // No names or numbers in the notification: it can show on a locked screen.
        new Notification("New appointment request", { body: `${fresh.length} new on ${site.name} admin`, tag: "hh-new" });
      }
    } catch (err) {
      if (!(err instanceof AdminAuthError && err.code === "auth")) fail(err);
    } finally {
      if (!quiet) setBusy(false);
    }
  }, [fail]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLastSeen(Number(localStorage.getItem(SEEN)) || 0);
    setAlerts(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
    void refresh();
    const t = window.setTimeout(() => localStorage.setItem(SEEN, String(Date.now())), 5000);
    const poll = window.setInterval(() => document.visibilityState === "visible" && void refresh(true), POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && void refresh(true);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearTimeout(t);
      window.clearInterval(poll);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: rows?.length ?? 0, upcoming: 0 };
    for (const s of statuses) c[s] = 0;
    for (const r of rows ?? []) {
      c[r.status]++;
      if (r.confirmed_for && r.status === "booked" && new Date(r.confirmed_for).getTime() > now - 3600_000) c.upcoming++;
    }
    return c;
  }, [rows, now]);

  useEffect(() => {
    document.title = counts.new ? `(${counts.new}) Appointment requests` : "Appointment requests";
  }, [counts.new]);

  const places = useMemo(() => [...new Set((rows ?? []).map((r) => r.place))].sort(), [rows]);

  const shown = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const digits = needle.replace(/\D/g, "");
    let list = (rows ?? []).filter((r) => {
      if (tab === "upcoming") {
        if (!(r.status === "booked" && r.confirmed_for && new Date(r.confirmed_for).getTime() > now - 3600_000)) return false;
      } else if (tab !== "all" && r.status !== tab) return false;
      if (place !== "all" && r.place !== place) return false;
      if (!needle) return true;
      return r.name.toLowerCase().includes(needle) || r.ref.toLowerCase().includes(needle) || (digits.length >= 3 && r.phone.includes(digits));
    });
    if (tab === "upcoming") list = [...list].sort((a, b) => a.confirmed_for!.localeCompare(b.confirmed_for!));
    else if (sort === "oldest") list = [...list].reverse();
    return list;
  }, [rows, tab, place, q, sort, now]);

  async function update(r: StoredRequest, body: Partial<Pick<StoredRequest, "status" | "confirmed_for" | "reminder_ok">>) {
    const before = rows;
    setRows((rs) => rs?.map((x) => (x.id === r.id ? { ...x, ...body } : x)) ?? rs);
    try {
      await patch(r.id, body);
    } catch (err) {
      setRows(before);
      fail(err);
    }
  }

  async function del(r: StoredRequest) {
    if (!window.confirm(`Delete request ${r.ref} from ${r.name}? This can't be undone.`)) return;
    try {
      await remove(r.id);
      setRows((rs) => rs?.filter((x) => x.id !== r.id) ?? rs);
    } catch (err) {
      fail(err);
    }
  }

  // Reaching out to a new request moves it to Contacted, so the New list stays a to-do list.
  const reached = (r: StoredRequest) => {
    if (r.status === "new") void update(r, { status: "contacted" });
  };

  async function turnOnAlerts() {
    if (typeof Notification === "undefined") return;
    setAlerts(await Notification.requestPermission());
  }

  const tabs: { id: Filter; label: string }[] = [
    { id: "new", label: "New" }, { id: "contacted", label: "Contacted" }, { id: "upcoming", label: "Upcoming" },
    { id: "booked", label: "Booked" }, { id: "closed", label: "Closed" }, { id: "all", label: "All" },
  ];

  return (
    <div>
      <div className="admin-bar">
        <div className="admin-tabs" role="group" aria-label="Show requests">
          {tabs.map((t) => (
            <button key={t.id} type="button" aria-pressed={tab === t.id} onClick={() => setTab(t.id)}>
              {t.label} <span className="count">{counts[t.id] ?? 0}</span>
            </button>
          ))}
        </div>
        <div className="admin-tabs">
          <button type="button" className="rec-primary" aria-expanded={adding} onClick={() => { setAdding(!adding); setAdded(""); }}>+ Add appointment</button>
        </div>
      </div>

      {adding && (
        <AddAppointment
          onCancel={() => setAdding(false)}
          onAdded={(ref, booked) => {
            setAdding(false);
            setAdded(ref);
            setTab(booked ? "upcoming" : "contacted");
            setQ("");
            setPlace("all");
            void refresh(true);
          }}
        />
      )}
      {added && (
        <p className="admin-ok" role="status">
          Added {added}. To open a patient file for them too, go to <Link href="/admin/patients/">Patients</Link> and choose New patient: it can start from this appointment.
        </p>
      )}

      <div className="admin-tools">
        <label className="grow">
          <span className="sr-only">Search</span>
          <input type="search" placeholder="Search name, phone or HH- reference" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <label>
          <span className="sr-only">Place</span>
          <select value={place} onChange={(e) => setPlace(e.target.value)}>
            <option value="all">All places</option>
            {places.map((p) => <option key={p}>{p}</option>)}
          </select>
        </label>
        <label>
          <span className="sr-only">Order</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as "newest" | "oldest")} disabled={tab === "upcoming"}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
        <button type="button" onClick={() => void refresh()} disabled={busy}>{busy ? "Loading…" : "Refresh"}</button>
        <a
          className="tool-link"
          href={`data:text/csv;charset=utf-8,${encodeURIComponent("﻿" + csv(shown))}`}
          download={`healing-hands-requests-${new Date().toISOString().slice(0, 10)}.csv`}
        >
          Export CSV
        </a>
        {alerts === "default" && <button type="button" onClick={turnOnAlerts}>Turn on alerts</button>}
      </div>

      <p className="note" style={{ marginTop: 0 }}>
        Checks for new requests every minute while this page is open. Requests are deleted automatically after {keepRequestsDays} days.
        Keep clinical notes in the patient record, never here.
      </p>
      {error && <p className="err" role="alert">{error}</p>}
      {rows && shown.length === 0 && <p className="admin-empty">{q || place !== "all" ? "Nothing matches." : "Nothing here."}</p>}

      <ul className="admin-list">
        {shown.map((r) => {
          const isNew = new Date(r.created_at).getTime() > lastSeen && lastSeen > 0;
          const waiting = r.status === "new" && now - new Date(r.created_at).getTime() > 24 * 3600_000;
          return (
            <li key={r.id} className={`admin-item status-${r.status}`}>
              <header>
                <h3>
                  {r.name} <span className="when">· {r.ref}</span>
                  {isNew && <span className="pill pill-new">New since last visit</span>}
                  {waiting && <span className="pill pill-warn">Waiting over a day</span>}
                  {r.source === "clinic" && <span className="pill pill-clinic">Added by clinic</span>}
                </h3>
                <span className="when" title={shortWhen(r.created_at)}>{ago(r.created_at, now)}</span>
              </header>
              <dl>
                <dt>Phone</dt><dd>{prettyPhone(r.phone)} <span className="when">(prefers {r.contact_by})</span></dd>
                <dt>For</dt><dd>{r.for_whom}, {r.visit.toLowerCase()}</dd>
                <dt>Where</dt><dd>{r.place}</dd>
                {r.source !== "clinic" && (
                  <>
                    <dt>When</dt>
                    <dd>{[r.start_pref, r.days.length ? r.days.join(", ") : "any day", r.time_pref.toLowerCase()].filter(Boolean).join("; ")}</dd>
                  </>
                )}
                <dt>Language</dt><dd>{r.language}</dd>
                {r.service && (<><dt>Service</dt><dd>{r.service}</dd></>)}
                {r.confirmed_for && (<><dt>Booked for</dt><dd><b>{longWhen(r.confirmed_for)}</b></dd></>)}
                {(r.reminder_ok || r.reminder_state) && (
                  <>
                    <dt>Reminder</dt>
                    <dd>
                      WhatsApp reminder {reminderText(r)}
                      {r.reminder_ok && !r.reminder_state && (
                        <> <button type="button" className="linkish" onClick={() => void update(r, { reminder_ok: false })}>Don&apos;t send</button></>
                      )}
                    </dd>
                  </>
                )}
              </dl>

              <div className="acts">
                <a href={`tel:${r.phone}`} onClick={() => reached(r)}>Call</a>
                {messages(r).map((m) => (
                  <a key={m.id} href={waTo(r.phone, m.text)} target="_blank" rel="noopener noreferrer" onClick={() => reached(r)} title={m.text}>
                    WhatsApp: {m.label}
                  </a>
                ))}
                {r.confirmed_for && <a href={icsFile(r)} download={`${r.ref}.ics`}>Add to calendar</a>}
              </div>

              <div className="acts">
                <label>
                  <span className="sr-only">Status of {r.ref}</span>
                  <select value={r.status} onChange={(e) => void update(r, { status: e.target.value as Status })}>
                    {statuses.map((s) => <option key={s} value={s}>{labels[s]}</option>)}
                  </select>
                </label>
                <form
                  className="confirm"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const v = String(new FormData(e.currentTarget).get("at") || "");
                    void update(r, { confirmed_for: fromLocalInput(v), status: v ? "booked" : r.status });
                  }}
                >
                  <label>
                    <span className="sr-only">Confirmed date and time for {r.ref}</span>
                    <input type="datetime-local" name="at" defaultValue={toLocalInput(r.confirmed_for)} key={r.confirmed_for || "none"} />
                  </label>
                  <button type="submit">{r.confirmed_for ? "Change time" : "Book this time"}</button>
                </form>
                <button type="button" className="danger" onClick={() => void del(r)}>Delete</button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
