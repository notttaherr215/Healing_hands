"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  BookingError, bookingOnline, deleteRequest, listRequests, sendSignInLink, sessionFromHash, setStatus, signOut, statuses,
  type Session, type Status, type StoredRequest,
} from "@/lib/booking";
import { keepRequestsDays } from "@/content/booking";

// The sign-in lasts for this browser tab only (sessionStorage) and expires after an hour.
const KEY = "hh-admin";
const labels: Record<Status, string> = { new: "New", contacted: "Contacted", booked: "Booked", closed: "Closed" };

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });
const waNumber = (phone: string) => {
  const d = phone.replace(/\D/g, "");
  return d.length === 10 ? "91" + d : d.replace(/^0+/, "");
};

function loadSession(): Session | null {
  try {
    const s = JSON.parse(sessionStorage.getItem(KEY) || "null") as Session | null;
    return s && s.expiresAt > Date.now() + 60_000 ? s : null;
  } catch {
    return null;
  }
}

export function AdminRequests() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [rows, setRows] = useState<StoredRequest[] | null>(null);
  const [tab, setTab] = useState<Status>("new");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [linkSent, setLinkSent] = useState("");

  useEffect(() => {
    // Read the saved sign-in after the first render, so server and browser HTML match.
    // A sign-in link lands here with the session in the URL fragment. Save it, then wipe it from the
    // address bar so the token isn't left in history or shared by accident.
    const fromLink = sessionFromHash(window.location.hash);
    if (fromLink) history.replaceState(null, "", window.location.pathname);
    if (fromLink && "token" in fromLink) sessionStorage.setItem(KEY, JSON.stringify(fromLink));
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (fromLink && "error" in fromLink) setError("That sign-in link has expired or was already used. Please ask for a new one.");
    setSession(loadSession());
    setReady(true);
  }, []);

  const end = useCallback((msg = "") => {
    sessionStorage.removeItem(KEY);
    setSession(null);
    setRows(null);
    setError(msg);
  }, []);

  const handle = useCallback((err: unknown) => {
    if (err instanceof BookingError && err.code === "auth") end("Your sign-in has expired. Please sign in again.");
    else setError(err instanceof BookingError && err.code === "network" ? "Couldn't reach the server. Check the connection." : "Something went wrong. Please try again.");
  }, [end]);

  const refresh = useCallback(async (s: Session) => {
    setBusy(true);
    try {
      setRows(await listRequests(s));
      setError("");
    } catch (err) {
      handle(err);
    } finally {
      setBusy(false);
    }
  }, [handle]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (session) void refresh(session);
  }, [session, refresh]);

  if (!bookingOnline) {
    return <p className="note">Online booking is not switched on yet. See docs/BOOKING.md in the website code.</p>;
  }
  if (!ready) return null;

  async function onSignIn(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "").trim();
    if (!email) return;
    setBusy(true);
    try {
      await sendSignInLink(email, `${window.location.origin}/admin/`);
      setError("");
      setLinkSent(email);
    } catch (err) {
      setError(err instanceof BookingError && err.code === "busy" ? "Too many links asked for. Please wait a few minutes." : "Couldn't send the link. Check the connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (!session) {
    if (linkSent) {
      return (
        <div className="form" role="status" style={{ maxWidth: 520 }}>
          <p style={{ margin: 0 }}>
            If <b>{linkSent}</b> is a clinic staff account, a sign-in link is on its way. Open it on this device. It works once
            and expires after an hour.
          </p>
          <div className="btns">
            <button type="button" className="btn btn-ghost" onClick={() => setLinkSent("")}>Use a different email</button>
          </div>
        </div>
      );
    }
    return (
      <form className="form" onSubmit={onSignIn} style={{ maxWidth: 460 }}>
        <label>
          Staff email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <p className="hint" style={{ margin: 0 }}>We&apos;ll email you a one-time sign-in link. No password needed.</p>
        {error && <p className="err" role="alert">{error}</p>}
        <div className="btns">
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Sending…" : "Email me a sign-in link"}</button>
        </div>
      </form>
    );
  }

  async function change(id: string, status: Status) {
    if (!session) return;
    try {
      await setStatus(session, id, status);
      setRows((r) => r?.map((x) => (x.id === id ? { ...x, status } : x)) ?? r);
    } catch (err) {
      handle(err);
    }
  }

  async function remove(r: StoredRequest) {
    if (!session || !window.confirm(`Delete request ${r.ref} from ${r.name}? This can't be undone.`)) return;
    try {
      await deleteRequest(session, r.id);
      setRows((rs) => rs?.filter((x) => x.id !== r.id) ?? rs);
    } catch (err) {
      handle(err);
    }
  }

  const counts = Object.fromEntries(statuses.map((s) => [s, rows?.filter((r) => r.status === s).length ?? 0])) as Record<Status, number>;
  const shown = rows?.filter((r) => r.status === tab) ?? [];

  return (
    <div>
      <div className="admin-bar">
        <div className="admin-tabs" role="group" aria-label="Show requests">
          {statuses.map((s) => (
            <button key={s} type="button" aria-pressed={tab === s} onClick={() => setTab(s)}>
              {labels[s]} ({counts[s]})
            </button>
          ))}
        </div>
        <div className="admin-tabs">
          <button type="button" onClick={() => refresh(session)} disabled={busy}>{busy ? "Loading…" : "Refresh"}</button>
          <button type="button" onClick={() => { void signOut(session); end(); }}>Sign out</button>
        </div>
      </div>
      <p className="note" style={{ marginTop: 0 }}>
        Signed in as {session.email}. Requests are deleted automatically after {keepRequestsDays} days. Keep clinical notes in the
        patient record, never here.
      </p>
      {error && <p className="err" role="alert">{error}</p>}
      {rows && shown.length === 0 && <p className="admin-empty">Nothing here.</p>}
      <ul className="admin-list">
        {shown.map((r) => {
          const hello = `Hello ${r.name}, this is Healing Hands about your appointment request ${r.ref}.`;
          return (
            <li key={r.id} className="admin-item">
              <header>
                <h3>{r.name} <span className="when">· {r.ref}</span></h3>
                <span className="when">{when(r.created_at)}</span>
              </header>
              <dl>
                <dt>Phone</dt><dd>{r.phone} (prefers {r.contact_by})</dd>
                <dt>For</dt><dd>{r.for_whom}, {r.visit.toLowerCase()}</dd>
                <dt>Where</dt><dd>{r.place}</dd>
                <dt>Days</dt><dd>{r.days.length ? r.days.join(", ") : "Any"}; {r.time_pref.toLowerCase()}</dd>
                <dt>Language</dt><dd>{r.language}</dd>
                {r.service && (<><dt>Service</dt><dd>{r.service}</dd></>)}
              </dl>
              <div className="acts">
                <a href={`tel:${r.phone.replace(/[^\d+]/g, "")}`}>Call</a>
                <a href={`https://wa.me/${waNumber(r.phone)}?text=${encodeURIComponent(hello)}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                <label>
                  <span className="sr-only">Status of {r.ref}</span>
                  <select value={r.status} onChange={(e) => change(r.id, e.target.value as Status)}>
                    {statuses.map((s) => <option key={s} value={s}>{labels[s]}</option>)}
                  </select>
                </label>
                <button type="button" className="danger" onClick={() => remove(r)}>Delete</button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
