"use client";

import Link from "next/link";
import { createContext, useContext, useState, type FormEvent, type ReactNode } from "react";
import { adminNav } from "@/content/admin";
import { AdminAuthError, adminOnline, sendSignInLink, useAdminSession, type AdminSession } from "@/lib/admin-session";

// Every /admin/ page renders inside this: sign-in gate (emailed one-time link), tabs, signed-in line and
// sign out. Children only render when signed in; they read the session with useStaffSession() and call
// Supabase with adminFetch() (src/lib/admin-session.ts, or import everything from "@/lib/admin-auth").
//   <AdminShell current="requests"><AdminRequests /></AdminShell>     (works from a server page)

const SessionContext = createContext<AdminSession | null>(null);
/** The signed-in staff session, inside <AdminShell>. */
export function useStaffSession(): AdminSession {
  const s = useContext(SessionContext);
  if (!s) throw new Error("useStaffSession() must be used inside <AdminShell>");
  return s;
}

export function AdminNav({ current }: { current: string }) {
  if (adminNav.length < 2) return null;
  return (
    <nav className="admin-nav" aria-label="Admin sections">
      {adminNav.map((t) => (
        <Link key={t.id} href={t.href} aria-current={t.id === current ? "page" : undefined}>{t.label}</Link>
      ))}
    </nav>
  );
}

function SignIn({ linkError }: { linkError: string | null }) {
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState("");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const email = String(new FormData(e.currentTarget).get("email") || "").trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setError("Please enter a valid email address.");
    setBusy(true);
    try {
      await sendSignInLink(email);
      setError("");
      setSent(email);
    } catch (err) {
      setError(err instanceof AdminAuthError && err.code === "busy"
        ? "Too many sign-in emails in the last hour (the free email service allows only a few). Please try again a little later."
        : "Couldn't send the link. Check the connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="form" role="status" style={{ maxWidth: 520 }}>
        <p style={{ margin: 0 }}>
          If <b>{sent}</b> is a clinic staff account, a sign-in link is on its way from Supabase. Open it on <b>this device</b>.
          It works once. After that you stay signed in here until you sign out.
        </p>
        <p className="hint" style={{ margin: 0 }}>Not there in a minute? Check spam or promotions.</p>
        <div className="btns">
          <button type="button" className="btn btn-ghost" onClick={() => setSent("")}>Use a different email</button>
        </div>
      </div>
    );
  }
  return (
    <form className="form" onSubmit={onSubmit} noValidate style={{ maxWidth: 460 }}>
      <label>
        Staff email
        <input name="email" type="email" autoComplete="email" inputMode="email" required />
      </label>
      <p className="hint" style={{ margin: 0 }}>We&apos;ll email you a one-time sign-in link. No password needed.</p>
      {(error || linkError) && <p className="err" role="alert">{error || linkError}</p>}
      <div className="btns">
        <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Sending…" : "Email me a sign-in link"}</button>
      </div>
    </form>
  );
}

export function AdminShell({ current, idleMinutes, children }: {
  current: string;
  /** Sign out after this many minutes without activity (default 120). Use less for clinical records. */
  idleMinutes?: number;
  children: ReactNode;
}) {
  const { session, ready, linkError, signOut } = useAdminSession(idleMinutes);
  if (!adminOnline) return <p className="note">Online booking is not switched on in this build. See docs/BOOKING.md.</p>;
  if (!ready) return <p className="note" aria-busy="true">Loading…</p>;
  if (!session) return <SignIn linkError={linkError} />;
  return (
    <div className="admin">
      <div className="admin-top">
        <AdminNav current={current} />
        <p className="note admin-who">
          Signed in as {session.email || "staff"} ·{" "}
          <button type="button" className="linkish" onClick={() => void signOut()}>Sign out</button>
        </p>
      </div>
      <SessionContext.Provider value={session}>{children}</SessionContext.Provider>
    </div>
  );
}

function GateBody({ children }: { children: (session: AdminSession) => ReactNode }) {
  const session = useStaffSession();
  return <>{children(session)}</>;
}

/** The same gate and shell for client pages that want the session handed to them:
 *  <AdminGate current="patients" idleMinutes={15}>{(s) => <Patients session={s} />}</AdminGate> */
export function AdminGate({ current = "", idleMinutes, children }: {
  current?: string;
  idleMinutes?: number;
  children: (session: AdminSession) => ReactNode;
}) {
  return (
    <AdminShell current={current} idleMinutes={idleMinutes}>
      <GateBody>{children}</GateBody>
    </AdminShell>
  );
}
