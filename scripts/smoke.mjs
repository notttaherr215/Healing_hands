// Browser smoke test of the built site (out/), served with the real production headers from
// out/_headers (CSP included). Fails on: console errors, CSP violations, sideways scrolling on a
// phone, serious or critical accessibility issues (axe-core), or a broken booking form.
//   npm i --prefix /tmp/e2e playwright@1.63.0 axe-core@4.14.1 && npx --prefix /tmp/e2e playwright install --with-deps chromium
//   NODE_PATH=/tmp/e2e/node_modules node scripts/smoke.mjs out
import { createServer } from "node:http";
import { createReadStream, existsSync, readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { extname, join } from "node:path";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const axeSource = readFileSync(require.resolve("axe-core/axe.min.js"), "utf8");

const root = process.argv[2] || "out";

// Headers from the "/*" block of _headers, as Cloudflare Pages would send them.
const headers = {};
let inAll = false;
for (const line of readFileSync(join(root, "_headers"), "utf8").split("\n")) {
  if (/^\S/.test(line) && !line.startsWith("#")) { inAll = line.trim() === "/*"; continue; }
  const m = line.match(/^\s+([A-Za-z-]+):\s*(.*)$/);
  if (inAll && m) headers[m[1]] = m[2];
}
// The local server is plain http, so do not upgrade requests to https.
headers["Content-Security-Policy"] = (headers["Content-Security-Policy"] || "").replace(/;\s*upgrade-insecure-requests/, "");

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".webp": "image/webp", ".woff2": "font/woff2", ".txt": "text/plain", ".svg": "image/svg+xml", ".png": "image/png", ".ico": "image/x-icon", ".xml": "application/xml", ".webmanifest": "application/manifest+json" };
const server = createServer((req, res) => {
  let file = join(root, decodeURIComponent(req.url.split("?")[0]));
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  if (!existsSync(file)) { res.writeHead(404); return res.end("not found"); }
  for (const [k, v] of Object.entries(headers)) res.setHeader(k, v);
  res.setHeader("Content-Type", types[extname(file)] || "application/octet-stream");
  createReadStream(file).pipe(res);
}).listen(0);
const base = `http://localhost:${server.address().port}`;

const sitemap = readFileSync(join(root, "sitemap.xml"), "utf8");
const paths = [...sitemap.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
// Pages left out of the sitemap on purpose, checked all the same.
paths.push("/admin/");
const problems = [];

const browser = await chromium.launch();
for (const vp of [{ name: "desktop", width: 1280, height: 900 }, { name: "phone", width: 390, height: 844 }]) {
  const context = await browser.newContext({ viewport: vp, reducedMotion: "reduce" });
  await context.addInitScript(() => {
    window.__csp = [];
    document.addEventListener("securitypolicyviolation", (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  for (const path of paths) {
    const page = await context.newPage();
    const errors = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text().slice(0, 200)));
    page.on("pageerror", (e) => errors.push(e.message.slice(0, 200)));
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { scrollTo(0, y); await new Promise((r) => setTimeout(r, 25)); } });
    const where = `${vp.name} ${path}`;
    errors.forEach((e) => problems.push(`${where}: console error: ${e}`));
    (await page.evaluate(() => window.__csp)).forEach((v) => problems.push(`${where}: CSP blocked ${v}`));
    if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)) problems.push(`${where}: page scrolls sideways`);
    await page.addScriptTag({ content: axeSource });
    const violations = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } })).violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id} (${v.nodes.length}): ${v.nodes[0]?.target.join(" ")}`));
    violations.forEach((v) => problems.push(`${where}: accessibility: ${v}`));
    await page.close();
  }
  await context.close();
}

// Keyboard: the first Tab shows the "Skip to content" link, and Enter moves to the main content.
{
  const page = await browser.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.keyboard.press("Tab");
  const skip = await page.evaluate(() => { const e = document.activeElement; const r = e.getBoundingClientRect(); return { text: e.textContent, w: r.width, h: r.height }; });
  if (!/skip to content/i.test(skip.text) || skip.w < 40 || skip.h < 20) problems.push(`keyboard: skip link not visible on focus (${JSON.stringify(skip)})`);
  await page.keyboard.press("Enter");
  if ((await page.evaluate(() => location.hash)) !== "#main") problems.push("keyboard: skip link does not jump to #main");
  await page.close();
}

let onlineChecked = false;

// Booking form: choosing Dongri limits the days to Thursday, and WhatsApp opens the booking line.
{
  const page = await browser.newPage();
  await page.addInitScript(() => { window.__opened = []; window.open = (u) => { window.__opened.push(String(u)); return null; }; });
  await page.goto(base + "/contact/", { waitUntil: "networkidle" });
  // Sending without a name: the error shows, and focus lands on the name field, marked invalid.
  await page.click("button[value=whatsapp]");
  const empty = await page.evaluate(() => ({ focus: document.activeElement?.getAttribute("name"), invalid: document.querySelector("input[name=name]")?.getAttribute("aria-invalid"), opened: window.__opened.length }));
  if (empty.focus !== "name" || empty.invalid !== "true" || empty.opened) problems.push(`booking form: empty name not handled (${JSON.stringify(empty)})`);
  await page.fill("input[name=name]", "Smoke test");
  await page.selectOption("select[name=place]", { label: "Unity Diagnostics Centre, Dongri" });
  const days = await page.$$eval(".days input", (els) => els.map((e) => e.value));
  if (days.join() !== "Thursday") problems.push(`booking form: Dongri shows days [${days}], expected [Thursday]`);
  await page.click("button[value=whatsapp]");
  const opened = await page.evaluate(() => window.__opened);
  if (!opened[0]?.startsWith("https://wa.me/")) problems.push(`booking form: WhatsApp did not open (got ${JSON.stringify(opened)})`);
  await page.close();
}

// Online booking, only when the build has Supabase switched on (NEXT_PUBLIC_SUPABASE_* set). Supabase
// is faked here: the test checks the form asks for phone and consent, sends the request and shows
// the reference, all under the real CSP. Nothing leaves the machine.
{
  const page = await browser.newPage();
  let sent = null;
  await page.route(/\.supabase\.co\/rest\/v1\/rpc\/request_booking/, async (route) => {
    sent = route.request().postDataJSON();
    await route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: '"HH-TEST1"' });
  });
  await page.goto(base + "/contact/", { waitUntil: "networkidle" });
  if (await page.locator("button[value=request]").count()) {
    await page.fill("input[name=name]", "Smoke test");
    await page.click("button[value=request]");
    const noPhone = await page.evaluate(() => document.activeElement?.getAttribute("name"));
    await page.fill("input[name=phone]", "98200 12345");
    await page.click("button[value=request]");
    const noConsent = await page.evaluate(() => document.activeElement?.getAttribute("name"));
    if (noPhone !== "phone" || noConsent !== "consent" || sent) problems.push(`online booking: phone/consent not enforced (${noPhone}, ${noConsent}, sent=${Boolean(sent)})`);
    await page.selectOption("select[name=place]", { label: "Online consultation" });
    await page.check("input[name=consent]");
    await page.waitForTimeout(2100); // the form ignores sends within 2 s of opening (bot trap)
    await page.click("button[value=request]");
    await page.waitForSelector(".booking-done", { timeout: 5000 }).catch(() => null);
    const ref = await page.locator(".booking-done .ref").textContent().catch(() => null);
    // The WhatsApp reminder box (when the build offers it) is opt-in: left unticked, nothing is asked for.
    if (sent && sent.p_reminder !== undefined) problems.push(`online booking: reminder not opt-in (p_reminder=${JSON.stringify(sent.p_reminder)})`);
    if (ref !== "HH-TEST1" || sent?.p_place !== "Online consultation" || sent?.p_phone !== "+919820012345") problems.push(`online booking: request not sent or no reference shown (ref=${ref}, sent=${JSON.stringify(sent)})`);
    else onlineChecked = true;
  }
  await page.close();
}

// Print: sections held back for the scroll reveal must still print.
{
  const page = await browser.newPage();
  await page.goto(base + "/", { waitUntil: "networkidle" });
  await page.emulateMedia({ media: "print" });
  const blank = await page.evaluate(() => [...document.querySelectorAll(".reveal > .wrap")].filter((w) => getComputedStyle(w).opacity !== "1").length);
  if (blank) problems.push(`print: ${blank} home page section(s) would print blank`);
  await page.close();
}

await browser.close();
server.close();
if (problems.length) {
  console.error(`smoke: ${problems.length} problem(s)\n` + problems.map((p) => `  - ${p}`).join("\n"));
  process.exit(1);
}
console.log(`smoke: ${paths.length} pages x 2 viewports OK, skip link OK, booking form OK${onlineChecked ? ", online booking OK" : ""}, print OK`);
