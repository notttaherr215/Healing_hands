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
    // Nothing is logged and no error text is returned (it could name an inbox). The status alone tells
    // the database's short-lived pg_net log whether every email went: 204 all sent, 207 some failed,
    // 502 none sent, 500 no recipients set. The admin page shows the request either way.
    if (!to.length) return new Response(null, { status: 500 });
    let sent = 0;
    for (const addr of to) {
      try {
        await env.ALERT.send(new EmailMessage(from, addr, message(from, addr, ref)));
        sent++;
      } catch {
        // counted below
      }
    }
    return new Response(null, { status: sent === to.length ? 204 : sent ? 207 : 502 });
  },
};

export default worker;
