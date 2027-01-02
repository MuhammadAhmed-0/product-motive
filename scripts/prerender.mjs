/* ==========================================================================
   ProductMotive: local static pre-renderer (zero dependencies)
   --------------------------------------------------------------------------
   Run with: node scripts/prerender.mjs

   Reads assets/js/data.js + assets/js/data-hosting.js (single source of truth)
   and replaces only content inside PM:STATIC markers in best-web-hosting.html.
   Also regenerates sitemap.xml, llms.txt and llms-full.txt from the site's
   canonical tags, so LLM crawlers and Googlebot see full data without JS.

   Safe to run repeatedly: output is deterministic and idempotent. No build
   command or deploy-config change is required for Cloudflare Pages — commit
   the generated HTML and deploy the static files as usual.
   ========================================================================== */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://productmotive.com";

/* 1. Load window.PM_DATA from the existing browser data files -------------- */

const sandbox = { window: {} };

function loadData(relPath) {
  const code = fs.readFileSync(path.join(ROOT, relPath), "utf8");
  vm.runInNewContext(code, sandbox, { filename: relPath });
  return sandbox.window;
}

const win = loadData("assets/js/data.js");
loadData("assets/js/data-hosting.js"); // attaches window.PM_DATA.hosting
const cfg = win.PM_DATA && win.PM_DATA.hosting;
if (!cfg || !Array.isArray(cfg.hosts)) {
  throw new Error("Could not load window.PM_DATA.hosting from data-hosting.js");
}
const hosts = cfg.hosts;
const estimates = cfg.estimates || {};
const lastVerified = cfg.lastVerified || "December 2027";

/* 2. Helpers --------------------------------------------------------------- */

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function withSubId(url, placement) {
  if (!url || !placement) return url;
  return url + (url.indexOf("?") === -1 ? "?" : "&") + "subId1=" + encodeURIComponent(placement);
}

function relFor(host) {
  return host.aff ? "sponsored nofollow noopener" : "nofollow noopener";
}

function money(n) {
  return "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");
}

function threeYear(est, lockMonths) {
  const lock = lockMonths ?? est.termMonths ?? 12;
  const introMonths = Math.min(lock, 36);
  const renewalMonths = 36 - introMonths;
  return {
    intro: est.introMonthly * introMonths,
    renewal: est.renewalMonthly * renewalMonths,
    total: est.introMonthly * introMonths + est.renewalMonthly * renewalMonths
  };
}

function badge(host, big = false) {
  return `<span class="host-badge${big ? "" : " host-badge--sm"}" style="background-color:${esc(host.accent || "#1F2328")}" aria-hidden="true">${esc(host.mark || "")}</span>`;
}

function replaceBetween(source, marker, content) {
  const start = `<!-- PM:STATIC:${marker} -->`;
  const end = "<!-- PM:STATIC:END -->";
  const startIdx = source.indexOf(start);
  if (startIdx === -1) throw new Error(`Missing start marker: ${start}`);
  const endIdx = source.indexOf(end, startIdx + start.length);
  if (endIdx === -1) throw new Error(`Missing end marker after: ${start}`);
  return source.slice(0, startIdx + start.length) + "\n" + content.trim() + "\n" +
    source.slice(endIdx);
}

/* 3. Static fragments for best-web-hosting.html ---------------------------- */

function renderTldr() {
  return [
    '<section class="section section--tight" aria-labelledby="tldr-title">',
    '  <div class="container">',
    '    <div class="callout tldr-box">',
    `      <p class="tldr-label" id="tldr-title">Quick verdict · Last verified ${esc(lastVerified)}</p>`,
    "      <p>For a simple static site, Cloudflare Pages is free ($0/mo). For a budget WordPress blog, Hostinger is a strong value pick (from $2.99/mo on a long-term promo; renews much higher — check the current term). For growing stores or agencies, Cloudways (from $20/mo, pay-as-you-go) avoids shared-server slowdowns, while WP Engine suits premium managed WordPress (from $28/mo billed annually). InterServer is cheap to start ($2.50 first month, then $7/mo on the monthly plan). Answer six questions for your exact match.</p>",
    "    </div>",
    "  </div>",
    "</section>"
  ].join("\n");
}

function renderCmpRows() {
  return hosts.map((host) => {
    const href = esc(withSubId(host.aff || host.url, "cmp-table"));
    const rel = esc(relFor(host));
    const cta = esc(host.cta || "Get started");
    return [
      "<tr>",
      `  <td data-label="Host"><div class="cmp-host">${badge(host)}<strong>${esc(host.name)}</strong></div></td>`,
      `  <td data-label="Type">${esc(host.type)}</td>`,
      `  <td data-label="Best for">${esc(host.bestFor)}</td>`,
      `  <td data-label="Skill">${esc(host.skill)}</td>`,
      `  <td data-label="Budget">${esc(host.budgetTag)}${host.renewal ? `<span class="cmp-renew">${esc(host.renewal)}</span>` : ""}</td>`,
      `  <td data-label="Get started"><a class="btn btn--sm btn--primary" href="${href}" target="_blank" rel="${rel}">${cta}</a></td>`,
      "</tr>"
    ].join("\n");
  }).join("\n");
}

function renderHostCards() {
  return hosts.map((host) => {
    const href = esc(withSubId(host.aff || host.url, "card-grid"));
    const rel = esc(relFor(host));
    const cta = esc(host.cta || "Get started");
    const pros = (host.pros || []).map((p) =>
      `<li><svg class="icon" aria-hidden="true" focusable="false"><use href="#i-check"></use></svg><span>${esc(p)}</span></li>`
    ).join("");
    const cons = (host.cons || []).map((c) =>
      `<li class="is-tradeoff"><svg class="icon" aria-hidden="true" focusable="false"><use href="#i-minus"></use></svg><span>${esc(c)}</span></li>`
    ).join("");
    return [
      '<article class="host-card">',
      `  <div class="hc-top">${badge(host, true)}<div><h3 class="hc-name">${esc(host.name)}</h3><p class="hc-type">${esc(host.type)} · ${esc(host.budgetTag)}</p></div><span class="tag">${esc(host.bestFor)}</span></div>`,
      '  <div class="hc-body">',
      `    <p class="hc-tagline">${esc(host.tagline)}</p>`,
      `    <ul class="reasons">${pros}</ul>`,
      `    <ul class="reasons tradeoffs">${cons}</ul>`,
      "  </div>",
      `  <a class="btn btn--primary match-cta" href="${href}" target="_blank" rel="${rel}">${cta} <span class="btn-arrow" aria-hidden="true">→</span></a>`,
      "</article>"
    ].join("\n");
  }).join("\n");
}

function renderCalcTable() {
  return hosts.map((host) => {
    const est = estimates[host.slug];
    if (!est) return "";
    const t = threeYear(est, est.termMonths);
    return [
      "<tr>",
      `  <td data-label="Provider"><strong>${esc(host.name)}</strong></td>`,
      `  <td data-label="Intro /mo">${money(est.introMonthly)}</td>`,
      `  <td data-label="Est. renewal /mo">${money(est.renewalMonthly)}</td>`,
      `  <td data-label="Renewal reality">${esc(host.renewal)}</td>`,
      `  <td data-label="3-year total (est.)"><strong>${money(t.total)}</strong></td>`,
      "</tr>"
    ].join("\n");
  }).filter(Boolean).join("\n");
}

/* 4. Discover canonical pages and generate sitemap + llms files ------------ */

function htmlFiles(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === ".git" || entry.name === "node_modules") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...htmlFiles(full));
    else if (entry.name.endsWith(".html")) out.push(full);
  }
  return out;
}

function lastmodFor(relPath) {
  const mtime = fs.statSync(path.join(ROOT, relPath)).mtime.toISOString().slice(0, 10);
  let gitDate = "";
  try {
    gitDate = execFileSync("git", ["log", "-1", "--format=%cs", "--", relPath], {
      cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"]
    }).trim();
  } catch { /* git not available; use file mtime */ }
  return /^\d{4}-\d{2}-\d{2}$/.test(gitDate) && gitDate > mtime ? gitDate : mtime;
}

function canonicalMeta(relPath) {
  const html = fs.readFileSync(path.join(ROOT, relPath), "utf8");
  if (/<meta\s+name=["']robots["'][^>]*noindex/i.test(html)) return null;
  const match = html.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  return match ? match[1] : null;
}

function pageEntries() {
  return htmlFiles(ROOT)
    .map((full) => {
      const rel = path.relative(ROOT, full).split(path.sep).join("/");
      const loc = canonicalMeta(rel);
      return loc ? { rel, loc, lastmod: lastmodFor(rel) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => a.loc.localeCompare(b.loc));
}

function renderSitemap(entries) {
  const urls = entries.map(({ loc, lastmod }) => {
    let priority = "0.6";
    let changefreq = "monthly";
    if (loc === SITE + "/") { priority = "1.0"; changefreq = "weekly"; }
    else if (loc === SITE + "/best-web-hosting.html") { priority = "0.9"; changefreq = "weekly"; }
    else if (loc.includes("/hosting/")) { priority = "0.8"; changefreq = "monthly"; }
    return [
      "  <url>",
      `    <loc>${esc(loc)}</loc>`,
      `    <lastmod>${lastmod}</lastmod>`,
      `    <changefreq>${changefreq}</changefreq>`,
      `    <priority>${priority}</priority>`,
      "  </url>"
    ].join("\n");
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

function renderLlmsTxt(entries) {
  const lines = [
    "# ProductMotive",
    "",
    "> An independent product and software decision platform. Instead of generic top-10 lists, ProductMotive scores real providers against six specific answers (use case, skill, platform, traffic, number of sites, budget) and publishes the trade-offs alongside the recommendation.",
    "",
    "## Scoring methodology",
    "",
    "- Users answer six questions; each provider has documented rules for each answer.",
    "- We first pin the type of solution that fits (free static, shared, VPS, managed cloud, managed WordPress), then the strongest provider of that type plus one compatible alternative.",
    "- Rankings are computed from answer fit, never from commission size. Some outbound links are affiliate links.",
    `- Hosting pricing and renewal notes last verified: ${lastVerified}. Cost calculator figures are 3-year estimates based on each provider's published entry-level intro term and renewal rate; confirm current rates before buying.`,
    "",
    "## Web hosting hub and comparisons",
    "",
    `- [Best Web Hosting Match & Comparison](${SITE}/best-web-hosting.html): 9 providers side by side, six-question scoring quiz, and 3-year cost calculator.`,
    `- [3-Year Web Hosting Cost Calculator](${SITE}/hosting/hosting-cost-calculator.html)`,
    `- [Hostinger vs Bluehost](${SITE}/hosting/hostinger-vs-bluehost.html)`,
    `- [Hostinger vs HostGator](${SITE}/hosting/hostinger-vs-hostgator.html)`,
    `- [Cloudways vs WP Engine](${SITE}/hosting/cloudways-vs-wpengine.html)`,
    `- [DigitalOcean vs Cloudways](${SITE}/hosting/digitalocean-vs-cloudways.html)`,
    `- [InterServer vs Verpex](${SITE}/hosting/interserver-vs-verpex.html)`,
    `- [Best WordPress Hosting](${SITE}/hosting/best-wordpress-hosting.html)`,
    `- [Best Hosting for WooCommerce](${SITE}/hosting/best-hosting-for-woocommerce.html)`,
    `- [Best VPS for Developers](${SITE}/hosting/best-vps-for-developers.html)`,
    `- [Best Cheap Web Hosting](${SITE}/hosting/best-cheap-web-hosting.html)`,
    `- [Guide: Shared vs VPS vs Cloud Hosting](${SITE}/guides/shared-vs-vps-vs-cloud-hosting.html)`,
    `- [Guide: Web Hosting Renewal Prices Explained](${SITE}/guides/web-hosting-renewal-prices-explained.html)`,
    "",
    "## All indexable pages",
    ""
  ];
  entries.forEach(({ loc }) => lines.push(`- ${loc}`));
  lines.push("", "## Machine-readable data", "", `- Full comparison dataset: ${SITE}/llms-full.txt`, `- Sitemap: ${SITE}/sitemap.xml`, "");
  return lines.join("\n");
}

function renderLlmsFullTxt() {
  const lines = [
    "# ProductMotive — Web Hosting Comparison Dataset (3-Year Cost Model)",
    "",
    `Last verified: ${lastVerified}. Prices are entry-level USD/month; 3-year totals assume each provider's intro rate for its published intro term (capped at 36 months), then the stated renewal rate. Intro offers depend on billing term and promotions — confirm current rates with each provider before buying.`,
    "",
    "| Provider | Type | Intro /mo | Est. renewal /mo | 3-year total (est.) | Renewal reality | Best for | Main trade-off |",
    "| --- | --- | ---: | ---: | ---: | --- | --- | --- |"
  ];
  hosts.forEach((h) => {
    const est = estimates[h.slug];
    const total = est ? money(threeYear(est, est.termMonths).total) : "n/a";
    lines.push(`| ${h.name} | ${h.type} | ${est ? money(est.introMonthly) : "n/a"} | ${est ? money(est.renewalMonthly) : "n/a"} | ${total} | ${h.renewal} | ${h.bestFor} | ${h.tradeoff} |`);
  });
  lines.push("", "## Provider notes", "");
  hosts.forEach((h) => {
    lines.push(`### ${h.name}`);
    lines.push("");
    lines.push(`- ${h.tagline}`);
    lines.push(`- Pros: ${(h.pros || []).join("; ")}.`);
    lines.push(`- Cons: ${(h.cons || []).join("; ")}.`);
    lines.push(`- Plans: ${(h.plans || []).map((p) => `${p.name} (${p.price})`).join("; ")}.`);
    lines.push("");
  });
  return lines.join("\n");
}

/* 5. Write files ----------------------------------------------------------- */

let hubPath = path.join(ROOT, "best-web-hosting.html");
let hub = fs.readFileSync(hubPath, "utf8");
hub = replaceBetween(hub, "TLDR", renderTldr());
hub = replaceBetween(hub, "CMP-ROWS", renderCmpRows());
hub = replaceBetween(hub, "HOST-CARDS", renderHostCards());
hub = replaceBetween(hub, "CALC-TABLE", renderCalcTable());
fs.writeFileSync(hubPath, hub, "utf8");

const entries = pageEntries();
fs.writeFileSync(path.join(ROOT, "sitemap.xml"), renderSitemap(entries), "utf8");
fs.writeFileSync(path.join(ROOT, "llms.txt"), renderLlmsTxt(entries), "utf8");
fs.writeFileSync(path.join(ROOT, "llms-full.txt"), renderLlmsFullTxt(), "utf8");

console.log(`Prerendered best-web-hosting.html (${hosts.length} hosts) and ${entries.length} pages in sitemap.xml, llms.txt, llms-full.txt.`);
