/* ==========================================================================
   ProductMotive: local static generator for the Web Hosting cluster spokes
   --------------------------------------------------------------------------
   Run with: node scripts/build-hosting-cluster.mjs

   Reads assets/js/data-hosting.js (single source of truth for prices,
   provider notes and affiliate URLs) and writes complete static HTML pages
   under hosting/ and guides/. No dependencies, no build step on Cloudflare
   Pages — commit the generated HTML as usual.

   Every generated page has: TL;DR verdict, static semantic comparison table,
   visible renewal-cost math, FAQ + Article + BreadcrumbList + ItemList
   JSON-LD, affiliate rel/target/SubID hygiene, and internal hub/spoke links.
   ========================================================================== */

import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SITE = "https://productmotive.com";
const TODAY = "2027-01-02";
const VERIFIED = "January 2027";
const MODEL_NOTE = "3-year totals are modeled from each provider's published intro rate, term length and renewal rate (capped at 36 months), not live checkout quotes. Confirm current pricing before buying.";

/* 1. Load verified hosting dataset ----------------------------------------- */

const sandbox = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(ROOT, "assets/js/data-hosting.js"), "utf8"), sandbox, {
  filename: "assets/js/data-hosting.js"
});
const cfg = sandbox.window.PM_DATA.hosting;
const bySlug = Object.fromEntries(cfg.hosts.map((h) => [h.slug, h]));

/* 2. Shared helpers -------------------------------------------------------- */

function esc(value) {
  return String(value == null ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function money(n) {
  return "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");
}

function threeYear(est) {
  const introMonths = Math.min(est.termMonths || 12, 36);
  const renewalMonths = 36 - introMonths;
  return {
    introMonths,
    renewalMonths,
    intro: est.introMonthly * introMonths,
    renewal: est.renewalMonthly * renewalMonths,
    total: est.introMonthly * introMonths + est.renewalMonthly * renewalMonths
  };
}

function withSubId(url, placement) {
  if (!url || !placement) return url;
  return url + (url.indexOf("?") === -1 ? "?" : "&") + "subId1=" + encodeURIComponent(placement);
}

function relFor(host) {
  return host.aff ? "sponsored nofollow noopener" : "nofollow noopener";
}

function linkTo(from, to) {
  const rel = path.relative(path.dirname(from), to).split(path.sep).join("/");
  return rel.startsWith(".") ? rel : "./" + rel;
}

function cta(host, placement, label) {
  const href = esc(withSubId(host.aff || host.url, placement));
  return `<a class="btn btn--sm btn--primary" href="${href}" target="_blank" rel="${esc(relFor(host))}">${esc(label || host.cta || "Get started")}</a>`;
}

function introPrice(slug) {
  const est = cfg.estimates[slug];
  if (!est) return "n/a";
  if (est.introMonthly === 0) return "$0/mo";
  const term = est.termMonths === 1 ? "1st month" : `${est.termMonths}-mo term`;
  return `${money(est.introMonthly)}/mo (${term})`;
}

function renewalPrice(slug) {
  const est = cfg.estimates[slug];
  return est ? `${money(est.renewalMonthly)}/mo` : "n/a";
}

function total3(slug) {
  const est = cfg.estimates[slug];
  return est ? money(threeYear(est).total) : "n/a";
}

function disclosure(from) {
  return `<p class="fineprint">Some links are affiliate links — we may earn a commission at no extra cost to you. ${esc(MODEL_NOTE)} See our <a href="${linkTo(from, "affiliate-disclosure.html")}">Affiliate Disclosure</a>.</p>`;
}

/* 3. Shared page chrome ---------------------------------------------------- */

const SPRITE = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
    <symbol id="i-check" viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></symbol>
    <symbol id="i-minus" viewBox="0 0 24 24"><path d="M6 12h12"/></symbol>
    <symbol id="i-arrow-up-right" viewBox="0 0 24 24"><path d="M7 17L17 7M8.5 7H17v8.5"/></symbol>
    <symbol id="i-grid" viewBox="0 0 24 24"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></symbol>
    <symbol id="i-technology" viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2"/><path d="M9.5 3.5v2M14.5 3.5v2M9.5 18.5v2M14.5 18.5v2M3.5 9.5h2M3.5 14.5h2M18.5 9.5h2M18.5 14.5h2"/></symbol>
    <symbol id="i-home-office" viewBox="0 0 24 24"><path d="M4 11l8-7 8 7"/><path d="M6 9.5V19h12V9.5"/><path d="M10 19v-5h4v5"/></symbol>
    <symbol id="i-software" viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 9.5h18M7 7.25h.01M10 7.25h.01"/></symbol>
    <symbol id="i-business" viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="12" rx="2.5"/><path d="M9 8V6.5A1.5 1.5 0 0 1 10.5 5h3A1.5 1.5 0 0 1 15 6.5V8M3 13h18"/></symbol>
    <symbol id="i-travel" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></symbol>
    <symbol id="i-lifestyle" viewBox="0 0 24 24"><path d="M12 19.5s-7-4.3-7-9.6A3.9 3.9 0 0 1 12 7.6a3.9 3.9 0 0 1 7 2.3c0 5.3-7 9.6-7 9.6z"/></symbol>
    <symbol id="i-target" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".6"/></symbol>
    <symbol id="i-scale" viewBox="0 0 24 24"><path d="M12 4.5v15M7 19.5h10M5 8h14"/><path d="M5 8l-2.5 5.5a2.6 2.6 0 0 0 5 0L5 8zM19 8l-2.5 5.5a2.6 2.6 0 0 0 5 0L19 8z"/></symbol>
    <symbol id="i-compare" viewBox="0 0 24 24"><rect x="3.5" y="4.5" width="7.5" height="15" rx="2"/><rect x="13" y="4.5" width="7.5" height="15" rx="2"/><path d="M6 9.5h2.5M6 13h2.5M15.5 9.5H18M15.5 13H18"/></symbol>
    <symbol id="i-server" viewBox="0 0 24 24"><rect x="3.5" y="4" width="17" height="6.5" rx="1.6"/><rect x="3.5" y="13.5" width="17" height="6.5" rx="1.6"/><path d="M7 7.25h.01M7 16.75h.01"/></symbol>
  </svg>`;

function brandMark() {
  return `<svg class="brand-mark" width="28" height="28" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
          <rect width="32" height="32" rx="9" fill="#1F2328"/>
          <path d="M9 11l7 5-7 5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
          <circle cx="22.5" cy="16" r="3" fill="#4FD1BF"/>
        </svg>`;
}

function chrome(from, opts) {
  const L = (to) => linkTo(from, to);
  const url = SITE + "/" + from;
  const crumbs = [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE + "/" },
    { "@type": "ListItem", position: 2, name: "Best Web Hosting", item: SITE + "/best-web-hosting.html" },
    { "@type": "ListItem", position: 3, name: opts.crumb, item: url }
  ];
  const ld = [
    {
      "@type": "Article",
      headline: opts.title,
      description: opts.description,
      author: { "@type": "Organization", name: "ProductMotive", url: SITE + "/" },
      datePublished: TODAY,
      dateModified: TODAY,
      publisher: { "@id": SITE + "/#organization" },
      mainEntityOfPage: url
    },
    { "@type": "BreadcrumbList", itemListElement: crumbs },
    {
      "@type": "FAQPage",
      mainEntity: opts.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a }
      }))
    },
    {
      "@type": "ItemList",
      name: opts.itemListName || opts.title,
      itemListElement: opts.itemNames.map((name, i) => {
        const item = { "@type": "ListItem", position: i + 1, name };
        if (opts.itemUrls && opts.itemUrls[i]) item.url = opts.itemUrls[i];
        return item;
      })
    }
  ].map((o) => `<script type="application/ld+json">\n${JSON.stringify({ "@context": "https://schema.org", ...o }, null, 2)}\n  </script>`).join("\n\n  ");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">

  <title>${esc(opts.title)}</title>
  <meta name="description" content="${esc(opts.description)}">
  <link rel="canonical" href="${esc(url)}">
  <meta name="robots" content="index, follow, max-image-preview:large">
  <meta name="theme-color" content="#F8F8F5">

  <meta property="og:type" content="article">
  <meta property="og:site_name" content="ProductMotive">
  <meta property="og:title" content="${esc(opts.title)}">
  <meta property="og:description" content="${esc(opts.description)}">
  <meta property="og:url" content="${esc(url)}">
  <meta name="twitter:card" content="summary_large_image">

  ${ld}

  <link rel="icon" href="${L("assets/img/favicon.ico")}">

  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..700&display=swap" onload="this.onload=null;this.rel='stylesheet'">
  <noscript><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..700&display=swap"></noscript>
  <link rel="stylesheet" href="${L("assets/css/styles.css")}">
  <script>document.documentElement.classList.add("js");</script>
</head>

<body class="hosting-page">
  <a class="skip-link" href="#main">Skip to content</a>

  ${SPRITE}

  <header class="site-header" data-header>
    <div class="container header-inner">
      <a class="brand" href="${L("index.html")}" aria-label="ProductMotive home">
        ${brandMark()}
        <span class="brand-name">ProductMotive</span>
      </a>

      <nav class="primary-nav" id="primary-nav" aria-label="Primary" data-nav>
        <ul class="nav-list">
          <li><a href="${L("how-it-works.html")}">How It Works</a></li>
          <li class="nav-drop" data-nav-drop data-nav-all="${L("categories.html")}" data-nav-prefix="../">
            <a href="${L("categories.html")}" class="nav-drop-link" data-nav-drop-toggle aria-haspopup="true" aria-expanded="false" aria-controls="nav-drop-menu">Categories <span class="nav-caret" aria-hidden="true"></span></a>
            <ul class="nav-drop-menu" aria-label="Categories" data-nav-drop-menu></ul>
          </li>
          <li><a href="${L("guides.html")}">Guides</a></li>
          <li><a href="${L("about.html")}">About</a></li>
        </ul>
        <a class="btn btn--primary btn--sm" href="${L("best-web-hosting.html")}">Web Hosting Match <span class="btn-arrow" aria-hidden="true">→</span></a>
      </nav>

      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav" data-nav-toggle>
        <span class="sr-only">Menu</span>
        <span class="nav-toggle-bars" aria-hidden="true"></span>
      </button>
    </div>
  </header>

  <main id="main">
    <section class="page-hero page-hero--condensed" aria-labelledby="page-title">
      <div class="container">
        <p class="eyebrow">${esc(opts.eyebrow)}</p>
        <h1 id="page-title">${esc(opts.h1)}</h1>
        <p class="lead">${esc(opts.lead)}</p>
        <p class="crumb"><a href="${L("index.html")}">Home</a> / <a href="${L("best-web-hosting.html")}">Web Hosting</a> / ${esc(opts.crumb)}</p>
      </div>
    </section>

    <section class="section section--tight" aria-label="Quick verdict">
      <div class="container">
        <div class="callout tldr-box">
          <p class="tldr-label">Quick verdict · Last verified ${VERIFIED}</p>
          <p>${opts.tldr}</p>
        </div>
      </div>
    </section>

${opts.body}

    <section class="section section--tint" aria-labelledby="more-title">
      <div class="container">
        <div class="content-head">
          <h2 id="more-title">Related hosting breakdowns</h2>
          <p class="section-lead">Prices and renewal figures are checked against provider pages and modeled over three years so the real cost is visible.</p>
        </div>
        <ul class="spoke-list">
${clusterIndex.filter((p) => p.rel !== from && (!opts.related || opts.related.includes(p.rel))).map((p) => `          <li><a href="${linkTo(from, p.rel)}">${esc(p.label)}</a></li>`).join("\n")}
          <li><a href="${L("best-web-hosting.html")}">Take the 6-question Web Hosting Match and see all 9 providers →</a></li>
        </ul>
      </div>
    </section>
  </main>

  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div class="footer-brand">
          <a class="brand" href="${L("index.html")}" aria-label="ProductMotive home">
            ${brandMark()}
            <span class="brand-name">ProductMotive</span>
          </a>
          <p class="footer-tagline">Helping you choose products and software that fit your situation.</p>
        </div>
        <nav class="footer-col" aria-labelledby="footer-explore">
          <h2 class="footer-title" id="footer-explore">Explore</h2>
          <ul>
            <li><a href="${L("how-it-works.html")}">How It Works</a></li>
            <li class="nav-drop" data-nav-drop data-nav-all="${L("categories.html")}" data-nav-prefix="../">
              <a href="${L("categories.html")}" class="nav-drop-link" data-nav-drop-toggle aria-haspopup="true" aria-expanded="false" aria-controls="nav-drop-menu">Categories <span class="nav-caret" aria-hidden="true"></span></a>
              <ul class="nav-drop-menu" aria-label="Categories" data-nav-drop-menu></ul>
            </li>
            <li><a href="${L("best-web-hosting.html")}">Web Hosting</a></li>
            <li><a href="${L("comparisons.html")}">Comparisons</a></li>
            <li><a href="${L("guides.html")}">Guides</a></li>
          </ul>
        </nav>
        <nav class="footer-col" aria-labelledby="footer-company">
          <h2 class="footer-title" id="footer-company">Company</h2>
          <ul>
            <li><a href="${L("about.html")}">About</a></li>
            <li><a href="${L("contact.html")}">Contact</a></li>
          </ul>
        </nav>
        <nav class="footer-col" aria-labelledby="footer-legal">
          <h2 class="footer-title" id="footer-legal">Legal</h2>
          <ul>
            <li><a href="${L("privacy.html")}">Privacy</a></li>
            <li><a href="${L("terms.html")}">Terms</a></li>
            <li><a href="${L("affiliate-disclosure.html")}">Affiliate Disclosure</a></li>
          </ul>
        </nav>
      </div>
      <div class="footer-bottom">
        <p>© <span data-year>2027</span> ProductMotive. All rights reserved.</p>
        <p>ProductMotive may earn a commission from qualifying purchases made through links on this site.</p>
      </div>
    </div>
  </footer>

  <script src="${L("assets/js/core.js")}" defer></script>
${opts.extraScripts || ""}
</body>
</html>
`;
}

const clusterIndex = [
  { rel: "hosting/hosting-cost-calculator.html", label: "3-Year Web Hosting Cost Calculator" },
  { rel: "hosting/hostinger-vs-bluehost.html", label: "Hostinger vs Bluehost: which is better for beginners?" },
  { rel: "hosting/hostinger-vs-hostgator.html", label: "Hostinger vs HostGator: cheapest reliable shared hosting?" },
  { rel: "hosting/cloudways-vs-wpengine.html", label: "Cloudways vs WP Engine: managed cloud or managed WordPress?" },
  { rel: "hosting/digitalocean-vs-cloudways.html", label: "DigitalOcean vs Cloudways: DIY cloud VPS or managed cloud?" },
  { rel: "hosting/interserver-vs-verpex.html", label: "InterServer vs Verpex: predictable budget hosting" },
  { rel: "hosting/best-wordpress-hosting.html", label: "Best WordPress hosting for your site and budget" },
  { rel: "hosting/best-hosting-for-woocommerce.html", label: "Best hosting for WooCommerce stores" },
  { rel: "hosting/best-vps-for-developers.html", label: "Best VPS for developers" },
  { rel: "hosting/best-cheap-web-hosting.html", label: "Best cheap web hosting (and what it really costs)" },
  { rel: "guides/shared-vs-vps-vs-cloud-hosting.html", label: "Guide: shared vs VPS vs cloud hosting" },
  { rel: "guides/web-hosting-renewal-prices-explained.html", label: "Guide: why web hosting renewal prices jump" }
];

/* 4. Reusable table builders ---------------------------------------------- */

function tableWrap(caption, tableHtml, from, note, id = "cmp-title") {
  return `    <section class="section section--tint" aria-labelledby="${esc(id)}">
      <div class="container">
        <div class="content-head">
          <h2 id="${esc(id)}">${esc(caption)}</h2>
          <p class="section-lead">${esc(note || "Verified entry pricing and modeled 3-year totals from our provider notes. Always confirm the current term at checkout.")}</p>
        </div>
        <div class="cmp-wrap">
          <table class="cmp-table">
${tableHtml}
          </table>
        </div>
        ${disclosure(from)}
      </div>
    </section>`;
}

function rowsFor(slugs, from, subId, reasons) {
  return slugs.map((slug) => {
    const h = bySlug[slug];
    const reason = reasons && reasons[slug];
    return `            <tr>
              <td data-label="Provider"><strong>${esc(h.name)}</strong></td>
              <td data-label="Type">${esc(h.type)}</td>
              <td data-label="Intro /mo">${esc(introPrice(slug))}</td>
              <td data-label="Est. renewal /mo">${esc(renewalPrice(slug))}</td>
              <td data-label="3-year total (est.)"><strong>${esc(total3(slug))}</strong></td>
              ${reason ? `<td data-label="Why it fits">${esc(reason)}</td>` : ""}
              <td data-label="Get started">${cta(h, subId)}</td>
            </tr>`;
  }).join("\n");
}

function tableHtml(headers, rows) {
  const head = headers.map((h) => `              <th>${esc(h)}</th>`).join("\n");
  return `            <thead>\n              <tr>\n${head}\n              </tr>\n            </thead>\n            <tbody>\n${rows}\n            </tbody>`;
}

const BASE_HEADERS = ["Provider", "Type", "Intro /mo", "Est. renewal /mo", "3-year total (est.)", "Get started"];
const FIT_HEADERS = ["Provider", "Type", "Intro /mo", "Est. renewal /mo", "3-year total (est.)", "Why it fits", "Get started"];

function proseSection(title, html, id = "prose-title") {
  return `    <section class="section" aria-labelledby="${esc(id)}">
      <div class="container">
        <div class="content-head">
          <h2 id="${esc(id)}">${esc(title)}</h2>
        </div>
        <div class="prose">
${html}
        </div>
      </div>
    </section>`;
}

function faqSection(faqs) {
  return `    <section class="section section--tint" aria-labelledby="faq-title">
      <div class="container">
        <div class="content-head">
          <h2 id="faq-title">Common questions</h2>
        </div>
        <div class="prose">
          <div class="faq">
${faqs.map((f) => `            <div class="faq-item"><details><summary>${esc(f.q)}</summary><div class="faq-a"><p>${esc(f.a)}</p></div></details></div>`).join("\n")}
          </div>
        </div>
      </div>
    </section>`;
}

function hubCallout(text) {
  return `          <div class="callout">
            <p>${text}</p>
          </div>`;
}

/* 5. Page definitions ----------------------------------------------------- */

const pages = [];

/* --- 1. Standalone 3-year cost calculator -------------------------------- */
{
  const rel = "hosting/hosting-cost-calculator.html";
  const L = (to) => linkTo(rel, to);
  const tbody = rowsFor(cfg.hosts.map((h) => h.slug), rel, "calc-page-table");
  const calcRows = cfg.hosts.map((h) => {
    const e = cfg.estimates[h.slug];
    const t = threeYear(e);
    const lock = t.introMonths === 36
      ? "36 months at intro rate"
      : `${t.introMonths} month${t.introMonths === 1 ? "" : "s"} at intro, then ${t.renewalMonths} at renewal`;
    return `            <tr>
              <td data-label="Provider"><strong>${esc(h.name)}</strong></td>
              <td data-label="Intro /mo">${esc(money(e.introMonthly))}</td>
              <td data-label="Est. renewal /mo">${esc(money(e.renewalMonthly))}</td>
              <td data-label="How the 36 months model">${esc(lock)}</td>
              <td data-label="3-year total (est.)"><strong>${esc(money(t.total))}</strong></td>
            </tr>`;
  }).join("\n");

  const faqs = [
    { q: "Why is the 3-year hosting cost higher than the advertised monthly price?", a: "Most cheap shared hosting prices are introductory rates tied to a 12-, 36- or 48-month signup. After that term, the provider bills its standard renewal rate. A $2.99/mo intro plan that renews at $16.99/mo costs far more in year two than the headline suggests." },
    { q: "Which hosts in your calculator have the lowest modeled 3-year cost?", a: "For a static HTML site, Cloudflare Pages and Netlify free tiers cost $0. Among paid entry plans, the modeled 36-month totals are Hostinger $107.64 (48-mo intro term), HostGator $135 (36-mo), Bluehost $143.64 (36-mo) and DigitalOcean $144 ($4/mo hourly, no intro cliff). These are models from published rates, not live checkout quotes." },
    { q: "Does a 36- or 48-month term really save money?", a: "It avoids a renewal increase during the modeled three years, but it also locks you in — and you usually pay the whole term up front. Only choose a long term if you are confident the host fits and you understand the exact renewal rate that follows." },
    { q: "Is a domain included in these totals?", a: "No. The calculator has an optional checkbox to add an estimated $15/year for a separate domain ($45 over three years). Bluehost includes a free domain on most plans for the first term; confirm domain and renewal terms at checkout." }
  ];

  const body = [
    `    <section class="section" aria-labelledby="calc-title">
      <div class="container">
        <div class="content-head">
          <h2 id="calc-title">3-year hosting cost calculator</h2>
          <p class="section-lead">Pick a provider and term to see the intro total, renewal total and effective monthly cost across 36 months.</p>
        </div>
        <div class="calc-shell">
          <div class="calc-controls">
            <div class="calc-field">
              <label for="calc-host">Provider</label>
              <select id="calc-host"></select>
            </div>
            <div class="calc-field">
              <label for="calc-term">Assumed intro-rate lock</label>
              <select id="calc-term">
                <option value="12">12 months</option>
                <option value="24">24 months</option>
                <option value="36">36 months (no renewal in period)</option>
                <option value="48">48 months (no renewal in 3 years)</option>
              </select>
            </div>
            <label class="calc-check"><input type="checkbox" id="calc-domain"> Include a separate domain (~$15/yr)</label>
          </div>
          <div class="calc-output" id="calc-output" aria-live="polite"><noscript><p>JavaScript is off, but the full 3-year cost table right below shows every provider's intro rate, renewal rate and modeled total.</p></noscript></div>
        </div>
        ${disclosure(rel)}
      </div>
    </section>`,
    tableWrap("All 9 providers: 3-year cost at a glance", tableHtml(BASE_HEADERS, tbody), rel, "Intro rate, term length and renewal rate are taken from our verified provider notes (January 2027)."),
    proseSection("How the 3-year model works", [
      "      <h3>Step 1: the intro term</h3>",
      "      <p>We multiply each provider's checked intro monthly rate by its published term, capped at 36 months. Bluehost Starter ($3.99/mo on a 36-mo term) and HostGator Hatchling ($3.75/mo on a 36-mo term) therefore stay at their intro rate for all 36 modeled months. Hostinger's lowest advertised rate requires a 48-mo term, so no renewal falls inside the three-year window either.</p>",
      "      <h3>Step 2: the renewal rate</h3>",
      "      <p>Where the intro term is shorter than 36 months, we apply the provider's stated renewal rate to the remaining months. InterServer's Standard Web Hosting is $2.50 for the first month and $7/mo thereafter, giving a modeled 3-year total of $247.50. Verpex's Bronze plan renews at $6/mo, giving $168 assuming a $2/mo intro for 12 months — its intro promotion varies, so the checkout price is the one that matters.</p>",
      "      <h3>Step 3: what the model does not include</h3>",
      "      <p>Taxes, add-ons, backups, premium themes, domain privacy and overage charges are excluded. Paid tiers (for example Cloudways or WP Engine above their entry plans) cost more as your server resources grow. Treat these figures as a like-for-like comparison of published entry rates, not as a quote for your exact checkout.</p>",
      hubCallout(`Still deciding which type of host fits? <a href="${L("best-web-hosting.html")}">Run the 6-question Web Hosting Match</a> — it scores all 9 providers against your site type, skills, traffic and budget.`),
      "      <hr class=\"article-rule\">"
    ].join("\n")),
    tableWrap("The math behind each 3-year total", tableHtml(["Provider", "Intro /mo", "Est. renewal /mo", "How the 36 months model", "3-year total (est.)"], calcRows), rel, "Same verified inputs, expanded to show the intro/renewal split.", "calc-math-title"),
    faqSection(faqs)
  ].join("\n\n");

  pages.push({
    rel,
    title: "Web Hosting Renewal Cost Calculator (3-Year) | ProductMotive",
    description: "Compare real 3-year costs for 9 web hosts using verified intro and renewal rates. Model Hostinger, Bluehost, HostGator and more.",
    eyebrow: "Web Hosting · Calculator",
    h1: "3-year web hosting cost calculator",
    lead: "The advertised price is only the first term. See what three years actually costs when the intro rate ends.",
    crumb: "3-Year Cost Calculator",
    tldr: "For a plain HTML site, <strong>Cloudflare Pages is $0/mo</strong> on its free tier. Among paid entry plans, the modeled 3-year totals are <strong>Hostinger $107.64</strong> (48-mo term, renews $16.99/mo), <strong>HostGator $135</strong> (36-mo, renews $12.79/mo) and <strong>Bluehost $143.64</strong> (36-mo, renews $11.49/mo). <strong>DigitalOcean</strong> stays flat at $144 with no intro cliff; <strong>InterServer</strong> is $247.50.",
    itemNames: cfg.hosts.map((h) => h.name),
    itemUrls: cfg.hosts.map((h) => h.url),
    related: [
      "hosting/hostinger-vs-hostgator.html",
      "hosting/interserver-vs-verpex.html",
      "hosting/best-cheap-web-hosting.html",
      "hosting/best-wordpress-hosting.html",
      "guides/web-hosting-renewal-prices-explained.html"
    ],
    faqs,
    body,
    extraScripts: `  <script src="${L("assets/js/data-hosting.js")}" defer></script>\n  <script src="${L("assets/js/cost-calculator.js")}" defer></script>`
  });
}

/* --- 2. Head-to-head vs pages -------------------------------------------- */

function vsPage({ rel, a, b, title, h1, lead, description, tldr, faqs, sections, subId, related }) {
  const L = (to) => linkTo(rel, to);
  const headers = ["Provider", "Type", "Intro /mo", "Est. renewal /mo", "3-year total (est.)", "Renewal reality", "Get started"];
  const rows = [a, b].map((slug) => {
    const h = bySlug[slug];
    return `            <tr>
              <td data-label="Provider"><strong>${esc(h.name)}</strong></td>
              <td data-label="Type">${esc(h.type)}</td>
              <td data-label="Intro /mo">${esc(introPrice(slug))}</td>
              <td data-label="Est. renewal /mo">${esc(renewalPrice(slug))}</td>
              <td data-label="3-year total (est.)"><strong>${esc(total3(slug))}</strong></td>
              <td data-label="Renewal reality">${esc(h.renewal)}</td>
              <td data-label="Get started">${cta(h, subId)}</td>
            </tr>`;
  }).join("\n");
  const body = [
    tableWrap(`${bySlug[a].name} vs ${bySlug[b].name}, side by side`, tableHtml(headers, rows), rel),
    proseSection("Where they actually differ", sections + `\n\n${hubCallout(`Still unsure between the two? <a href="${L("best-web-hosting.html")}">Our six-question Web Hosting Match</a> scores all nine providers against your site type, skills, traffic and budget, and <a href="${L("hosting/hosting-cost-calculator.html")}">the 3-year cost calculator</a> shows the renewal math.`)}`),
    faqSection(faqs)
  ].join("\n\n");

  pages.push({
    rel,
    title,
    description,
    eyebrow: "Web Hosting · Head-to-head",
    h1,
    lead,
    crumb: `${bySlug[a].name} vs ${bySlug[b].name}`,
    tldr,
    itemNames: [bySlug[a].name, bySlug[b].name],
    itemUrls: [bySlug[a].url, bySlug[b].url],
    itemListName: `${bySlug[a].name} vs ${bySlug[b].name} comparison`,
    related,
    faqs,
    body
  });
}

vsPage({
  rel: "hosting/hostinger-vs-hostgator.html",
  a: "hostinger",
  b: "hostgator",
  subId: "vs-hostinger-hostgator",
  title: "Hostinger vs HostGator (2027): Which Wins? | ProductMotive",
  h1: "Hostinger vs HostGator (2027): which cheap host is right for you?",
  lead: "Two budget shared hosts with very different control panels, guarantees and renewal math — compared over three years.",
  description: "Hostinger vs HostGator in 2027: $2.99 vs $3.75/mo intro rates, cPanel vs custom panel, renewals and 3-year totals compared.",
  tldr: "Choose <strong>Hostinger</strong> for the lowest modeled 3-year cost (<strong>$107.64</strong>, $2.99/mo on a 48-mo term, renews $16.99/mo) and a modern panel. Choose <strong>HostGator</strong> for familiar cPanel, a 45-day guarantee and $3.75/mo on a 36-mo term (<strong>$135</strong>, renews $12.79/mo). Both renew higher.",
  related: [
    "hosting/hostinger-vs-bluehost.html",
    "hosting/interserver-vs-verpex.html",
    "hosting/best-cheap-web-hosting.html",
    "hosting/hosting-cost-calculator.html",
    "guides/web-hosting-renewal-prices-explained.html"
  ],
  sections: `      <h3>Intro price and the 3-year total</h3>
      <p>Hostinger's lowest entry price ($2.99/mo) requires a 48-month commitment; its renewal after that term is $16.99/mo. HostGator's Hatchling plan is $3.75/mo on a 36-month term and renews at $12.79/mo. Because Hostinger's 48-month term covers the whole three-year window, its modeled 36-month total is $107.64 versus $135 for HostGator — but Hostinger's renewal is the steeper of the two once the long term ends.</p>

      <h3>Control panel and comfort level</h3>
      <p>HostGator gives you cPanel, which many people already recognise, plus a 45-day money-back guarantee and free site migration. Hostinger uses its own custom panel, which is cleaner and faster for beginners, but its cheapest tier includes chat-only support. If you want to pick up the phone, neither budget tier is the strongest choice — Bluehost's beginner plans include phone support.</p>

      <h3>Room to grow</h3>
      <p>Hostinger spans shared, VPS and cloud under one roof (Cloud Startup from $9.99/mo in our provider notes), so you can upgrade without changing companies. HostGator's shared tiers step up to Baby and Business plans, but for serious traffic or custom apps you will eventually want a VPS or managed cloud host such as Cloudways or DigitalOcean.</p>

      <div class="callout">
        <p><strong>Want to compare every budget option?</strong> See <a href="best-cheap-web-hosting.html">Best cheap web hosting</a> for the full $0–$4/mo picture, including free static hosting and predictable-renewal picks.</p>
      </div>

      <hr class="article-rule">`,
  faqs: [
    { q: "Is Hostinger cheaper than HostGator after renewal?", a: "Not necessarily. Hostinger's entry rate is lower ($2.99/mo on a 48-mo term) but it renews at $16.99/mo, while HostGator Hatchling is $3.75/mo on a 36-mo term and renews at $12.79/mo. Over the first 36 months the modeled totals are $107.64 for Hostinger and $135 for HostGator; after the intro terms expire, HostGator's renewal is lower." },
    { q: "Which is easier for a beginner, Hostinger or HostGator?", a: "Both are beginner-friendly. Hostinger's custom panel is modern and straightforward, while HostGator uses cPanel, which is familiar if you have used shared hosting before. HostGator also offers a 45-day money-back guarantee; Hostinger's cheapest tier is chat-support only." },
    { q: "Do either include a free domain?", a: "Inclusions change by plan and billing term. Bluehost includes a free domain on most plans, but Hostinger and HostGator entry promotions vary — check the checkout page before paying and confirm what the domain renews at." },
    { q: "What if I want predictable monthly pricing with no big renewal jump?", a: "Compare InterServer ($2.50 first month, then $7/mo on the monthly plan) or Verpex (Bronze renews at $6/mo). Both are covered in our InterServer vs Verpex breakdown and the 3-year cost calculator." }
  ]
});

vsPage({
  rel: "hosting/digitalocean-vs-cloudways.html",
  a: "digitalocean",
  b: "cloudways",
  subId: "vs-digitalocean-cloudways",
  title: "DigitalOcean vs Cloudways (2027) | ProductMotive",
  h1: "DigitalOcean vs Cloudways (2027): DIY cloud VPS or managed cloud?",
  lead: "Cloudways often runs on DigitalOcean infrastructure — so the real question is how much server management you want to do yourself.",
  description: "DigitalOcean vs Cloudways in 2027: $4/mo DIY droplet or $20/mo managed cloud? Compare hourly billing, workload and 3-year costs.",
  tldr: "Choose <strong>DigitalOcean</strong> if you are comfortable on the command line: a Basic Droplet is <strong>$4/mo</strong> hourly ($144 over 3 years) with no intro cliff. Choose <strong>Cloudways</strong> for managed cloud on AWS, DigitalOcean or Google Cloud: Starter is <strong>$20/mo</strong> ($720 over 3 years) with staging and backups.",
  related: [
    "hosting/best-vps-for-developers.html",
    "hosting/cloudways-vs-wpengine.html",
    "hosting/interserver-vs-verpex.html",
    "hosting/hosting-cost-calculator.html",
    "guides/shared-vs-vps-vs-cloud-hosting.html"
  ],
  sections: `      <h3>Same infrastructure, different workload</h3>
      <p>Cloudways lets you pick your underlying cloud — including DigitalOcean — and layers its management panel on top. That means the server itself is broadly comparable; what changes is who installs patches, configures caches, sets up backups and handles a broken stack at 2 a.m. DigitalOcean's Basic Droplet is $4/mo billed hourly with no contract; Cloudways Starter is $20/mo, also hourly, with management included.</p>

      <h3>The real cost difference over three years</h3>
      <p>Because neither provider plays intro-renewal games, the 3-year math is unusually simple: $4 × 36 = <strong>$144</strong> on DigitalOcean versus $20 × 36 = <strong>$720</strong> on Cloudways. That is roughly $16/mo for managed backups, staging, monitoring and a friendlier dashboard. For a solo developer who enjoys server work, that $576 is optional; for an agency juggling client sites, it is cheap insurance.</p>

      <h3>Where each one fits</h3>
      <p>DigitalOcean suits custom apps, Node.js and Python projects, and developers who want full root access and transparent per-hour pricing. It also offers App Platform from $5/mo if you want to push code without running a server. Cloudways suits WordPress sites, PHP apps and agencies that need staging and one panel for multiple servers — without hiring a sysadmin. Absolute beginners on a budget are better served by shared hosting first.</p>

      <div class="callout">
        <p><strong>Not sure you need a VPS at all?</strong> <a href="best-vps-for-developers.html">Best VPS for developers</a> covers when a $4/mo Droplet beats shared hosting — and when it doesn't.</p>
      </div>

      <hr class="article-rule">`,
  faqs: [
    { q: "Is Cloudways just a more expensive DigitalOcean?", a: "Not exactly. Cloudways can run on DigitalOcean, AWS or Google Cloud, and adds a management layer: staging, backups, monitoring, caching and support. You pay $20/mo for Starter ($0.0298/hr) instead of $4/mo for a DigitalOcean Basic Droplet ($0.00595/hr), so you are buying managed operations rather than different hardware." },
    { q: "Do either of them have a renewal price hike?", a: "No intro cliff on the entry plans we checked in January 2027. Both bill hourly/pay-as-you-go, so your bill tracks the server size and usage rather than a promotional term ending. Costs do rise if you scale up the server or add extra services." },
    { q: "Which is better for WordPress?", a: "Cloudways is the easier managed choice for WordPress, with built-in staging, backups and server-level caching. DigitalOcean can run WordPress extremely well, but you are responsible for the stack, security updates and backups (or paying for a managed image)." },
    { q: "What is the 3-year cost difference?", a: "Using published entry rates and 36 months of steady usage, DigitalOcean models to $144 and Cloudways Starter to $720 — a $576 difference over three years, or about $16/mo." }
  ]
});

vsPage({
  rel: "hosting/interserver-vs-verpex.html",
  a: "interserver",
  b: "verpex",
  subId: "vs-interserver-verpex",
  title: "InterServer vs Verpex (2027): Honest Pick | ProductMotive",
  h1: "InterServer vs Verpex (2027): which budget host renews more honestly?",
  lead: "Two budget hosts that avoid the dramatic renewal cliffs of the big promo brands — with different strengths.",
  description: "InterServer vs Verpex in 2027: $7/mo flat vs $6/mo renewal, VPS options and honest 3-year totals — no promo price shock.",
  tldr: "Choose <strong>InterServer</strong> for a published monthly rate and a cheap VPS path: <strong>$2.50 first month, then $7/mo</strong> ($247.50 over 3 years). Choose <strong>Verpex</strong> for a lower shared renewal and global data centres: Bronze renews at <strong>$6/mo</strong> ($168 modeled). Neither has steep promo cliffs.",
  related: [
    "hosting/hostinger-vs-hostgator.html",
    "hosting/best-cheap-web-hosting.html",
    "hosting/best-vps-for-developers.html",
    "hosting/hosting-cost-calculator.html",
    "guides/web-hosting-renewal-prices-explained.html"
  ],
  sections: `      <h3>Renewal honesty compared</h3>
      <p>InterServer publishes its standard monthly rate plainly: $2.50 for the first month, then $7/mo on the monthly plan. There is no long contract hiding the real price, and the renewal is visible from day one. Verpex's Bronze plan has a variable intro promotion but renews at $6/mo (Silver $10, Gold $15), so its ongoing shared price is slightly lower once the promo ends.</p>

      <h3>3-year math, with a caveat</h3>
      <p>InterServer's 36-month model is $2.50 + ($7 × 35) = <strong>$247.50</strong>. Verpex's model assumes its $2/mo entry promo lasts 12 months, then $6/mo for 24 months = <strong>$168</strong>. Because Verpex's intro discount changes by promotion and billing term, the exact first-year figure can differ — the $6/mo renewal is the number to anchor on.</p>

      <h3>Features and fit</h3>
      <p>InterServer is the more developer-friendly value pick: cheap VPS tiers, unlimited storage on standard web plans and straightforward published pricing, but a dated control panel and less hand-holding. Verpex is more beginner-oriented, with free site migrations and data centres across multiple continents, but a shorter track record as a brand. If you want phone support and guided WordPress onboarding, Bluehost is a calmer (and pricier) alternative.</p>

      <div class="callout">
        <p><strong>See the full renewal picture:</strong> our <a href="../guides/web-hosting-renewal-prices-explained.html">Web hosting renewal prices explained</a> guide shows why headline promos jump, and <a href="hosting-cost-calculator.html">the 3-year cost calculator</a> lets you compare every host side by side.</p>
      </div>

      <hr class="article-rule">`,
  faqs: [
    { q: "Which renews cheaper, InterServer or Verpex?", a: "Verpex's Bronze shared plan renews at $6/mo, slightly below InterServer's $7/mo standard monthly rate after the $2.50 first month. Both are far more predictable than hosts whose entry rate jumps to $12–$17/mo at renewal." },
    { q: "Does InterServer lock its $7/mo price?", a: "InterServer publishes $7/mo as the regular monthly rate on its Standard Web Hosting plan (checked January 2027), rather than a short intro teaser. Longer-term options are also available; confirm the exact terms at checkout." },
    { q: "Which is better for a VPS?", a: "InterServer is the stronger budget VPS choice here, with Standard VPS plans from around $6/mo and larger tiers from $12/mo in our provider notes. Verpex is focused on shared hosting; for managed cloud VPS, compare Cloudways instead." },
    { q: "How reliable is the modeled 3-year total for Verpex?", a: "Treat Verpex's $168 model as illustrative: it assumes a $2/mo intro for 12 months followed by the verified $6/mo renewal. Because the intro promotion varies, your actual first-year cost may differ, but the $6/mo renewal is verified." }
  ]
});

/* --- 3. Use-case pages --------------------------------------------------- */

function useCasePage({ rel, title, h1, lead, description, tldr, slugs, reasons, subId, faqs, sections, related }) {
  const body = [
    tableWrap("The shortlist, with real 3-year math", tableHtml(FIT_HEADERS, rowsFor(slugs, rel, subId, reasons)), rel),
    proseSection("How to choose", sections + `\n\n${hubCallout(`Want a shortlist built from your own answers? <a href="${linkTo(rel, "best-web-hosting.html")}">Take the 6-question Web Hosting Match</a> — it scores all nine providers against your site, skills, traffic and budget.`)}`),
    faqSection(faqs)
  ].join("\n\n");

  pages.push({
    rel,
    title,
    description,
    eyebrow: "Web Hosting · Use Case",
    h1,
    lead,
    crumb: h1.replace(/\s*\(2027\)\s*/, ""),
    tldr,
    itemNames: slugs.map((s) => bySlug[s].name),
    itemUrls: slugs.map((s) => bySlug[s].url),
    related,
    faqs,
    body
  });
}

useCasePage({
  rel: "hosting/best-hosting-for-woocommerce.html",
  slugs: ["cloudways", "wpengine", "hostinger", "bluehost"],
  subId: "best-woocommerce",
  title: "Best WooCommerce Hosting (2027) | ProductMotive",
  h1: "Best hosting for WooCommerce (2027)",
  lead: "A store takes real money in real time. Here is how the entry plans stack up from first launch through growth.",
  description: "Best WooCommerce hosting in 2027: Cloudways, WP Engine, Hostinger and Bluehost compared on verified prices, renewals and 3-year totals.",
  tldr: "For a new, low-traffic store, <strong>Hostinger</strong> entry shared is cheapest (<strong>$107.64</strong> over 3 years). Once orders grow, <strong>Cloudways Starter ($20/mo, $720)</strong> adds managed cloud headroom, while <strong>WP Engine Essential ($28/mo annually, $1,008)</strong> offers fully managed WordPress with staging and expert support.",
  related: [
    "hosting/best-wordpress-hosting.html",
    "hosting/cloudways-vs-wpengine.html",
    "hosting/best-cheap-web-hosting.html",
    "hosting/hosting-cost-calculator.html"
  ],
  reasons: {
    cloudways: "Managed cloud headroom with staging and backups; pay-as-you-go",
    wpengine: "Fully managed WordPress with staging, security and expert support",
    hostinger: "Lowest entry cost for a brand-new, low-traffic store",
    bluehost: "Beginner-friendly WordPress onboarding and an Online Store tier"
  },
  sections: `      <h3>Start lean, upgrade before the traffic spike</h3>
      <p>A brand-new WooCommerce store with a handful of products does not need a $100/mo server. Hostinger's $2.99/mo entry shared plan (48-mo term, renews $16.99/mo) or Bluehost Starter ($3.99/mo on a 36-mo term, renews $11.49/mo) is enough to launch and learn — as long as you keep plugins light and expect to upgrade before a big promotion.</p>

      <h3>When to move to managed cloud or managed WordPress</h3>
      <p>When checkout slows during sales, or you are running multiple storefronts for clients, shared neighbours become a business risk. Cloudways Starter from $20/mo gives you a dedicated managed cloud server (choose DigitalOcean, AWS or Google Cloud) with staging, backups and monitoring; its hourly billing means you can scale up for a campaign and back down afterwards. WP Engine Essential from $28/mo billed annually ($336/yr) is the more hands-off WordPress option, with managed updates, security and staging included.</p>

      <h3>What to check before you buy</h3>
      <p>Confirm the renewal rate, whether automated backups cost extra, how staging works, and where your data centre sits relative to your customers. Also keep your domain registered separately from your host so a migration never puts your storefront offline. See <a href="hosting-cost-calculator.html">the 3-year cost calculator</a> to model the renewal math before committing to a long term.</p>

      <div class="callout">
        <p><strong>Running WordPress without a store?</strong> Compare the broader shortlist in <a href="best-wordpress-hosting.html">Best WordPress hosting</a>, or use <a href="cloudways-vs-wpengine.html">Cloudways vs WP Engine</a> if those are your two finalists.</p>
      </div>

      <hr class="article-rule">`,
  faqs: [
    { q: "What is the cheapest reliable hosting for a new WooCommerce store?", a: "Hostinger's entry shared plan ($2.99/mo on a 48-mo term, modeled 3-year total $107.64) is the lowest-cost checked starting point, with Bluehost Starter ($3.99/mo on a 36-mo term, $143.64) close behind. Both are fine for a new, low-traffic store; plan to move to managed cloud or managed WordPress as orders grow." },
    { q: "Is Cloudways or WP Engine better for WooCommerce?", a: "Cloudways Starter ($20/mo, pay-as-you-go) gives you managed cloud infrastructure on your choice of provider with hourly scaling — good for stores with spiky traffic. WP Engine Essential ($28/mo billed annually) is WordPress-only but more hands-off, with managed updates, security and staging. Pick Cloudways for infrastructure flexibility, WP Engine for managed WordPress simplicity." },
    { q: "Why does shared hosting struggle with WooCommerce?", a: "WooCommerce runs database queries on every checkout and shares server resources with other sites. During a traffic spike or a busy sale, CPU and memory limits on cheap shared plans can slow checkout — which costs real sales. Managed cloud and managed WordPress plans isolate your store's resources." },
    { q: "How much does WooCommerce hosting really cost over three years?", a: "Using published entry rates and 36 months of steady usage: Hostinger models to $107.64 (48-mo intro term), Bluehost to $143.64, Cloudways Starter to $720 and WP Engine Essential to $1,008. These are models from verified rates, not live checkout quotes; add domain and add-on costs separately." }
  ]
});

useCasePage({
  rel: "hosting/best-vps-for-developers.html",
  slugs: ["digitalocean", "interserver", "cloudways", "hostinger"],
  subId: "best-vps-dev",
  title: "Best VPS for Developers (2027) | ProductMotive",
  h1: "Best VPS for developers (2027)",
  lead: "Root access, predictable billing and honest pricing — from a $4/mo droplet to managed cloud.",
  description: "Best VPS for developers in 2027: DigitalOcean, InterServer, Cloudways and Hostinger compared for Node.js, Python, root access and price.",
  tldr: "For hands-on developers, <strong>DigitalOcean</strong> is the cleanest start: a Basic Droplet is <strong>$4/mo</strong> with no contract or intro cliff (modeled 3-year total <strong>$144</strong>). For cheap self-managed capacity, <strong>InterServer</strong> offers a Standard VPS from around $6/mo. For cloud power without server admin, <strong>Cloudways Starter</strong> begins at <strong>$20/mo</strong> (<strong>$720</strong> over 3 years).",
  related: [
    "hosting/digitalocean-vs-cloudways.html",
    "hosting/cloudways-vs-wpengine.html",
    "hosting/interserver-vs-verpex.html",
    "hosting/best-cheap-web-hosting.html",
    "guides/shared-vs-vps-vs-cloud-hosting.html"
  ],
  reasons: {
    digitalocean: "From $4/mo hourly, root access, excellent docs and no intro cliff",
    interserver: "Very cheap self-managed VPS tiers and published renewal rates",
    cloudways: "Managed VPS on AWS, DigitalOcean or Google Cloud with staging",
    hostinger: "Budget shared/VPS/cloud progression under one account"
  },
  sections: `      <h3>Unmanaged vs managed: the real decision</h3>
      <p>A VPS gives you root access and a blank slate — ideal for a Node.js API, a Python app, a background worker or a staging environment. DigitalOcean's Basic Droplet at $4/mo (billed at $0.00595/hr) is deliberately simple and predictable: you get the server, and you install and secure everything. InterServer's Standard VPS starts around $6/mo in our provider notes if you want even cheaper self-managed capacity, with a no-frills interface. Cloudways starts at $20/mo and runs managed servers on top of DigitalOcean, AWS or Google Cloud, handling patches, backups, staging and monitoring for you.</p>

      <h3>Why hourly billing matters for developers</h3>
      <p>Both DigitalOcean and Cloudways bill by the hour, so a test server can be spun up for a weekend and destroyed without paying for a full annual term. That is a big advantage over traditional shared hosts that demand a 36- or 48-month commitment for the advertised rate. InterServer's $2.50 first month / $7/mo shared plan is the exception on this list for predictable month-to-month shared pricing.</p>

      <h3>When to skip the VPS entirely</h3>
      <p>If your site is plain HTML/CSS, <a href="best-cheap-web-hosting.html">free static hosting is genuinely $0/mo</a>. If you are running WordPress but do not want to maintain Linux, nginx and Redis yourself, managed cloud (Cloudways) or managed WordPress (WP Engine) will save more hours than the server price difference costs. See <a href="digitalocean-vs-cloudways.html">DigitalOcean vs Cloudways</a> for the side-by-side breakdown.</p>

      <hr class="article-rule">`,
  faqs: [
    { q: "What is the cheapest VPS worth using?", a: "DigitalOcean's Basic Droplet starts at $4/mo ($0.00595/hr) with transparent hourly billing and no contract — the lowest-friction real VPS we checked. InterServer's Standard VPS starts around $6/mo if you want slightly more for less, with a more dated panel." },
    { q: "Is a VPS better than shared hosting for a small site?", a: "Only if you need root access, custom software or dedicated resources. A static site should use free static hosting ($0), and a simple WordPress blog is cheaper and easier on shared hosting. A VPS shines for Node.js, Python, custom apps and agencies hosting multiple projects." },
    { q: "How much does a developer VPS cost over 3 years?", a: "DigitalOcean's Basic Droplet models to $144 over 36 months at $4/mo with no renewal jump. Cloudways Starter models to $720 over the same period, which includes managed backups, staging and monitoring." },
    { q: "Can I move from shared hosting to a VPS later?", a: "Yes. Keep your domain at an independent registrar, take regular backups and migrate the site to the new server before switching DNS. Moving WordPress between hosts is routine; custom apps need their environment (PHP/Node version, database, cron jobs) recreated on the VPS." }
  ]
});

useCasePage({
  rel: "hosting/best-cheap-web-hosting.html",
  slugs: ["free-static", "hostinger", "verpex", "interserver", "hostgator", "bluehost"],
  subId: "best-cheap",
  title: "Best Cheap Web Hosting (2027) | ProductMotive",
  h1: "Best cheap web hosting (2027): what it really costs over 3 years",
  lead: "The lowest headline price is not always the cheapest host — especially once the intro term ends.",
  description: "Best cheap web hosting under $5/mo in 2027: $0 static tiers, Hostinger, Verpex and InterServer compared with real renewal prices.",
  tldr: "For plain HTML/CSS, <strong>Cloudflare Pages / Netlify are $0/mo</strong>. For cheap WordPress hosting, <strong>Hostinger</strong> has the lowest modeled 3-year total (<strong>$107.64</strong> at $2.99/mo on a 48-mo term) but renews at $16.99/mo. For calmer pricing, <strong>Verpex</strong> (renews $6/mo) and <strong>InterServer</strong> ($7/mo) are steadier.",
  related: [
    "hosting/hostinger-vs-bluehost.html",
    "hosting/hostinger-vs-hostgator.html",
    "hosting/interserver-vs-verpex.html",
    "hosting/hosting-cost-calculator.html",
    "guides/web-hosting-renewal-prices-explained.html"
  ],
  reasons: {
    "free-static": "Truly $0/mo for HTML/CSS sites, with free SSL and CDN",
    hostinger: "Lowest modeled 3-year paid total; modern panel",
    verpex: "Bronze renews at $6/mo, with free migrations and global servers",
    interserver: "$2.50 first month, then a published $7/mo monthly rate",
    hostgator: "Familiar cPanel and a 45-day money-back guarantee",
    bluehost: "Guided WordPress onboarding, phone support and free domain on most plans"
  },
  sections: `      <h3>First, ask whether you need paid hosting at all</h3>
      <p>If your site is plain HTML, CSS and a little JavaScript — a portfolio, landing page or small brochure site — <strong>free static hosting is the cheapest possible answer</strong>. Cloudflare Pages, Netlify and GitHub Pages serve it from a global CDN with free SSL for $0/mo. Paying $3/mo for shared hosting to run static files is an unnecessary bill, and there is no renewal cliff because there is no payment.</p>

      <h3>The cheap-shared-hosting trap: the renewal cliff</h3>
      <p>Every paid entry plan on this shortlist starts under $5/mo on its intro term. Hostinger's $2.99/mo (48-mo term) looks unbeatable, and over the first 36 months its modeled total of $107.64 is the lowest. But its renewal is $16.99/mo — nearly six times the intro price. HostGator ($3.75/mo, renews $12.79/mo) and Bluehost ($3.99/mo, renews $11.49/mo) also jump. Cheap only stays cheap if you either move on at renewal or accept the new rate.</p>

      <h3>The calmer budget options</h3>
      <p>Verpex Bronze renews at $6/mo (modelled $168 over three years assuming a $2/mo intro for 12 months) and InterServer is $2.50 for the first month, then a published $7/mo (modeled $247.50). Neither has a dramatic teaser-to-renewal jump, and InterServer's month-to-month billing means you are not locked into a long term to get a fair price. Use <a href="hosting-cost-calculator.html">the 3-year cost calculator</a> to model all nine hosts with your own term assumptions.</p>

      <div class="callout">
        <p><strong>Free domain or phone support matter more than $1/mo?</strong> <a href="hostinger-vs-bluehost.html">Hostinger vs Bluehost</a> and <a href="interserver-vs-verpex.html">InterServer vs Verpex</a> break down those trade-offs, or <a href="../best-web-hosting.html">run the six-question match</a> for your exact situation.</p>
      </div>

      <hr class="article-rule">`,
  faqs: [
    { q: "What is the genuinely cheapest web hosting?", a: "For static HTML/CSS sites, Cloudflare Pages, Netlify or GitHub Pages free tiers cost $0/mo with free SSL and a CDN. For WordPress or server-side sites, Hostinger's $2.99/mo entry plan on a 48-mo term has the lowest modeled 3-year total of the paid hosts at $107.64." },
    { q: "Why did my cheap hosting bill triple at renewal?", a: "Most budget shared hosts advertise a promotional intro rate tied to a long signup term (12, 36 or 48 months). After that term they bill the standard renewal rate — for example Hostinger $2.99/mo to $16.99/mo, or Bluehost $3.99/mo to $11.49/mo. Always check the renewal figure before signing up." },
    { q: "Which cheap host has the most predictable price?", a: "InterServer publishes $2.50 for the first month and $7/mo thereafter on its monthly plan, and Verpex Bronze renews at $6/mo. Both avoid the steep renewal jumps of long-term promo plans. DigitalOcean's $4/mo hourly Droplet is also flat, though it is an unmanaged VPS." },
    { q: "Is a 48-month term a good deal?", a: "It avoids a renewal increase for four years and gives the lowest headline rate, but you pay up front and are locked in. Only choose it if you are sure the host fits and you have read the exact renewal rate that follows." }
  ]
});

/* --- 4. AEO Guides ------------------------------------------------------- */

{
  const rel = "guides/shared-vs-vps-vs-cloud-hosting.html";
  const L = (to) => linkTo(rel, to);
  const typeRows = cfg.types.map((t) => {
    const sample = {
      shared: "Hostinger entry $2.99/mo (48-mo term); Bluehost $3.99/mo (36-mo)",
      static: "Cloudflare Pages / Netlify free tier $0/mo",
      vps: "DigitalOcean Basic Droplet from $4/mo; InterServer VPS from ~$6/mo",
      cloud: "Cloudways Starter from $20/mo (hourly)",
      "managed-wp": "WP Engine Essential from $28/mo billed annually"
    }[t.id];
    return `            <tr>
              <td data-label="Hosting type"><strong>${esc(t.name)}</strong></td>
              <td data-label="What it is">${esc(t.tagline)}</td>
              <td data-label="Verified entry price">${esc(sample)}</td>
              <td data-label="Skill needed">${esc({ shared: "Beginner", static: "Beginner–mid", vps: "Expert", cloud: "Mid–expert", "managed-wp": "Beginner–mid" }[t.id])}</td>
            </tr>`;
  }).join("\n");
  const table = `    <section class="section section--tint" aria-labelledby="cmp-title">
      <div class="container">
        <div class="content-head">
          <h2 id="cmp-title">The five hosting types, side by side</h2>
          <p class="section-lead">The type you pick matters more than the brand. Prices are verified entry-level USD/month from January 2027 provider pages.</p>
        </div>
        <div class="cmp-wrap">
          <table class="cmp-table">
${tableHtml(["Hosting type", "What it is", "Verified entry price", "Skill needed"], typeRows)}
          </table>
        </div>
        <p class="fineprint">Some links are affiliate links — we may earn a commission at no extra cost to you. Entry prices depend on term and promotions; confirm current rates with each provider. See our <a href="${L("affiliate-disclosure.html")}">Affiliate Disclosure</a>.</p>
      </div>
    </section>`;

  const faqs = [
    { q: "What is the difference between shared, VPS and cloud hosting?", a: "Shared hosting puts many sites on one server (cheapest, simplest, limited headroom). A VPS gives you a dedicated virtual slice with root access (more power, you maintain it). Cloud hosting spreads your site across a cloud infrastructure with on-demand scaling; managed cloud adds patches, backups and monitoring for a higher monthly fee." },
    { q: "Do I need VPS or cloud hosting for a small WordPress blog?", a: "Usually not. A low-traffic WordPress blog runs comfortably on shared hosting ($2.99–$3.99/mo intro at Hostinger or Bluehost), or free static hosting if you do not need WordPress at all. Move up when you hit resource limits, need staging/backups, or expect traffic spikes that would slow a shared server." },
    { q: "What is managed WordPress hosting?", a: "WordPress-specific hosting where the provider handles updates, security, backups and performance tuning — for example WP Engine Essential from $28/mo billed annually. It costs more than shared hosting but removes server maintenance, which matters most for business and store sites." },
    { q: "Which hosting type has the most predictable pricing?", a: "Free static hosting ($0) and hourly cloud/VPS plans such as DigitalOcean's $4/mo Basic Droplet or Cloudways' $20/mo Starter have no intro-to-renewal cliff. Traditional shared promos often renew several times higher after 12–48 months — use our 3-year cost calculator to check." }
  ];

  const body = [
    table,
    proseSection("Which type fits your situation", [
      "      <h3>Start with what your site actually needs</h3>",
      "      <p>Match the hosting type to your software and traffic, not to a brand name. Plain HTML/CSS needs no server bill at all. WordPress, a site builder or a small business site works well on shared hosting. A custom Node.js or Python app needs a VPS or an app platform. A growing store or agency benefits from managed cloud or managed WordPress.</p>",
      "      <h3>Shared hosting: cheap, simple, shared neighbours</h3>",
      "      <p>Shared hosting gives you a control panel, one-click installs and email at the lowest entry price — Hostinger from $2.99/mo (48-mo term) or Bluehost Starter from $3.99/mo (36-mo term). The trade-off is that you share CPU and memory with other accounts, and promotional rates jump at renewal. Fine for a blog or small business site; risky for a busy checkout.</p>",
      "      <h3>VPS: full control, full responsibility</h3>",
      "      <p>A VPS like DigitalOcean's $4/mo Basic Droplet gives you root access and dedicated resources at a fair hourly price. You also own OS patches, firewall configuration, backups and uptime. If that sounds fun, it is the best value in hosting; if it sounds like a second job, look at managed options.</p>",
      "      <h3>Managed cloud and managed WordPress: paying for time</h3>",
      "      <p>Cloudways Starter from $20/mo layers staging, backups, monitoring and support on top of cloud servers you choose (including DigitalOcean). WP Engine Essential from $28/mo billed annually does the same specifically for WordPress. Both cost more than a bare VPS, but they remove the sysadmin workload and scale more gracefully when traffic spikes.</p>",
      `      <div class="callout">
        <p><strong>Not sure which type fits?</strong> <a href="${L("best-web-hosting.html")}">Our six-question Web Hosting Match</a> pins down the right type first, then recommends the strongest provider of that type plus one compatible alternative. You can also compare renewal math in <a href="${L("hosting/hosting-cost-calculator.html")}">the 3-year cost calculator</a>.</p>
      </div>`,
      "      <hr class=\"article-rule\">"
    ].join("\n")),
    faqSection(faqs)
  ].join("\n\n");

  pages.push({
    rel,
    title: "Shared vs VPS vs Cloud Hosting (2027) | ProductMotive",
    description: "Shared vs VPS vs cloud vs managed WordPress hosting: verified entry prices, skill levels and 3-year renewal costs explained plainly.",
    eyebrow: "Web Hosting · Guide",
    h1: "Shared vs VPS vs cloud hosting: which do you actually need?",
    lead: "Five hosting types, the verified entry price of each, and the skill level they expect — without the jargon.",
    crumb: "Shared vs VPS vs Cloud Hosting",
    tldr: "Pick <strong>free static ($0/mo)</strong> for HTML/CSS, <strong>shared ($2.99–$3.99/mo intro)</strong> for a WordPress blog, a <strong>VPS ($4/mo at DigitalOcean)</strong> for root access, <strong>managed cloud ($20/mo at Cloudways)</strong> for a growing store or agency, and <strong>managed WordPress ($28/mo at WP Engine)</strong> for hands-off maintenance.",
    itemNames: cfg.types.map((t) => t.name),
    related: [
      "hosting/best-vps-for-developers.html",
      "hosting/best-wordpress-hosting.html",
      "hosting/hosting-cost-calculator.html",
      "guides/web-hosting-renewal-prices-explained.html"
    ],
    faqs,
    body
  });
}

{
  const rel = "guides/web-hosting-renewal-prices-explained.html";
  const L = (to) => linkTo(rel, to);
  const rows = cfg.hosts.filter((h) => h.slug !== "free-static").map((h) => {
    const e = cfg.estimates[h.slug];
    return `            <tr>
              <td data-label="Provider"><strong>${esc(h.name)}</strong></td>
              <td data-label="Intro /mo">${esc(money(e.introMonthly))} (${esc(e.termMonths === 1 ? "1st month" : e.termMonths + "-mo term")})</td>
              <td data-label="Est. renewal /mo">${esc(money(e.renewalMonthly))}</td>
              <td data-label="Jump">${esc(e.renewalMonthly > e.introMonthly ? money(e.renewalMonthly - e.introMonthly) + "/mo more" : "No jump")}</td>
              <td data-label="3-year total (est.)"><strong>${esc(money(threeYear(e).total))}</strong></td>
            </tr>`;
  }).join("\n");

  const faqs = [
    { q: "Why do web hosting renewal prices jump so much?", a: "Shared hosts often sell long-term introductory promotions to win customers, subsidised by the expectation that many people will stay and pay the standard rate later. A 36- or 48-month term also lets them advertise a very low monthly figure while collecting several years of revenue up front. The renewal rate — not the intro price — is the provider's normal price." },
    { q: "Which web hosts have the smallest renewal increase?", a: "In our checked January 2027 dataset, DigitalOcean ($4/mo hourly), Cloudways Starter ($20/mo hourly) and WP Engine Essential ($28/mo billed annually) have flat entry pricing with no intro cliff. InterServer ($2.50 first month, then $7/mo) and Verpex (Bronze renews $6/mo) publish modest, predictable rates compared with Hostinger ($2.99 to $16.99/mo), HostGator ($3.75 to $12.79/mo) and Bluehost ($3.99 to $11.49/mo)." },
    { q: "How can I avoid a renewal shock?", a: "Read the renewal price before signing up, model the 3-year total, keep your domain at an independent registrar, and set a calendar reminder 60 days before the term ends. If the renewal is too high, migrate the site during the notice window instead of accepting an automatic annual charge." },
    { q: "Are long 36- or 48-month terms a bad idea?", a: "Not automatically. They can be a good deal if you have checked the renewal rate and are confident in the host, because they freeze the intro price for the whole period. They are a bad idea if you only picked the host for the headline price and have not compared what the bill becomes afterwards." }
  ];

  const body = [
    tableWrap("Intro price vs renewal price: all paid hosts", tableHtml(["Provider", "Intro /mo", "Est. renewal /mo", "Jump", "3-year total (est.)"], rows), rel, "Verified January 2027 from official provider pages or manual checks; 3-year totals are modeled from each provider's published intro term."),
    proseSection("Why the price doubles (or triples)", [
      "      <h3>The intro rate is a term-dependent promotion</h3>",
      "      <p>When you see \"$2.99/mo\" for shared hosting, the fine print usually says the price applies to a 48-month signup paid up front. After those 48 months, billing switches to the standard monthly rate — $16.99/mo in Hostinger's case. Bluehost Starter is $3.99/mo on a 36-mo term and renews at $11.49/mo; HostGator Hatchling is $3.75/mo on a 36-mo term and renews at $12.79/mo. None of these are hidden fees; they are the normal pricing model of promotional shared hosting.</p>",
      "      <h3>Why a 3-year total tells the truth faster</h3>",
      "      <p>Comparing monthly intro prices hides the thing that actually affects your wallet. Modeling 36 months with each provider's real term length puts the options on one scale: Hostinger $107.64, HostGator $135, Bluehost $143.64, DigitalOcean $144, Verpex $168, InterServer $247.50, Cloudways $720 and WP Engine $1,008. Notice that the \"cheapest\" intro host (Hostinger) stays cheapest over three years only because its 48-month term covers the entire window — its renewal is the highest of the budget shared group.</p>",
      "      <h3>How to protect yourself at renewal</h3>",
      "      <p>First, check the renewal rate before you buy, not when the bill arrives. Second, register your domain separately from your hosting, so switching hosts never risks losing your domain. Third, set a reminder about 60 days before your term ends — most providers let you cancel or migrate before an automatic renewal charge. Fourth, if you genuinely want predictable month-to-month pricing, consider flat-rate options such as DigitalOcean's $4/mo Droplet or InterServer's published $7/mo standard rate instead of a long promotional contract.</p>",
      `      <div class="callout">
        <p><strong>Run the numbers yourself:</strong> <a href="${L("hosting/hosting-cost-calculator.html")}">the 3-year hosting cost calculator</a> lets you switch providers and term assumptions, or <a href="${L("best-web-hosting.html")}">take the six-question Web Hosting Match</a> to find a host that fits your site and budget before you commit.</p>
      </div>`,
      "      <hr class=\"article-rule\">"
    ].join("\n")),
    faqSection(faqs)
  ].join("\n\n");

  pages.push({
    rel,
    title: "Why Hosting Renewal Prices Jump (2027) | ProductMotive",
    description: "Why does web hosting double at renewal? Compare verified intro and renewal rates for 8 paid hosts, see 3-year totals and avoid shocks.",
    eyebrow: "Web Hosting · Guide",
    h1: "Why web hosting renewal prices jump — and what 3 years really costs",
    lead: "The headline monthly price is a promotional rate tied to a term. Here is the renewal reality for every host we track.",
    crumb: "Web Hosting Renewal Prices Explained",
    tldr: "Intro rates are long-term promos, not permanent prices: <strong>Hostinger</strong> jumps $2.99 to <strong>$16.99/mo</strong>, <strong>HostGator</strong> $3.75 to <strong>$12.79/mo</strong>, and <strong>Bluehost</strong> $3.99 to <strong>$11.49/mo</strong>. <strong>DigitalOcean ($4/mo)</strong>, <strong>Cloudways ($20/mo)</strong> and <strong>WP Engine ($28/mo)</strong> have no intro cliff; <strong>InterServer</strong> and <strong>Verpex</strong> rise modestly.",
    itemNames: ["Hostinger", "HostGator", "Bluehost", "DigitalOcean", "InterServer", "Verpex", "Cloudways", "WP Engine"],
    itemUrls: ["hostinger", "hostgator", "bluehost", "digitalocean", "interserver", "verpex", "cloudways", "wpengine"].map((s) => bySlug[s].url),
    related: [
      "hosting/hosting-cost-calculator.html",
      "hosting/best-cheap-web-hosting.html",
      "hosting/interserver-vs-verpex.html",
      "hosting/hostinger-vs-bluehost.html",
      "guides/shared-vs-vps-vs-cloud-hosting.html"
    ],
    faqs,
    body
  });
}

/* 6. Write generated pages ------------------------------------------------ */

for (const p of pages) {
  const out = path.join(ROOT, p.rel);
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, chrome(p.rel, p), "utf8");
  console.log("Wrote", p.rel);
}
console.log(`Generated ${pages.length} Web Hosting cluster pages.`);
