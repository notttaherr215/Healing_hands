"use client";

// Staff sign-in for every /admin/ page: one emailed link, then the session is kept on this device and
// refreshed automatically (Supabase refresh tokens), so staff stay signed in for weeks instead of an
// hour. Sign out clears it. Shared by the booking requests page and the clinic records pages.
// Pages import from "@/lib/admin-auth", which re-exports this file and the shell components.
//
//   const { session, ready, signOut } = useAdminSession();
//   const res = await adminFetch("/rest/v1/booking_requests?select=*");   // apikey + fresh token
//   <AdminShell current="requests"><Page /></AdminShell>                // src/components/AdminShell.tsx

import { useEffect, useState } from "react";

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
export const adminOnline = Boolean(url && key);

const STORE = "hh-admin-v2";
const ACTIVE = "hh-admin-active";
const EVENT = "hh-admin-session";

// Limits on a remembered sign-in. After MAX_DAYS a new emailed link is needed whatever happens, and a
// page signs out after its idle time without a tap or key press (AdminShell idleMinutes; the clinical
// records pages use a shorter one). Nothing here is ever written to the console.
const MAX_DAYS = 7;
export const DEFAULT_IDLE_MINUTES = 120;

export type AdminSession = { token: string; refreshToken: string; email: string; expiresAt: number; signedInAt: number };

export class AdminAuthError extends Error {
  constructor(public code: "auth" | "network" | "busy" | "server", message?: string) {
    super(message || code);
  }
}

function emailFromToken(token: string): string {
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(part)).email || "";
  } catch {
    return "";
  }
}

function read(): AdminSession | null {
  try {
    const s = JSON.parse(localStorage.getItem(STORE) || "null") as AdminSession | null;
    if (!s || !s.token || !s.refreshToken) return null;
    if (!s.signedInAt || Date.now() - s.signedInAt > MAX_DAYS * 86400_000) {
      localStorage.removeItem(STORE);
      return null;
    }
    return s;
  } catch {
    return null;
  }
}

function write(s: AdminSession | null) {
  if (s) localStorage.setItem(STORE, JSON.stringify(s));
  else {
    localStorage.removeItem(STORE);
    localStorage.removeItem(ACTIVE);
  }
  // Older one-hour sessions from the first version of the page.
  sessionStorage.removeItem("hh-admin");
  window.dispatchEvent(new Event(EVENT));
}

async function call(path: string, init: RequestInit = {}): Promise<Response> {
  try {
    return await fetch(url + path, { ...init, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
  } catch {
    throw new AdminAuthError("network");
  }
}

const jsonHeaders = (token?: string): Record<string, string> => ({
  apikey: key,
  "Content-Type": "application/json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

let refreshing: Promise<AdminSession | null> | null = null;

async function refresh(s: AdminSession): Promise<AdminSession | null> {
  const res = await call("/auth/v1/token?grant_type=refresh_token", {
    method: "POST",
    headers: jsonHeaders(),
    body: JSON.stringify({ refresh_token: s.refreshToken }),
  });
  if (res.status === 400 || res.status === 401 || res.status === 403) {
    // Another tab may have just rotated the token: use what it stored, if it is newer.
    const latest = read();
    if (latest && latest.refreshToken !== s.refreshToken) return latest;
    write(null);
    return null;
  }
  if (!res.ok) throw new AdminAuthError("server");
  const b = await res.json();
  const next: AdminSession = {
    token: b.access_token,
    refreshToken: b.refresh_token,
    email: b.user?.email || emailFromToken(b.access_token) || s.email,
    expiresAt: Date.now() + (Number(b.expires_in) || 3600) * 1000,
    signedInAt: s.signedInAt,
  };
  write(next);
  return next;
}

/** The current session, refreshed first if it expires within two minutes. Null when signed out. */
export async function getSession(): Promise<AdminSession | null> {
  if (!adminOnline) return null;
  const s = read();
  if (!s) return null;
  if (s.expiresAt > Date.now() + 120_000) return s;
  refreshing ??= refresh(s).finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/** fetch() to Supabase with the apikey and a fresh staff token. Throws AdminAuthError("auth") when signed out. */
export async function adminFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const s = await getSession();
  if (!s) throw new AdminAuthError("auth");
  // The page's own headers (for example Prefer: return=representation) win over the defaults.
  const headers = new Headers(jsonHeaders(s.token));
  new Headers(init.headers).forEach((value, name) => headers.set(name, value));
  const res = await call(path, { ...init, headers });
  if (res.status === 401) {
    write(null);
    throw new AdminAuthError("auth");
  }
  return res;
}

/** Emails a one-time sign-in link to a staff account (create_user is false: only existing staff get one). */
export async function sendSignInLink(email: string): Promise<void> {
  // Always /admin/: it is the address allowed in Supabase (Auth > URL Configuration). The session is
  // shared by every admin page, so the person can go on to any of them from there.
  const redirectTo = `${window.location.origin}/admin/`;
  const res = await call(`/auth/v1/otp?redirect_to=${encodeURIComponent(redirectTo)}`, {
    method: "POST",
    headers: jsonHeaders(),
    body: JSON.stringify({ email, create_user: false }),
  });
  if (res.status === 429) throw new AdminAuthError("busy");
  // Unknown emails get the same answer as staff, so the page doesn't reveal who has an account.
  if (res.status >= 500) throw new AdminAuthError("server");
}

/**
 * Called once on page load: a sign-in link lands with the session in the URL fragment. Saves it and
 * wipes it from the address bar. Returns an error message if the link was bad, else null.
 */
export function takeSessionFromLink(): string | null {
  const hash = window.location.hash;
  if (!hash || !/access_token|error/.test(hash)) return null;
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  history.replaceState(null, "", window.location.pathname + window.location.search);
  if (p.get("error")) return "That sign-in link has expired or was already used. Please ask for a new one.";
  const token = p.get("access_token");
  const refreshToken = p.get("refresh_token");
  if (!token || !refreshToken) return null;
  write({ token, refreshToken, email: emailFromToken(token), expiresAt: Date.now() + (Number(p.get("expires_in")) || 3600) * 1000, signedInAt: Date.now() });
  touch(true);
  return null;
}

let lastTouch = 0;
/** Records activity (throttled), shared by every tab. */
function touch(force = false) {
  const now = Date.now();
  if (!force && now - lastTouch < 15_000) return;
  lastTouch = now;
  localStorage.setItem(ACTIVE, String(now));
}
function idleFor(): number {
  return Date.now() - (Number(localStorage.getItem(ACTIVE)) || 0);
}

export async function signOut(): Promise<void> {
  const s = read();
  write(null);
  if (s) await call("/auth/v1/logout?scope=local", { method: "POST", headers: jsonHeaders(s.token) }).catch(() => undefined);
}

/**
 * React hook: the session (refreshed on load), whether it has been read yet, and a link error if any.
 * Signs out after `idleMinutes` without a tap, click or key press on any admin tab.
 */
export function useAdminSession(idleMinutes = DEFAULT_IDLE_MINUTES) {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [ready, setReady] = useState(false);
  const [linkError, setLinkError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const err = takeSessionFromLink();
    const load = () =>
      getSession()
        .catch(() => read())
        .then((s) => {
          if (!alive) return;
          setSession(s);
          setReady(true);
        });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (err) setLinkError(err);
    const idleOut = () => {
      if (read() && idleFor() > idleMinutes * 60_000) void signOut();
    };
    idleOut();
    void load();
    const onActivity = () => read() && touch();
    const activity = ["pointerdown", "keydown", "scroll"] as const;
    activity.forEach((t) => window.addEventListener(t, onActivity, { passive: true }));
    const idleTimer = window.setInterval(idleOut, 30_000);
    const onChange = () => setSession(read());
    window.addEventListener(EVENT, onChange);
    // Another tab signed in or out.
    const onStorage = (e: StorageEvent) => e.key === STORE && onChange();
    window.addEventListener("storage", onStorage);
    return () => {
      alive = false;
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onStorage);
      activity.forEach((t) => window.removeEventListener(t, onActivity));
      window.clearInterval(idleTimer);
    };
  }, [idleMinutes]);

  return { session, ready, linkError, signOut };
}
