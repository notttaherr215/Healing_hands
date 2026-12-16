// Cloudflare Worker "healing-hands-reminders": a WhatsApp reminder the day before a booked visit.
//
//   scheduled  18:00 and 20:30 IST (wrangler.toml). Asks Supabase for tomorrow's booked visits whose
//              person ticked "Send me a WhatsApp reminder" (supabase/reminders.sql: reminders_claim),
//              sends the approved template through the WhatsApp Cloud API, and reports each result.
//   GET  /whatsapp   Meta's one-time webhook check (hub.verify_token).
//   POST /whatsapp   Meta webhook: a reply of STOP (or the "Stop reminders" button) switches reminders
//                    off for that number (reminders_opt_out) and confirms it in the chat.
//   POST /run        The same as the schedule, now. Needs the x-reminder-secret header. For testing.
//
// The message holds a date, a time and a place: never the person's name, the doctor's specialty, the
// reason for the visit or anything clinical. Nothing personal is logged, and answers carry status
// codes or counts only.
//
// Settings live on Cloudflare, not in this public repo (docs/REMINDERS.md):
//   SUPABASE_URL       plain text  https://<ref>.supabase.co
//   SUPABASE_KEY       plain text  the publishable key (public by design)
//   REMINDER_SECRET    secret      the same value as Vault secret reminder_secret in Supabase
//   WA_TOKEN           secret      permanent System User token with whatsapp_business_messaging
//   WA_PHONE_ID        plain text  the Phone number ID of the sending number (not the number itself)
//   WA_TEMPLATE        plain text  approved template name, default appointment_reminder
//   WA_LANGS           plain text  template languages that are approved, e.g. "en" or "en,hi"
//   WA_APP_SECRET      secret      Meta app secret, to check webhook signatures
//   WA_VERIFY_TOKEN    secret      any long random string, also typed into Meta's webhook settings
//   WA_API_VERSION     plain text  optional, default v23.0

const TZ = "Asia/Kolkata";
const LANG = { English: "en", Hindi: "hi", Urdu: "ur", Marathi: "mr", Gujarati: "gu" };
const STOP = /^(stop|stop reminders?|unsubscribe|band karo|बंद करो|बंद|روکیں)$/i;

async function same(a, b) {
  if (!a || !b) return false;
  const enc = new TextEncoder();
  const [x, y] = await Promise.all([crypto.subtle.digest("SHA-256", enc.encode(a)), crypto.subtle.digest("SHA-256", enc.encode(b))]);
  return crypto.subtle.timingSafeEqual(x, y);
}

async function rpc(env, fn, args) {
  const res = await fetch(`${String(env.SUPABASE_URL).replace(/\/+$/, "")}/rest/v1/rpc/${fn}`, {
    method: "POST",
    headers: { apikey: env.SUPABASE_KEY, "Content-Type": "application/json" },
    body: JSON.stringify({ p_secret: env.REMINDER_SECRET, ...args }),
  });
  if (!res.ok) throw new Error(`rpc ${fn} ${res.status}`);
  return res.json();
}

/** "Thursday 18 December" and "5:30 pm" in IST. */
export function when(iso) {
  const d = new Date(iso);
  const day = d.toLocaleDateString("en-IN", { timeZone: TZ, weekday: "long", day: "numeric", month: "long" }).replace(",", "");
  const time = d.toLocaleTimeString("en-IN", { timeZone: TZ, hour: "numeric", minute: "2-digit", hour12: true }).replace(/\s?([ap])\.?m\.?/i, (_, x) => ` ${x.toLowerCase()}m`);
  return { day, time };
}

/** What the message says for the place. No hint of what the visit is for. */
export function placeText(place) {
  if (/online/i.test(place)) return "Online (video call; we'll send the link)";
  if (/home visit/i.test(place)) return "Home visit";
  return place;
}

export function languageFor(language, langs) {
  const code = LANG[language] || "en";
  return langs.includes(code) ? code : langs[0] || "en";
}

/** The Cloud API body for one reminder. */
export function templateBody(env, r) {
  const langs = String(env.WA_LANGS || "en").split(",").map((s) => s.trim()).filter(Boolean);
  const { day, time } = when(r.at);
  return {
    messaging_product: "whatsapp",
    to: String(r.phone).replace(/\D/g, ""),
    type: "template",
    template: {
      name: env.WA_TEMPLATE || "appointment_reminder",
      language: { code: languageFor(r.language, langs) },
      components: [{ type: "body", parameters: [day, time, placeText(r.place)].map((text) => ({ type: "text", text })) }],
    },
  };
}

async function wa(env, body) {
  const v = env.WA_API_VERSION || "v23.0";
  return fetch(`https://graph.facebook.com/${v}/${env.WA_PHONE_ID}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.WA_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export async function run(env) {
  const due = await rpc(env, "reminders_claim", {});
  let sent = 0;
  let failed = 0;
  for (const r of Array.isArray(due) ? due : []) {
    let ok = false;
    try {
      const res = await wa(env, templateBody(env, r));
      ok = res.ok;
    } catch {
      ok = false;
    }
    if (ok) sent++;
    else failed++;
    try {
      await rpc(env, "reminders_report", { p_id: r.id, p_ok: ok });
    } catch {
      // The row stays "queued": staff see it on the admin page and can remind by hand.
    }
  }
  return { claimed: sent + failed, sent, failed };
}

async function signed(request, raw, env) {
  const sig = request.headers.get("x-hub-signature-256") || "";
  if (!env.WA_APP_SECRET || !sig.startsWith("sha256=")) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(env.WA_APP_SECRET), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = new Uint8Array(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(raw)));
  const hex = [...mac].map((b) => b.toString(16).padStart(2, "0")).join("");
  return same(hex, sig.slice(7));
}

/** Phone numbers (wa_id) in a webhook payload that asked to stop. */
export function stopsIn(payload) {
  const out = new Set();
  for (const entry of payload?.entry || []) {
    for (const change of entry?.changes || []) {
      for (const m of change?.value?.messages || []) {
        const text = m?.text?.body ?? m?.button?.text ?? m?.interactive?.button_reply?.title ?? "";
        if (m?.from && STOP.test(String(text).trim().replace(/[.!]+$/, ""))) out.add(String(m.from));
      }
    }
  }
  return [...out];
}

const worker = {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(run(env).catch(() => null));
  },

  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/whatsapp" && request.method === "GET") {
      const ok = url.searchParams.get("hub.mode") === "subscribe" && (await same(url.searchParams.get("hub.verify_token") || "", env.WA_VERIFY_TOKEN || ""));
      return ok ? new Response(url.searchParams.get("hub.challenge") || "", { status: 200 }) : new Response(null, { status: 403 });
    }

    if (url.pathname === "/whatsapp" && request.method === "POST") {
      const raw = await request.text();
      if (!(await signed(request, raw, env))) return new Response(null, { status: 401 });
      let payload = null;
      try {
        payload = JSON.parse(raw);
      } catch {
        return new Response(null, { status: 400 });
      }
      for (const from of stopsIn(payload)) {
        try {
          await rpc(env, "reminders_opt_out", { p_phone: from });
          // A reply inside the 24-hour window the person just opened: free, and plain text is allowed.
          await wa(env, { messaging_product: "whatsapp", to: from, type: "text", text: { body: "Done: you won't get any more appointment reminders from us. To book or change a visit, please call or WhatsApp +91 99209 80723." } });
        } catch {
          // Meta would retry the whole webhook on an error status; staff can still switch it off by hand.
        }
      }
      return new Response(null, { status: 200 });
    }

    if (url.pathname === "/run" && request.method === "POST") {
      if (!(await same(request.headers.get("x-reminder-secret") || "", env.REMINDER_SECRET || ""))) return new Response(null, { status: 401 });
      try {
        return Response.json(await run(env));
      } catch {
        return new Response(null, { status: 502 });
      }
    }

    return new Response(null, { status: 404 });
  },
};

export default worker;
