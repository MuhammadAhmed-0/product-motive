/* ==========================================================================
   ProductMotive: 3-year hosting cost calculator (best-web-hosting.html)
   Reads the pricing inputs in data-hosting.js (cfg.estimates).
   Standalone and zero-dependency — hosting.js is untouched.
   ========================================================================== */
(function () {
  "use strict";

  var cfg = window.PM_DATA && window.PM_DATA.hosting;
  if (!cfg || !cfg.estimates) return;

  var hostSelect = document.getElementById("calc-host");
  var termSelect = document.getElementById("calc-term");
  var domainCheck = document.getElementById("calc-domain");
  var output = document.getElementById("calc-output");
  if (!hostSelect || !termSelect || !output) return;

  var hosts = (cfg.hosts || []).filter(function (h) { return !!cfg.estimates[h.slug]; });
  if (!hosts.length) return;

  function money(n) {
    return "$" + (Math.round(n * 100) / 100).toFixed(2).replace(/\.00$/, "");
  }

  hosts.forEach(function (h) {
    var opt = document.createElement("option");
    opt.value = h.slug;
    opt.textContent = h.name;
    hostSelect.appendChild(opt);
  });
  hostSelect.value = "hostinger";

  function totalFor(est, lockMonths, withDomain) {
    var introMonths = Math.min(lockMonths, 36);
    var renewalMonths = 36 - introMonths;
    var intro = est.introMonthly * introMonths;
    var renewal = est.renewalMonthly * renewalMonths;
    var hosting = intro + renewal;
    var domain = withDomain ? 15 * 3 : 0;
    return {
      intro: intro,
      renewal: renewal,
      hosting: hosting,
      domain: domain,
      total: hosting + domain,
      effective: (hosting + domain) / 36
    };
  }

  function stat(label, value, cls) {
    var box = document.createElement("div");
    box.className = "calc-stat" + (cls ? " " + cls : "");
    var l = document.createElement("span");
    l.className = "calc-stat-label";
    l.textContent = label;
    var v = document.createElement("strong");
    v.className = "calc-stat-value";
    v.textContent = value;
    box.appendChild(l);
    box.appendChild(v);
    return box;
  }

  function withSubId(url, placement) {
    if (!url || !placement) return url;
    return url + (url.indexOf("?") === -1 ? "?" : "&") + "subId1=" + encodeURIComponent(placement);
  }

  function syncTermToHost(est) {
    var want = String((est && est.termMonths) || 12);
    var options = Array.prototype.slice.call(termSelect.options || []);
    var match = options.filter(function (o) { return o.value === want; })[0];
    if (!match && Number(want) > 36) {
      match = options.filter(function (o) { return o.value === "36"; })[0];
    }
    if (match) termSelect.value = match.value;
  }

  function render() {
    var slug = hostSelect.value;
    var host = hosts.filter(function (h) { return h.slug === slug; })[0] || hosts[0];
    var est = cfg.estimates[host.slug];
    var lock = Number(termSelect.value) || 12;
    var t = totalFor(est, lock, !!(domainCheck && domainCheck.checked));

    output.textContent = "";

    var head = document.createElement("div");
    head.className = "calc-head";
    var h3 = document.createElement("h3");
    h3.textContent = host.name + " · 3-year estimate";
    var note = document.createElement("p");
    note.className = "calc-note";
    note.textContent = est.note;
    head.appendChild(h3);
    head.appendChild(note);
    output.appendChild(head);

    var grid = document.createElement("div");
    grid.className = "calc-stats";
    grid.appendChild(stat("Intro total (" + Math.min(lock, 36) + " mo)", money(t.intro)));
    grid.appendChild(stat("Renewal total (" + (36 - Math.min(lock, 36)) + " mo)", money(t.renewal)));
    if (t.domain) grid.appendChild(stat("Domain (3 yr)", money(t.domain)));
    grid.appendChild(stat("Effective /mo", money(t.effective)));
    grid.appendChild(stat("3-year total (est.)", money(t.total), "calc-stat--total"));
    output.appendChild(grid);

    var a = document.createElement("a");
    a.className = "btn btn--primary btn--sm";
    a.href = withSubId(host.aff || host.url, "cost-calculator");
    a.target = "_blank";
    a.rel = host.aff ? "sponsored nofollow noopener" : "nofollow noopener";
    a.textContent = (host.cta || "Get started") + " ";
    var arrow = document.createElement("span");
    arrow.className = "btn-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "\u2192";
    a.appendChild(arrow);
    output.appendChild(a);
  }

  hostSelect.addEventListener("change", function () {
    syncTermToHost(cfg.estimates[hostSelect.value]);
    render();
  });
  termSelect.addEventListener("change", render);
  if (domainCheck) domainCheck.addEventListener("change", render);
  syncTermToHost(cfg.estimates[hostSelect.value]);
  render();
})();
