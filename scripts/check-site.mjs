// Checks the built site (out/) before it ships. No dependencies: plain Node.
//   node scripts/check-site.mjs [out]
// Fails (exit 1) on: broken internal links or images, pages missing a title, description, h1, language
// or the crisis strip, third-party scripts/styles/images, new-tab links without rel="noopener",
// leaked TODO markers, and wording the NMC advertising rules forbid.
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const root = process.argv[2] || "out";
const problems = [];
const add = (file, msg) => problems.push(`${relative(root, file) || file}: ${msg}`);

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? walk(p) : p.endsWith(".html") ? [p] : [];
  });
}

function resolves(url) {
  const path = decodeURIComponent(url.split("#")[0].split("?")[0]);
  if (!path || path === "/") return existsSync(join(root, "index.html"));
  const p = join(root, path);
  if (path.endsWith("/")) return existsSync(join(p, "index.html"));
  return existsSync(p) || existsSync(p + ".html") || existsSync(join(p, "index.html"));
}

// Words NMC's 2023 regulations and Oct 2026 advertising guidelines rule out. Plain uses such as
// "works best when" or "no cure" are allowed: they describe care, not the practice.
const banned = [
  [/\b(the|our|mumbai'?s|india'?s) best\b|\bbest (psychiatrist|doctor|clinic|hospital|care|treatment|therapist|in mumbai|in india)/i, '"best"'],
  [/\bguarantee/i, '"guarantee"'],
  [/(?<!no )\bcure[sd]?\b/i, '"cure"'],
  [/\bno\.?\s?1\b|\bnumber one\b/i, '"No. 1"'],
  [/\btestimonial|\breview(s|ed by patients)\b/i, "testimonials or reviews"],
  [/\b100\s?%/i, '"100%"'],
];

const pages = walk(root);
const waNumbers = new Set();
for (const file of pages) {
  const html = readFileSync(file, "utf8");
  const is404 = /(^|\/)404(\.html|\/index\.html)$/.test(file);

  if (!/<html[^>]+lang="[a-z]{2}/i.test(html)) add(file, "missing <html lang>");
  if (!/<title>[^<]{5,}<\/title>/.test(html)) add(file, "missing <title>");
  if (!is404 && !/<meta name="description" content="[^"]{30,}"/.test(html)) add(file, "missing meta description");
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) add(file, `has ${h1s} <h1> elements (want 1)`);
  if (!/class="crisis"/.test(html)) add(file, "missing the crisis strip");

  for (const [, attr, url] of html.matchAll(/\s(href|src)="([^"]+)"/g)) {
    if (url.startsWith("/") && !url.startsWith("//") && !resolves(url)) add(file, `broken link ${attr}="${url}"`);
  }
  for (const [tag] of html.matchAll(/<(script|link|img|iframe)\b[^>]*>/g)) {
    const m = tag.match(/\s(?:src|href)="((?:https?:)?\/\/[^"]+)"/);
    if (!m) continue;
    const isStylesheetOrScript = /^<(script|img|iframe)/.test(tag) || /rel="(stylesheet|preload|modulepreload)"/.test(tag);
    if (isStylesheetOrScript) add(file, `loads a third-party resource: ${m[1]}`);
  }
  for (const [tag] of html.matchAll(/<a\b[^>]*target="_blank"[^>]*>/g)) {
    if (!/rel="[^"]*noopener/.test(tag)) add(file, `new-tab link without rel="noopener": ${tag.slice(0, 80)}`);
  }
  for (const [, n] of html.matchAll(/https:\/\/wa\.me\/(\d+)/g)) waNumbers.add(n);

  const text = html
    .replace(/<script\b[\s\S]*?<\/script>/g, " ")
    .replace(/<style\b[\s\S]*?<\/style>/g, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ");
  if (/TODO/.test(text)) add(file, "visible TODO marker");
  for (const [re, label] of banned) {
    const m = text.match(re);
    if (m) add(file, `NMC wording ${label}: "…${text.slice(Math.max(0, m.index - 40), m.index + 40).trim()}…"`);
  }
}
if (waNumbers.size > 1) problems.push(`WhatsApp links point to more than one number: ${[...waNumbers].join(", ")}`);

if (problems.length) {
  console.error(`check-site: ${problems.length} problem(s) in ${pages.length} pages\n` + problems.map((p) => `  - ${p}`).join("\n"));
  process.exit(1);
}
console.log(`check-site: ${pages.length} pages OK`);
