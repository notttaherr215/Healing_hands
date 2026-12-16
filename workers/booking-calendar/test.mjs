// Offline test for the calendar Worker: fakes Supabase and Google, checks what would be sent.
// Run: node workers/booking-calendar/test.mjs
import assert from "node:assert/strict";
import { generateKeyPairSync, createVerify } from "node:crypto";
import worker, { eventId, eventBody } from "./index.js";

const { privateKey, publicKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const pem = privateKey.export({ type: "pkcs8", format: "pem" });

const env = {
  CALENDAR_SECRET: "s".repeat(64),
  GOOGLE_SA_EMAIL: "sync@example.iam.gserviceaccount.com",
  GOOGLE_SA_KEY: pem.replace(/\n/g, "\\n"), // pasted as one line, the way the JSON key file stores it
  CALENDAR_ID: "doctor@example.com",
  SUPABASE_URL: "https://demo.supabase.co/",
  SUPABASE_KEY: "sb_publishable_demo",
};

let state = { ref: "HH-AB12C", active: true, start: "2026-12-20T12:30:00Z", place: "Healing Hands Clinic, Mazgaon", initials: "A.R." };
let events = new Map(); // id -> { status, body }
const calls = [];

globalThis.fetch = async (url, init = {}) => {
  url = String(url);
  calls.push({ url, method: init.method || "GET" });
  if (url.startsWith("https://oauth2.googleapis.com/token")) {
    const jwt = new URLSearchParams(String(init.body)).get("assertion");
    const [h, c, s] = jwt.split(".");
    const ok = createVerify("RSA-SHA256").update(`${h}.${c}`).verify(publicKey, Buffer.from(s, "base64url"));
    assert.ok(ok, "JWT signature verifies");
    const claims = JSON.parse(Buffer.from(c, "base64url").toString());
    assert.equal(claims.iss, env.GOOGLE_SA_EMAIL);
    assert.equal(claims.scope, "https://www.googleapis.com/auth/calendar.events");
    return Response.json({ access_token: "tok", expires_in: 3600 });
  }
  if (url === "https://demo.supabase.co/rest/v1/rpc/calendar_entry") {
    const b = JSON.parse(init.body);
    assert.equal(init.headers.apikey, env.SUPABASE_KEY);
    assert.equal(b.p_secret, env.CALENDAR_SECRET);
    return Response.json(b.p_ref === state.ref ? state : null);
  }
  const m = url.match(/^https:\/\/www\.googleapis\.com\/calendar\/v3\/calendars\/([^/]+)\/events(?:\/([^?]+))?\?sendUpdates=none$/);
  assert.ok(m, `unexpected URL ${url}`);
  assert.equal(decodeURIComponent(m[1]), env.CALENDAR_ID);
  assert.equal(init.headers.Authorization, "Bearer tok");
  const id = m[2];
  if (init.method === "PUT") {
    if (!events.has(id)) return new Response(null, { status: 404 });
    events.set(id, { status: "confirmed", body: JSON.parse(init.body) });
    return Response.json({});
  }
  if (init.method === "POST") {
    const body = JSON.parse(init.body);
    if (events.has(body.id)) return new Response(null, { status: 409 });
    events.set(body.id, { status: "confirmed", body });
    return Response.json({});
  }
  if (init.method === "DELETE") {
    const e = events.get(id);
    if (!e) return new Response(null, { status: 404 });
    if (e.status === "cancelled") return new Response(null, { status: 410 });
    e.status = "cancelled";
    return new Response(null, { status: 204 });
  }
  throw new Error("unexpected call");
};

const call = (body, secret = env.CALENDAR_SECRET, e = env) =>
  worker.fetch(new Request("https://w.example/", { method: "POST", headers: { "x-calendar-secret": secret }, body: JSON.stringify(body) }), e);

// ids are valid Google event ids (0-9, a-v) and stable
const id = eventId("HH-AB12C");
assert.match(id, /^[0-9a-v]{5,1024}$/);
assert.equal(id, eventId("HH-AB12C"));

// refuses bad callers and bad input, without calling anyone
assert.equal((await worker.fetch(new Request("https://w.example/"), env)).status, 405);
assert.equal((await call({ ref: "HH-AB12C" }, "wrong")).status, 401);
assert.equal((await call({ ref: "x" })).status, 400);
assert.equal((await call({ ref: "HH-AB12C" }, env.CALENDAR_SECRET, { ...env, GOOGLE_SA_KEY: "" })).status, 503);
assert.equal(calls.length, 0);

// book: creates the event with only time, place, ref and initials
let res = await call({ ref: "HH-AB12C" });
assert.equal(res.status, 204);
let ev = events.get(id);
assert.equal(ev.body.id, id);
assert.equal(ev.body.summary, "Appointment HH-AB12C (A.R.)");
assert.equal(ev.body.location, "Healing Hands Clinic, Mazgaon");
assert.equal(ev.body.start.dateTime, "2026-12-20T12:30:00.000Z");
assert.equal(ev.body.end.dateTime, "2026-12-20T13:15:00.000Z");
assert.equal(ev.body.visibility, "private");
assert.ok(!JSON.stringify({ ...ev.body, id: "" }).match(/\+91|\d{10}|Myself|Asha/i));
assert.equal(await res.text(), "");

// move: updates the same event
state = { ...state, start: "2026-12-21T13:00:00Z" };
assert.equal((await call({ ref: "HH-AB12C" })).status, 204);
assert.equal(events.get(id).body.start.dateTime, "2026-12-21T13:00:00.000Z");
assert.equal(events.size, 1);

// cancel: removes it; a repeat is fine
state = { ref: "HH-AB12C", active: false };
assert.equal((await call({ ref: "HH-AB12C" })).status, 204);
assert.equal(events.get(id).status, "cancelled");
assert.equal((await call({ ref: "HH-AB12C" })).status, 204);

// a request that was never booked: nothing to remove
state = { ref: "HH-ZZ999", active: false };
assert.equal((await call({ ref: "HH-ZZ999" })).status, 204);

// Supabase says no (wrong secret there): 502, no Google write
state = { ref: "HH-OTHER", active: true };
const before = calls.length;
assert.equal((await call({ ref: "HH-AB12C" })).status, 502);
assert.ok(calls.slice(before).every((c) => !c.url.includes("/events")));

// the token is reused between calls
assert.equal(calls.filter((c) => c.url.includes("oauth2")).length, 1);

// visit length is bounded
assert.equal(eventBody({ ref: "HH-AB12C", start: "2026-12-20T12:30:00Z", place: "x", initials: "A." }, 60).end.dateTime, "2026-12-20T13:30:00.000Z");

console.log("calendar worker: all checks passed");
