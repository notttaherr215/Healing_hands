// Cloudflare Worker "healing-hands-alerts": emails clinic staff when a new appointment request arrives.
//
// Supabase calls it from a database trigger (supabase/booking-alert.sql) with the request's reference
// and a shared secret. The email says only that a request came in, with its reference and a link to
// /admin/: no name, phone or anything else about the person, so an inbox or a phone's lock screen
// never shows patient details.
//
// Settings live on Cloudflare, not in this public repo:
//   ALERT        send_email binding, allowed_destination_addresses = the staff inboxes (each must be a
//                verified Email Routing destination address on the account)
//   ALERT_TO     secret: comma-separated staff inboxes to email
//   ALERT_SECRET secret: the same value as Vault secret booking_alert_secret in Supabase
//   ALERT_FROM   plain text: sender on the zone, e.g. bookings@healingahand.com

import { EmailMessage } from "cloudflare:email";

const REF = /^HH-[A-Z0-9]{4,8}$/;

async function sameSecret(a, b) {
  if (!a || !b) return false;
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  return crypto.subtle.timingSafeEqual(x, y);
}

function message(from, to, ref) {
  const lines = [
    `From: Healing Hands website <${from}>`,
    `To: <${to}>`,
    `Subject: New appointment request ${ref}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${from.split("@")[1]}>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: 7bit",
    "Auto-Submitted: auto-generated",
    "",
    `A new appointment request (${ref}) came in through the website.`,
    "",
    "Open https://healingahand.com/admin/ to see it and reply.",
    "",
    "This email leaves out the person's details on purpose. They are only on the admin page.",
    "",
  ];
  return lines.join("\r\n");
}

const worker = {
  async fetch(request, env) {
    if (request.method !== "POST") return new Response(null, { status: 405 });
    if (!(await sameSecret(request.headers.get("x-alert-secret") || "", env.ALERT_SECRET || ""))) {
      return new Response(null, { status: 401 });
    }
    let ref = "";
    try {
      ref = String((await request.json()).ref || "");
    } catch {
      return new Response(null, { status: 400 });
    }
    if (!REF.test(ref)) return new Response(null, { status: 400 });

    const from = env.ALERT_FROM || "bookings@healingahand.com";
    const to = String(env.ALERT_TO || "").split(",").map((s) => s.trim()).filter(Boolean);
    // Nothing about the request is logged. A failure says only what went wrong, for the database's
    // short-lived pg_net response log; the admin page still shows the request either way.
    const failures = [];
    for (const addr of to) {
      try {
        await env.ALERT.send(new EmailMessage(from, addr, message(from, addr, ref)));
      } catch (e) {
        failures.push(String((e && e.message) || e).slice(0, 200));
      }
    }
    if (!to.length) return new Response("no recipients", { status: 500 });
    return failures.length ? new Response(failures.join("\n"), { status: 502 }) : new Response(null, { status: 204 });
  },
};

export default worker;
