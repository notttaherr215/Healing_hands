// Cloudflare Worker "healing-hands-calendar": keeps booked appointments in Dr Adnan's Google Calendar.
//
// Supabase calls it from a database trigger (supabase/booking-calendar.sql) with a request's reference
// and a shared secret, whenever staff book, move, close or delete a request. The Worker then reads the
// current state from calendar_entry() and adds, moves or removes one event. It always applies the
// latest state, so retries and out-of-order calls are harmless.
//
// The event holds only the time, the place, the reference and the person's initials. No name, phone or
// anything else. Nothing is logged and no error text is returned.
//
// Settings live on Cloudflare, not in this public repo (docs/CALENDAR.md has the steps):
//   CALENDAR_SECRET  secret: same value as Vault secret booking_calendar_secret in Supabase
//   GOOGLE_SA_EMAIL  secret: the service account's email (…@….iam.gserviceaccount.com)
//   GOOGLE_SA_KEY    secret: the service account's private key (the "private_key" PEM from its JSON key)
//   CALENDAR_ID      secret: the calendar to write to (Dr Adnan's Gmail address, shared with the account)
//   SUPABASE_URL     plain text: https://<ref>.supabase.co
//   SUPABASE_KEY     plain text: the publishable key (sb_publishable_…), safe to be public
//   VISIT_MINUTES    plain text, optional: length of the calendar block, default 45

const REF = /^HH-[A-Z0-9]{4,8}$/;
const SCOPE = "https://www.googleapis.com/auth/calendar.events";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const API = "https://www.googleapis.com/calendar/v3";

async function sameSecret(a, b) {
  if (!a || !b) return false;
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  const p = new Uint8Array(x);
  const q = new Uint8Array(y);
  if (crypto.subtle.timingSafeEqual) return crypto.subtle.timingSafeEqual(p, q);
  let diff = 0;
  for (let i = 0; i < p.length; i++) diff |= p[i] ^ q[i];
  return diff === 0;
}

// Google event ids may use only 0-9 and a-v, 5 to 1024 characters. Hex of the reference fits and is
// the same every time, so one booking is always one event.
export function eventId(ref) {
  return "hh" + [...new TextEncoder().encode(ref)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

const b64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const b64urlText = (s) => b64url(new TextEncoder().encode(s));

let cached = { token: "", until: 0, who: "" };

async function googleToken(env) {
  const now = Math.floor(Date.now() / 1000);
  if (cached.token && cached.who === env.GOOGLE_SA_EMAIL && cached.until > now + 60) return cached.token;
  const pem = String(env.GOOGLE_SA_KEY).replace(/\\n/g, "\n");
  const body = pem.replace(/-----(BEGIN|END) PRIVATE KEY-----/g, "").replace(/\s+/g, "");
  const der = Uint8Array.from(atob(body), (c) => c.charCodeAt(0));
  const key = await crypto.subtle.importKey("pkcs8", der, { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const head = b64urlText(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = b64urlText(JSON.stringify({ iss: env.GOOGLE_SA_EMAIL, scope: SCOPE, aud: TOKEN_URL, iat: now, exp: now + 3600 }));
  const sig = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", key, new TextEncoder().encode(`${head}.${claims}`));
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${head}.${claims}.${b64url(sig)}` }),
  });
  if (!res.ok) throw new Error("token");
  const data = await res.json();
  cached = { token: data.access_token, until: now + Number(data.expires_in || 3600), who: env.GOOGLE_SA_EMAIL };
  return cached.token;
}

async function currentState(env, ref) {
  const res = await fetch(`${String(env.SUPABASE_URL).replace(/\/+$/, "")}/rest/v1/rpc/calendar_entry`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: env.SUPABASE_KEY, Authorization: `Bearer ${env.SUPABASE_KEY}` },
    body: JSON.stringify({ p_ref: ref, p_secret: env.CALENDAR_SECRET }),
  });
  if (!res.ok) throw new Error("state");
  const state = await res.json();
  if (!state || state.ref !== ref) throw new Error("state");
  return state;
}

export function eventBody(state, minutes) {
  const start = new Date(state.start);
  const end = new Date(start.getTime() + minutes * 60000);
  return {
    summary: `Appointment ${state.ref} (${state.initials})`,
    location: state.place,
    description:
      "Booked on the Healing Hands admin page. Name and phone are on https://healingahand.com/admin/ " +
      "(sign in). This entry keeps only the reference and initials on purpose.",
    start: { dateTime: start.toISOString(), timeZone: "Asia/Kolkata" },
    end: { dateTime: end.toISOString(), timeZone: "Asia/Kolkata" },
    status: "confirmed",
    transparency: "opaque",
    visibility: "private",
    extendedProperties: { private: { healingHandsRef: state.ref } },
  };
}

async function sync(env, ref) {
  const state = await currentState(env, ref);
  const token = await googleToken(env);
  const id = eventId(ref);
  const base = `${API}/calendars/${encodeURIComponent(env.CALENDAR_ID)}/events`;
  const auth = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

  if (!state.active) {
    const res = await fetch(`${base}/${id}?sendUpdates=none`, { method: "DELETE", headers: auth });
    // 404 never existed, 410 already removed: both mean the calendar is right.
    if (res.ok || res.status === 404 || res.status === 410) return 204;
    return 502;
  }

  const minutes = Math.min(480, Math.max(10, Number(env.VISIT_MINUTES) || 45));
  const body = eventBody(state, minutes);
  // Update first (also brings back an event that was removed earlier); create it if it never existed.
  let res = await fetch(`${base}/${id}?sendUpdates=none`, { method: "PUT", headers: auth, body: JSON.stringify(body) });
  if (res.status === 404 || res.status === 410) {
    res = await fetch(`${base}?sendUpdates=none`, { method: "POST", headers: auth, body: JSON.stringify({ ...body, id }) });
    if (res.status === 409) {
      res = await fetch(`${base}/${id}?sendUpdates=none`, { method: "PUT", headers: auth, body: JSON.stringify(body) });
    }
  }
  return res.ok ? 204 : 502;
}

const worker = {
  async fetch(request, env) {
    if (request.method !== "POST") return new Response(null, { status: 405 });
    if (!(await sameSecret(request.headers.get("x-calendar-secret") || "", env.CALENDAR_SECRET || ""))) {
      return new Response(null, { status: 401 });
    }
    let ref = "";
    try {
      ref = String((await request.json()).ref || "");
    } catch {
      return new Response(null, { status: 400 });
    }
    if (!REF.test(ref)) return new Response(null, { status: 400 });
    if (!env.GOOGLE_SA_EMAIL || !env.GOOGLE_SA_KEY || !env.CALENDAR_ID || !env.SUPABASE_URL || !env.SUPABASE_KEY) {
      return new Response(null, { status: 503 });
    }
    // Status codes only, for the database's short-lived pg_net log: 204 calendar matches the booking,
    // 502 Google or Supabase refused, 503 the Worker is not set up yet.
    try {
      return new Response(null, { status: await sync(env, ref) });
    } catch {
      return new Response(null, { status: 502 });
    }
  },
};

export default worker;
