// Talks to Supabase (Mumbai) with plain fetch, so the site needs no client library.
// Both values are public by design and are set as build-time variables in Cloudflare Pages:
//   NEXT_PUBLIC_SUPABASE_URL              e.g. https://abcd1234.supabase.co
//   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY  sb_publishable_...
// When they are missing, the booking form falls back to WhatsApp and email only.
// What the key can do is limited by supabase/booking.sql: the public can only call request_booking().
// The same checks run here (to help the person) and in request_booking() (to protect the data).

const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || "").replace(/\/+$/, "");
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";

export const bookingOnline = Boolean(url && key);

// WhatsApp reminders the day before a booked visit (supabase/reminders.sql, workers/reminders/).
// The form offers them only once the WhatsApp sender is set up: build variable
// NEXT_PUBLIC_WHATSAPP_REMINDERS=on in Cloudflare Pages (docs/REMINDERS.md).
export const remindersOn = bookingOnline && process.env.NEXT_PUBLIC_WHATSAPP_REMINDERS === "on";

export const timePrefs = ["Earlier in the session", "Later in the session", "Any time"] as const;
export const startPrefs = ["As soon as possible", "This week", "Next week", "I'm flexible"] as const;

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
  startPref: string | null;
  /** The person ticked "Send me a WhatsApp reminder the day before" (supabase/reminders.sql). */
  reminder: boolean;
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
  start_pref: string | null;
  confirmed_for: string | null;
  status: Status;
  reminder_ok: boolean;
  reminder_state: ReminderState | null;
  reminder_at: string | null;
  /** "clinic" when staff added it for someone who phoned or walked in (staff_add_booking). */
  source?: "online" | "clinic";
};

export type ReminderState = "queued" | "sent" | "failed" | "opted_out";

export const statuses = ["new", "contacted", "booked", "closed"] as const;
export type Status = (typeof statuses)[number];

type Code = "too_many_for_phone" | "busy" | "invalid_name" | "invalid_phone" | "invalid" | "network" | "auth" | "unknown";
export class BookingError extends Error {
  constructor(public code: Code, message?: string) {
    super(message || code);
  }
}

// ---------------------------------------------------------------- checks (mirror request_booking())

/** Tidies a name, or returns null if it can't be a person's name. Any script; no digits or links. */
export function cleanName(raw: string): string | null {
  const name = raw.trim().replace(/\s+/g, " ");
  if (name.length < 2 || name.length > 80) return null;
  if (/[0-9<>{}[\]@/\\:;=_|#$%^*~`"]/.test(name) || /(https?|www\.)/i.test(name)) return null;
  return name;
}

/** "+919820012345" for an Indian mobile or landline typed any usual way, "+447700900123" for "+44 …", else null. */
export function normalisePhone(raw: string): string | null {
  const s = raw.trim();
  if (!s || /[^0-9+ ()-]/.test(s)) return null;
  const d = s.replace(/\D/g, "");
  if (s.startsWith("+")) {
    if (d.startsWith("91") && !/^91\d{10}$/.test(d)) return null;
    return d.length >= 8 && d.length <= 15 ? "+" + d : null;
  }
  if (/^\d{10}$/.test(d)) return "+91" + d;
  if (/^0\d{10}$/.test(d)) return "+91" + d.slice(1);
  if (/^91[6-9]\d{9}$/.test(d)) return "+" + d;
  return null;
}

/** "+91 98200 12345" for showing a stored number. */
export function prettyPhone(p: string): string {
  const m = p.match(/^\+91(\d{5})(\d{5})$/);
  return m ? `+91 ${m[1]} ${m[2]}` : p;
}

// ---------------------------------------------------------------- the public call

async function call(path: string, init: RequestInit): Promise<Response> {
  try {
    return await fetch(url + path, { ...init, cache: "no-store", credentials: "omit", referrerPolicy: "no-referrer" });
  } catch {
    throw new BookingError("network");
  }
}

/** Saves a request and returns its reference, e.g. "HH-4K7PZ" (the existing one if it's a repeat). */
export async function sendBooking(r: BookingRequest): Promise<string> {
  const res = await call("/rest/v1/rpc/request_booking", {
    method: "POST",
    headers: { apikey: key, "Content-Type": "application/json" },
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
      p_start_pref: r.startPref,
      // Sent only when ticked, so the form keeps working against a database without reminders.sql.
      ...(r.reminder ? { p_reminder: true } : {}),
    }),
  });
  if (res.ok) return String(await res.json());
  const body = await res.json().catch(() => ({}) as Record<string, string>);
  const msg = String(body.message || body.error || "");
  for (const code of ["too_many_for_phone", "busy", "invalid_name", "invalid_phone"] as const) {
    if (msg.includes(code)) throw new BookingError(code);
  }
  if (res.status === 401 || res.status === 403) throw new BookingError("auth", msg);
  if (res.status === 400) throw new BookingError("invalid", msg);
  throw new BookingError("unknown", msg);
}
