// Cloudflare Worker "healing-hands-auth-mail": sends the admin sign-in emails from the clinic's own domain.
//
// Supabase Auth calls it through its Send Email hook (Authentication, Auth Hooks) instead of using its
// built-in mailer, which allows only 2 emails an hour. The Worker checks Supabase's signature, builds the
// sign-in link and sends it through Cloudflare Email Routing, the same way the new-request alerts go out.
// No other service and no new account are involved, and SPF, DKIM and DMARC stay as they are.
//
// Email Routing can only send to verified destination addresses, so a sign-in link can only ever reach
// a staff inbox that is also listed in the AUTH binding. A new staff member's address must be verified in
// Cloudflare (Email, Email Routing, Destination addresses) and added to that binding first.
//
// Settings live on Cloudflare, not in this public repo:
//   AUTH          send_email binding, allowed_destination_addresses = the staff inboxes
//   HOOK_SECRET   secret: the hook secret Supabase generates ("v1,whsec_..."); several may be given,
//                 separated by spaces, while one is being replaced
//   SUPABASE_URL  plain text: the project URL, e.g. https://xxxx.supabase.co
//   MAIL_FROM     plain text: sender on the zone, e.g. signin@healingahand.com
//
// Nothing is logged, and replies carry no addresses or links.

import { EmailMessage } from "cloudflare:email";

const TOLERANCE_SECONDS = 5 * 60;

const SUBJECTS = {
  magiclink: "Your sign-in link for the Healing Hands admin page",
  signup: "Confirm your email for the Healing Hands admin page",
  invite: "You have been invited to the Healing Hands admin page",
  recovery: "Reset your Healing Hands admin access",
  reauthentication: "Your Healing Hands verification code",
};

// Notices Supabase can send after a change. Staff accounts don't use them; acknowledge and send nothing.
const NOTICES = /_notification$/;

function fromBase64(s) {
  const bin = atob(s);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function toBase64(buf) {
  let bin = "";
  for (const b of new Uint8Array(buf)) bin += String.fromCharCode(b);
  return btoa(bin);
}

async function sameText(a, b) {
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([
    crypto.subtle.digest("SHA-256", enc.encode(a)),
    crypto.subtle.digest("SHA-256", enc.encode(b)),
  ]);
  return crypto.subtle.timingSafeEqual(x, y);
}

/** Standard Webhooks check, as Supabase signs hook calls. Returns true only for a fresh, valid signature. */
export async function verify(secrets, headers, body, now = Math.floor(Date.now() / 1000)) {
  const id = headers.get("webhook-id") || "";
  const ts = headers.get("webhook-timestamp") || "";
  const sigs = (headers.get("webhook-signature") || "").split(" ").filter(Boolean);
  if (!id || !/^\d+$/.test(ts) || !sigs.length) return false;
  if (Math.abs(now - Number(ts)) > TOLERANCE_SECONDS) return false;

  const keys = String(secrets || "")
    .split(" ")
    .map((s) => s.trim().replace(/^v1,/, "").replace(/^whsec_/, ""))
    .filter(Boolean);
  if (!keys.length) return false;

  const data = new TextEncoder().encode(`${id}.${ts}.${body}`);
  for (const k of keys) {
    let raw;
    try {
      raw = fromBase64(k);
    } catch {
      continue;
    }
    const key = await crypto.subtle.importKey("raw", raw, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const expected = "v1," + toBase64(await crypto.subtle.sign("HMAC", key, data));
    for (const s of sigs) if (await sameText(s, expected)) return true;
  }
  return false;
}

/** The plain-text email for one hook call, or null when nothing should be sent. */
export function compose(event, supabaseUrl, from) {
  const to = String(event?.user?.email || "").trim();
  const d = event?.email_data || {};
  const type = String(d.email_action_type || "");
  if (!to || !SUBJECTS[type]) return null;

  const lines = [];
  if (type === "reauthentication") {
    lines.push(`Your verification code is ${d.token}.`, "", "It works once and expires soon.");
  } else {
    const link = new URL("/auth/v1/verify", supabaseUrl);
    link.searchParams.set("token", String(d.token_hash || ""));
    link.searchParams.set("type", type);
    if (d.redirect_to) link.searchParams.set("redirect_to", String(d.redirect_to));
    lines.push(
      type === "magiclink" ? "Here is your link to sign in to the Healing Hands admin page:" : "Open this link to carry on:",
      "",
      link.toString(),
      "",
      "It works once and expires soon. Open it on the device where you asked for it.",
    );
  }
  lines.push(
    "",
    "If you didn't ask for this, ignore this email: nobody can sign in without it.",
    "",
    "Healing Hands Clinic, healingahand.com",
    "",
  );

  const domain = from.split("@")[1];
  const head = [
    `From: Healing Hands Clinic <${from}>`,
    `To: <${to}>`,
    `Subject: ${SUBJECTS[type]}`,
    `Date: ${new Date().toUTCString()}`,
    `Message-ID: <${crypto.randomUUID()}@${domain}>`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=utf-8",
    "Content-Transfer-Encoding: 8bit",
    "Auto-Submitted: auto-generated",
  ];
  return { to, raw: [...head, "", ...lines].join("\r\n") };
}

function reply(status, message) {
  // Supabase shows hook errors in the Auth logs. The message is fixed text: no address, link or token.
  if (status === 200) return new Response("{}", { status, headers: { "content-type": "application/json" } });
  return new Response(JSON.stringify({ error: { http_code: status, message } }), {
    status,
    headers: { "content-type": "application/json" },
  });
}

const worker = {
  async fetch(request, env) {
    if (request.method !== "POST") return reply(405, "method not allowed");
    const body = await request.text();
    if (body.length > 64 * 1024) return reply(413, "too large");
    if (!(await verify(env.HOOK_SECRET, request.headers, body))) return reply(401, "bad signature");

    let event;
    try {
      event = JSON.parse(body);
    } catch {
      return reply(400, "bad json");
    }
    const type = String(event?.email_data?.email_action_type || "");
    if (NOTICES.test(type)) return reply(200);
    if (!env.SUPABASE_URL || !env.MAIL_FROM) return reply(500, "worker not configured");

    const mail = compose(event, env.SUPABASE_URL, env.MAIL_FROM);
    if (!mail) return reply(400, "email type not handled");
    try {
      await env.AUTH.send(new EmailMessage(env.MAIL_FROM, mail.to, mail.raw));
    } catch {
      // Most often: the address is not a verified staff inbox in the AUTH binding.
      return reply(502, "email not sent");
    }
    return reply(200);
  },
};

export default worker;
