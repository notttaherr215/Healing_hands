// Talks to Supabase (Mumbai) with plain fetch, so the site needs no client library.
// Both values are public by design and are set as build-time variables in Cloudflare Pages:
//   NEXT_PUBLIC_SUPABASE_URL              e.g. https://abcd1234.supabase.co
//   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY  sb_publishable_...
// When they are missing, the booking form falls back to WhatsApp and email only.
// What the key can do is limited by supabase/booking.sql: the public can only call request_booking().

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";

export const bookingOnline = Boolean(url && key);

export type BookingRequest = {
  name: string;
  phone: string;
  contactBy: "Call" | "WhatsApp";
  forWhom: string;
  visit: string;
  place: string;
  days: string[];
  timePref: string;
  language: string;
  service: string | null;
};

export type StoredRequest = {
  id: string;
  ref: string;
  created_at: string;
  updated_at: string | null;
  name: string;
  phone: string;
  contact_by: string;
  for_whom: string;
  visit: string;
  place: string;
  days: string[];
  time_pref: string;
  language: string;
  service: string | null;
  status: Status;
};

export const statuses = ["new", "contacted", "booked", "closed"] as const;
export type Status = (typeof statuses)[number];

export class BookingError extends Error {
  constructor(public code: "too_many_for_phone" | "busy" | "invalid" | "network" | "auth" | "unknown", message?: string) {
    super(message || code);
  }
}

const headers = (token?: string): Record<string, string> => ({
  apikey: key,
  "Content-Type": "application/json",
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
});

async function call(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url + path, { ...init, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
  } catch {
    throw new BookingError("network");
  }
}

async function failure(res: Response): Promise<BookingError> {
  const body = await res.json().catch(() => ({}) as Record<string, string>);
  const msg = String(body.message || body.msg || body.error_description || body.error || "");
  if (res.status === 401 || res.status === 403) return new BookingError("auth", msg);
  if (/too_many_for_phone/.test(msg)) return new BookingError("too_many_for_phone");
  if (/busy/.test(msg)) return new BookingError("busy");
  if (res.status === 400 || /violates check constraint/.test(msg)) return new BookingError("invalid", msg);
  return new BookingError("unknown", msg);
}

/** Saves a request and returns its reference, e.g. "HH-4K7PZ". */
export async function sendBooking(r: BookingRequest): Promise<string> {
  const res = await call("/rest/v1/rpc/request_booking", {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({
      p_name: r.name,
      p_phone: r.phone,
      p_contact_by: r.contactBy,
      p_for_whom: r.forWhom,
      p_visit: r.visit,
      p_place: r.place,
      p_days: r.days,
      p_time_pref: r.timePref,
      p_language: r.language,
      p_service: r.service,
    }),
  });
  if (!res.ok) throw await failure(res);
  return String(await res.json());
}

// ---------------------------------------------------------------- clinic staff (admin page)

export type Session = { token: string; email: string; expiresAt: number };

/**
 * Emails a one-time sign-in link (no passwords). The link comes back to /admin/ with the session in the
 * URL fragment. create_user is false, so only staff accounts created in Supabase get a link.
 */
export async function sendSignInLink(email: string, redirectTo: string): Promise<void> {
  const res = await call(`/auth/v1/otp?redirect_to=${encodeURIComponent(redirectTo)}`, {
    method: "POST",
    headers: headers(),
    body: JSON.stringify({ email, create_user: false }),
  });
  if (res.status === 429) throw new BookingError("busy");
  // Unknown emails get the same answer as staff, so the page doesn't reveal who has an account.
  if (!res.ok && res.status >= 500) throw new BookingError("unknown");
}

/** Reads the session that a sign-in link puts in the URL fragment (#access_token=...). */
export function sessionFromHash(hash: string): Session | { error: string } | null {
  const p = new URLSearchParams(hash.replace(/^#/, ""));
  if (p.get("error")) return { error: p.get("error_description") || p.get("error") || "error" };
  const token = p.get("access_token");
  if (!token) return null;
  let email = "";
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    email = JSON.parse(atob(part)).email || "";
  } catch {
    /* the email is only shown on the page */
  }
  return { token, email, expiresAt: Date.now() + (Number(p.get("expires_in")) || 3600) * 1000 };
}

export async function signOut(s: Session): Promise<void> {
  await call("/auth/v1/logout", { method: "POST", headers: headers(s.token) }).catch(() => undefined);
}

export async function listRequests(s: Session): Promise<StoredRequest[]> {
  const res = await call("/rest/v1/booking_requests?select=*&order=created_at.desc&limit=500", { headers: headers(s.token) });
  if (!res.ok) throw await failure(res);
  return res.json();
}

export async function setStatus(s: Session, id: string, status: Status): Promise<void> {
  const res = await call(`/rest/v1/booking_requests?id=eq.${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { ...headers(s.token), Prefer: "return=minimal" },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) throw await failure(res);
}

export async function deleteRequest(s: Session, id: string): Promise<void> {
  const res = await call(`/rest/v1/booking_requests?id=eq.${encodeURIComponent(id)}`, {
    method: "DELETE",
    headers: { ...headers(s.token), Prefer: "return=minimal" },
  });
  if (!res.ok) throw await failure(res);
}
