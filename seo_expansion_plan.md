# ProductMotive — SEO & AEO (LLM) Affiliate Expansion Plan

> [!IMPORTANT]
> **Goal:** Turn ProductMotive from a single-vertical demo (`best-web-hosting.html`) into a scalable, search- and answer-engine-optimized affiliate decision platform that ranks in Google **and** gets cited by LLMs (ChatGPT, Perplexity, Gemini, Claude, Google AI Overviews), converting traffic through interactive matching quizzes, calculators, and comparison pages.
---

## 1. Current SEO Audit (Baseline from Codebase)

| Area | Current State | SEO Impact & Fix Needed |
| :--- | :--- | :--- |
| **Sitemap** | [sitemap.xml](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/sitemap.xml) only lists `/` and `/best-web-hosting.html`. | Google is not guided to `categories.html`, `guides.html`, `guides/*`, `comparisons.html`, `how-it-works.html`, or `about.html`. **Fix:** Include all indexable canonical pages with accurate `lastmod`. |
| **Crawlability & JS Rendering (Critical for SEO + AEO)** | [best-web-hosting.html](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/best-web-hosting.html) has a great `<noscript>` fallback, and static copy is in HTML. However, dynamic host cards & comparison tables (`#cmp-body`, `#host-grid`) are rendered client-side by [hosting.js](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/assets/js/hosting.js). | Many LLM crawlers and AI search fetchers (Perplexity, ChatGPT-User, ClaudeBot) **do not execute JavaScript**. Without static HTML, LLMs miss your entire 9-host comparison table, pricing, and pros/cons. **Fix:** Pre-render comparison tables, TL;DR verdicts, and host summaries directly in static HTML (progressive enhancement). |
| **Category Dead-Ends** | [match.js](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/assets/js/match.js) routes every category (`Technology`, `Software`, `Business`, `Travel`, etc.) to `best-web-hosting.html`. | High bounce rate & pogo-sticking if users land looking for software/gear and get web hosting. **Fix:** Build dedicated category hubs or route only active verticals. |
| **Orphan / Unlinked Pages** | [ai-course-resources.html](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/ai-course-resources.html) has no internal links from the main site and uses a completely different visual theme. | Zero organic equity flows to it. **Fix:** Either integrate it into the `Software / AI` cluster with consistent branding or keep it strictly as a noindexed lead-magnet landing page (`noindex, nofollow`). |
| **Schema Markup** | `index.html` has `Organization` + `WebSite`; `best-web-hosting.html` has `FAQPage` + `BreadcrumbList`. | Missing `ItemList` / `Product` / `SoftwareApplication` / `HowTo` / `Article` schema on comparison and guide pages. |
| **Affiliate Link Hygiene** | Raw affiliate URLs (`sjv.io`, `pxf.io`, `shareasale.com`, `jdoqocy.com`, etc.) are placed directly in `data-hosting.js`. | Missing `rel="sponsored nofollow noopener"` on rendered `<a>` tags and missing SubID tracking for conversion attribution. |

---

## 2. Hub-and-Spoke Site Architecture

To rank in competitive affiliate niches, avoid flat, isolated pages. Use a **Hub-and-Spoke (Topic Cluster)** structure where informational guides and "Vs." comparisons pass internal link equity up to your high-converting **Money Hubs (Quiz + Comparison pages)**.

```mermaid
flowchart TD
    Home["Homepage (/)"] --> HubHost["Money Hub: /best-web-hosting.html"]
    Home --> HubAI["Money Hub: /best-ai-tools.html"]
    Home --> HubEmail["Money Hub: /best-email-marketing.html"]
    Home --> HubVPN["Money Hub: /best-vpn.html"]

    HubHost --> H1["Spoke: /hosting/hostinger-vs-bluehost.html"]
    HubHost --> H2["Spoke: /hosting/cloudways-vs-wpengine.html"]
    HubHost --> H3["Spoke: /hosting/best-wordpress-hosting.html"]
    HubHost --> H4["Spoke: /hosting/hosting-cost-calculator.html"]
    HubHost --> H5["Guide: /guides/shared-vs-vps-hosting.html"]

    HubAI --> A1["Spoke: /ai/best-ai-writing-tools.html"]
    HubAI --> A2["Spoke: /ai/best-ai-automation-tools.html"]
    HubAI --> A3["Guide: /guides/how-to-choose-ai-stack.html"]
```

### Why this works for SEO
* **Topical Authority:** Google sees 6–10 interconnected pages around "Web Hosting" instead of 1 lonely page.
* **Intent Matching:** Users searching *"Hostinger vs Bluehost"* don't want a 6-question quiz first—they want a head-to-head breakdown with a CTA to take the quiz if they're still unsure.
* **Internal Linking:** Every spoke links back to its Hub with descriptive anchor text (e.g., *"Find your exact host with our 6-question Web Hosting Match"*).

---

## 3. Keyword & Search Intent Strategy

Target **4 tiers of commercial intent** instead of fighting Wikipedia/Forbes for broad head terms:

| Intent Tier | Example Keywords | Target Page Type | Conversion Potential |
| :--- | :--- | :--- | :--- |
| **1. Head-to-Head ("Vs.")** | `hostinger vs bluehost`, `cloudways vs wp engine`, `nordvpn vs surfshark` | Dedicated comparison pages | **Very High** (user is ready to buy, just picking A or B) |
| **2. Use-Case ("Best X for Y")** | `best web hosting for woocommerce`, `best vps for nodejs`, `best email marketing for creators` | Filtered/focused landing pages | **High** (specific problem = clear winner) |
| **3. Interactive Tool / Calculator** | `web hosting renewal cost calculator`, `shopify vs woocommerce cost calculator` | Embedded or standalone calculators | **High** (earns backlinks + exposes hidden fees to drive clicks) |
| **4. Informational / Problem-Aware** | `do i need managed wordpress hosting`, `how much traffic can shared hosting handle` | Guides (`/guides/*`) | **Medium** (feeds top-of-funnel users into the quiz) |

---

## 4. Prioritized Vertical Expansion (Highest Affiliate ROI)

Your current engine ([hosting.js](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/assets/js/hosting.js)) is built for **service/software matching**. Expanding into recurring SaaS and high-CPA digital tools will earn significantly more per 1,000 visitors than physical Amazon products.

1. **Vertical 1: Deepen Web Hosting (Immediate)**
   * You already have 8 active affiliate programs integrated. Build out the supporting cluster (`Hostinger vs Bluehost`, `Cloudways vs WP Engine`, `Best Hosting for WooCommerce`, `3-Year Hosting Cost Calculator`) before starting from scratch elsewhere.
2. **Vertical 2: Email Marketing & Creator Tools (`Business` / `Software`)**
   * **Programs:** Kit (ConvertKit), Beehiiv, ActiveCampaign, MailerLite, Brevo (20–30% recurring).
   * **Quiz Questions:** List size, monetization model (newsletter, courses, e-commerce), automation complexity, budget.
3. **Vertical 3: AI & Automation Software (`Software`)**
   * **Programs:** Make.com, Zapier, ElevenLabs, Descript, Jasper, Writesonic (recurring SaaS commissions).
   * **Tie-in:** Bridges directly with your existing [ai-course-resources.html](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/ai-course-resources.html) lead magnet.
4. **Vertical 4: VPNs & Password Managers (`Software` / `Security`)**
   * **Programs:** NordVPN, Surfshark, Proton VPN, 1Password (high CPA / 30–40%+ rev share).
   * **Quiz Questions:** Primary use (streaming, privacy, remote work, travel), number of devices, OS, budget.
5. **Vertical 5: Travel eSIMs & Nomad Insurance (`Travel`)**
   * **Programs:** Airalo, Holafly, Saily, SafetyWing.
   * **Quiz Questions:** Destination region, trip duration, data usage, coverage needs.

---

## 5. On-Page SEO, Technical & Conversion Standards

Every new or updated page should follow these rules:

1. **URL & File Naming:** Clean, lowercase, keyword-focused slugs (e.g., `/hosting/hostinger-vs-bluehost.html` or `/best-email-marketing.html`).
2. **Title & Meta Description Formula:**
   * **Money Hubs:** `Best [Category] for Your Needs ([Year] Match) | ProductMotive`
   * **Vs. Pages:** `[Product A] vs [Product B] ([Year]): Honest Comparison & Winner`
   * **Meta Descriptions:** Include the core benefit + interactive angle (*"Answer 6 questions..."* or *"Compare real 3-year renewal costs..."*).
3. **Affiliate Link Compliance & Tracking:**
   * Every outbound affiliate `<a>` tag generated by JS must include `rel="sponsored nofollow noopener"` and `target="_blank"`.
   * Append placement SubIDs dynamically (e.g., `subId1=quiz-top`, `subId1=cmp-table`, `subId1=card-grid`) so affiliate dashboards show which UI element converts best.
4. **Structured Data (JSON-LD):**
   * Keep `BreadcrumbList` and `FAQPage` on every vertical hub and comparison page.
   * Add `Article` schema (with `datePublished` and `dateModified`) on all `/guides/*` and `Vs.` pages to signal freshness.
5. **Core Web Vitals & Static Pre-rendering:**
   * Keep the zero-dependency architecture—it's already fast.
   * Ensure comparison tables and top product summaries exist in static HTML (or are generated at build time) so Googlebot indexes product names, pricing, and pros/cons without waiting for JS execution.

---

## 6. AEO (Answer Engine Optimization) Strategy for LLM Citations

To get cited when users ask ChatGPT, Perplexity, Gemini, or Claude *"What is the best web hosting for a small WordPress site?"* or *"Hostinger vs Bluehost renewal cost"*, ProductMotive needs to be **machine-readable without JavaScript** and structured as a **high-trust, primary-data source**.

### A. AI Crawler Access & `llms.txt` Standard
1. **Add `/llms.txt` at the site root:** A clean Markdown directory designed for LLMs summarizing what ProductMotive is, its scoring methodology, and direct links to each vertical hub and comparison table.
2. **Add `/llms-full.txt` (optional/generated):** A consolidated Markdown file containing your verified comparison tables (pricing, renewal rates, best-for verdicts, trade-offs) so AI agents can ingest your exact data in one fetch.
3. **Explicit AI Bot Directives in [robots.txt](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/robots.txt):** Keep `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `Google-Extended`, and `ClaudeBot` explicitly allowed so your pages are eligible for live AI search citations.

### B. Static HTML Pre-Rendering (The #1 Technical AEO Fix)
* Right now, `#cmp-body` and `#host-grid` in [best-web-hosting.html](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/best-web-hosting.html) are empty in the raw HTML and populated by [hosting.js](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/assets/js/hosting.js).
* **Fix:** Render the default comparison `<table>` and top host summaries as **real static HTML** in the page, and let JS enhance/filter/highlight them. That way, `curl` / LLM fetchers see 100% of your structured data immediately.

### C. Citation-Ready Content Patterns ("Extractable Answers")
LLMs extract concise, unambiguous claims backed by numbers and trade-offs:
1. **Quick Verdict / TL;DR Box (Top of every Hub & Vs. page):** A 40–60 word summary mapping *User Persona → Winner → Price/Trade-off* (e.g., *"For budget WordPress sites, Hostinger (\$2.99/mo intro, renews ~2×) offers the best speed-to-price ratio. For growing stores or agencies, Cloudways (\$11/mo+) avoids shared-server slowdowns. Static HTML sites should use Cloudflare Pages for \$0/mo."*).
2. **Semantic HTML Tables (`<table>` with `<thead>`/`<th>`):** Never use `<div>` grids for comparison data. Use clear column headers (`Provider`, `Hosting Type`, `Intro Price`, `Renewal Reality`, `Best For`, `Main Trade-off`).
3. **Original Quantitative Data:** LLMs preferentially cite unique calculations they can't find in generic listicles. Publishing **3-Year True Total Cost** figures (e.g., *"Hostinger 36-month total vs. Bluehost 36-month total"*) makes ProductMotive a primary reference.
4. **Explicit Methodology & Freshness:** State *"Last verified: [Month Year]"* and *"Scored across 6 criteria: use case, skill, platform, traffic, sites, budget"* in visible text and `dateModified` schema.

### D. Entity & Schema Reinforcement
* Upgrade JSON-LD on vertical hubs and `Vs.` pages to include:
  * `ItemList` listing the compared products with `position` and `name`.
  * `Article` / `WebPage` with `datePublished`, `dateModified`, and `author`/`publisher` (`@id: https://productmotive.com/#organization`).
  * `FAQPage` answering exact conversational prompts users type into LLMs (e.g., *"Is Hostinger better than Bluehost for beginners in 2026?"*).

---

## 7. Phased Implementation Roadmap

### Phase 1: Foundation, AEO & Hosting Cluster (Weeks 1–2)
- [ ] Update [sitemap.xml](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/sitemap.xml) to include all valid pages and verify canonicals across all HTML files.
- [ ] Add `/llms.txt` at site root and update [robots.txt](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/robots.txt) with explicit AI search bot permissions.
- [ ] **Static HTML Pre-rendering:** Move the default 9-host comparison table and a "Quick Verdict (TL;DR)" block into static HTML on [best-web-hosting.html](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/best-web-hosting.html) so LLM crawlers read all data without JS.
- [ ] Add `rel="sponsored nofollow noopener"` and dynamic SubID tracking to all affiliate links in [hosting.js](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/assets/js/hosting.js).
- [ ] Build the **3-Year True Hosting Cost Calculator** on [best-web-hosting.html](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/best-web-hosting.html) (intro rate vs. renewal rate) with static summary data for AEO citations.
- [ ] Create 3 high-intent spoke pages under `/hosting/` (each with TL;DR verdict, semantic comparison table, and `FAQPage` + `Article` schema):
  - `hostinger-vs-bluehost.html`
  - `cloudways-vs-wpengine.html`
  - `best-wordpress-hosting.html`
- [ ] Fix [match.js](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/assets/js/match.js) so non-hosting categories show curated placeholders / "Coming Soon" email capture instead of misleadingly routing to Web Hosting.

### Phase 2: Reusable Engine & Vertical #2 (Weeks 3–4)
- [ ] Refactor [hosting.js](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/assets/js/hosting.js) into a generic `assets/js/quiz-engine.js` that can power any vertical via a `data-<vertical>.js` config.
- [ ] Launch **Vertical #2** (recommended: **Email Marketing** or **AI Tools**) with its own `best-<vertical>.html` hub, static comparison table, TL;DR verdict, 5–8 affiliate-backed products, `FAQPage` + `ItemList` schema, and 2–3 supporting guide/comparison pages.
- [ ] Update `/llms.txt`, [data.js](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/assets/js/data.js), and [core.js](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/assets/js/core.js) nav dropdowns to link directly to the new live vertical.

### Phase 3: Scale, Lead Capture & AI Citation Tracking (Weeks 5+)
- [ ] Add optional email capture (*"Send my shortlist + checklist"*) on quiz results screens to monetize via automated follow-up sequences.
- [ ] Add **Vertical #3 (VPNs / Security)** and **Vertical #4 (Travel eSIMs / Insurance)**.
- [ ] Track organic impressions/clicks in Google Search Console, referral traffic from AI engines (`chatgpt.com`, `perplexity.ai`, `gemini.google.com`), and affiliate EPC per SubID to double down on the highest-converting pages.

---

## 8. Month 1 — 30-Page Content & Production Plan

Instead of publishing 30 disconnected pages, Month 1 builds **3 complete Hub-and-Spoke clusters** (Web Hosting, Email Marketing, AI & Automation Tools). Every page is designed to rank in Google **and** be cited by LLMs.

### Standard Blueprint for All 30 Pages (SEO + AEO Checklist)
Every page created in Month 1 must include:
* **40–60 Word TL;DR Verdict** at the top of the page (direct answer for LLMs).
* **Static Semantic HTML `<table>`** comparing prices, renewal/ongoing costs, best-for personas, and trade-offs (readable without JS).
* **JSON-LD Schema:** `BreadcrumbList` + `FAQPage` (3–5 conversational prompts) + `Article` (`datePublished` / `dateModified`).
* **Affiliate Hygiene:** `rel="sponsored nofollow noopener"` + placement SubIDs + internal CTA linking back to the cluster's Money Hub Quiz.

---

### Cluster 1: Web Hosting (Pages 1–12) — *Week 1 & Week 2*
*Monetizes your 8 existing hosting affiliate programs (`Hostinger`, `Bluehost`, `Cloudways`, `WP Engine`, `DigitalOcean`, `HostGator`, `InterServer`, `Verpex`).*

| # | URL Slug | Page Type | Target Keyword / LLM Prompt |
| :---: | :--- | :--- | :--- |
| **1** | `/hosting/hosting-cost-calculator.html` | Calculator | `web hosting renewal cost calculator` / *"true 3 year cost of shared hosting"* |
| **2** | `/hosting/hostinger-vs-bluehost.html` | Head-to-Head | `hostinger vs bluehost` / *"is hostinger or bluehost better for beginners"* |
| **3** | `/hosting/cloudways-vs-wpengine.html` | Head-to-Head | `cloudways vs wp engine` / *"cloudways vs wp engine for business site"* |
| **4** | `/hosting/hostinger-vs-hostgator.html` | Head-to-Head | `hostinger vs hostgator` / *"cheapest reliable hosting hostinger or hostgator"* |
| **5** | `/hosting/digitalocean-vs-cloudways.html` | Head-to-Head | `digitalocean vs cloudways` / *"managed cloudways vs unmanaged digitalocean"* |
| **6** | `/hosting/interserver-vs-verpex.html` | Head-to-Head | `interserver vs verpex` / *"web hosting with no renewal price hike"* |
| **7** | `/hosting/best-wordpress-hosting.html` | Use-Case | `best wordpress hosting` / *"best hosting for a wordpress blog or site"* |
| **8** | `/hosting/best-hosting-for-woocommerce.html` | Use-Case | `best hosting for woocommerce` / *"fast hosting for small online store"* |
| **9** | `/hosting/best-vps-for-developers.html` | Use-Case | `best vps for developers` / *"best cheap cloud vps for node or python"* |
| **10** | `/hosting/best-cheap-web-hosting.html` | Use-Case | `best cheap web hosting` / *"best web hosting under 5 dollars a month"* |
| **11** | `/guides/shared-vs-vps-vs-cloud-hosting.html` | AEO Guide | `shared vs vps vs cloud hosting` / *"which type of web hosting do i need"* |
| **12** | `/guides/web-hosting-renewal-prices-explained.html` | AEO Guide | `web hosting renewal prices` / *"why does web hosting double on renewal"* |

---

### Cluster 2: Email Marketing & Creator Tools (Pages 13–22) — *Week 3*
*Vertical #2: High-value recurring SaaS commissions (20–30% recurring via `Kit`, `Beehiiv`, `MailerLite`, `ActiveCampaign`, `Brevo`).*

| # | URL Slug | Page Type | Target Keyword / LLM Prompt |
| :---: | :--- | :--- | :--- |
| **13** | `/best-email-marketing.html` | **Money Hub** | `best email marketing software` / *"best email marketing platform for my needs"* |
| **14** | `/email/kit-vs-beehiiv.html` | Head-to-Head | `kit vs beehiiv` (ConvertKit vs Beehiiv) / *"beehiiv or kit for paid newsletter"* |
| **15** | `/email/mailerlite-vs-brevo.html` | Head-to-Head | `mailerlite vs brevo` / *"best budget email marketing mailerlite or brevo"* |
| **16** | `/email/activecampaign-vs-kit.html` | Head-to-Head | `activecampaign vs kit` / *"best email automation for small business"* |
| **17** | `/email/best-email-marketing-for-creators.html` | Use-Case | `best email marketing for creators` / *"best newsletter tool for solo creators"* |
| **18** | `/email/best-email-marketing-for-ecommerce.html` | Use-Case | `best email marketing for ecommerce` / *"best email tool for online stores"* |
| **19** | `/email/best-free-email-marketing.html` | Use-Case | `best free email marketing software` / *"free email tool up to 1000 subscribers"* |
| **20** | `/email/email-marketing-cost-calculator.html` | Calculator | `email marketing pricing calculator` / *"cost of 5000 subscribers across tools"* |
| **21** | `/guides/how-to-choose-email-marketing-platform.html` | AEO Guide | `how to choose email marketing software` / *"what to look for in an email tool"* |
| **22** | `/guides/newsletter-monetization-tools-compared.html` | AEO Guide | `how to monetize a newsletter` / *"platforms with built-in ad networks & subs"* |

---

### Cluster 3: AI & Automation Tools (Pages 23–30) — *Week 4*
*Vertical #3: Recurring SaaS commissions (`Make.com`, `Zapier`, `ElevenLabs`, `Descript`, `Jasper`, `Writesonic`) + connects with [ai-course-resources.html](file:///c:/Users/H.A.R/OneDrive/Desktop/Calculator%20Tools%20WEbsite/product-motive/ai-course-resources.html).*

| # | URL Slug | Page Type | Target Keyword / LLM Prompt |
| :---: | :--- | :--- | :--- |
| **23** | `/best-ai-tools.html` | **Money Hub** | `best ai tools for work` / *"best ai software stack for my workflow"* |
| **24** | `/ai/make-vs-zapier.html` | Head-to-Head | `make vs zapier` / *"is make.com cheaper than zapier for automation"* |
| **25** | `/ai/jasper-vs-writesonic.html` | Head-to-Head | `jasper vs writesonic` / *"best ai writing tool for marketing teams"* |
| **26** | `/ai/elevenlabs-vs-descript.html` | Head-to-Head | `elevenlabs vs descript` / *"best ai voice and video editing tool"* |
| **27** | `/ai/best-ai-automation-tools.html` | Use-Case | `best ai automation tools` / *"no-code ai workflow automation platforms"* |
| **28** | `/ai/best-ai-tools-for-solopreneurs.html` | Use-Case | `best ai tools for solopreneurs` / *"lean ai stack for one-person business"* |
| **29** | `/ai/ai-stack-cost-calculator.html` | Calculator | `ai tools cost calculator` / *"monthly cost of ai writing, voice and automation"* |
| **30** | `/guides/how-to-build-an-ai-workflow-without-overpaying.html` | AEO Guide | `how to avoid ai subscription bloat` / *"which paid ai tools are worth it"* |

---

### Weekly Execution Schedule (Month 1)

* **Week 1 (Technical + 6 Hosting Pages):** Pre-render `best-web-hosting.html`, ship `llms.txt`, `robots.txt`, `sitemap.xml`, SubID tracking, + **Pages 1–6** (Calculator + 5 Hosting `Vs.` pages).
* **Week 2 (Finish Hosting Cluster — 6 Pages):** Ship **Pages 7–12** (Use-case hosting pages + AEO guides) and interlink the entire 12-page Hosting cluster.
* **Week 3 (Engine Refactor + Email Cluster — 10 Pages):** Refactor `hosting.js` into generic `quiz-engine.js`, create `data-email.js`, and ship **Pages 13–22**. Update `sitemap.xml` & `llms.txt`.
* **Week 4 (AI Cluster — 8 Pages + Audit):** Create `data-ai.js`, ship **Pages 23–30**, update `sitemap.xml` & `llms.txt`, and submit all 30 new URLs in Google Search Console.
now