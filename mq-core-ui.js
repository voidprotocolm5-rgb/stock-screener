/* ADDITION (Dec 15, 2026): Momentum + Quality core list, market-regime check, model portfolio. Additive only; reads mq-core.js. */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pct(v, d) { return v == null ? "n/a" : (v > 0 ? "+" : "") + Number(v).toFixed(d == null ? 1 : d) + "%"; }
  function cls(v) { return v == null ? "" : v > 0 ? "mq-pos" : v < 0 ? "mq-neg" : ""; }
  function money(v) { return v == null ? "n/a" : "$" + Number(v).toFixed(2); }
  var CSS = "#mq-core{margin:22px 0;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,sans-serif}" +
    "#mq-core .mq-card{border:1px solid var(--line,#e5e5ea);border-radius:18px;padding:18px 18px 14px;margin:14px 0;background:var(--card,transparent)}" +
    "#mq-core h2{font-size:1.35rem;margin:0 0 4px;letter-spacing:-.01em}#mq-core h3{font-size:1.05rem;margin:0 0 6px}" +
    "#mq-core .mq-sub{color:var(--muted,#6e6e73);font-size:.9rem;margin:0 0 10px}" +
    "#mq-core .mq-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}" +
    "#mq-core .mq-kpi{border:1px solid var(--line,#e5e5ea);border-radius:12px;padding:10px 12px}#mq-core .mq-kpi span{display:block;color:var(--muted,#6e6e73);font-size:.8rem}#mq-core .mq-kpi b{display:block;font-size:1.2rem;margin-top:2px}" +
    "#mq-core .mq-badge{display:inline-block;padding:6px 12px;border-radius:999px;font-weight:600;font-size:.95rem;margin:4px 0 8px}" +
    "#mq-core .mq-badge.combined{background:rgba(0,122,255,.12);color:#0a66c2}#mq-core .mq-badge.momentum{background:rgba(52,199,89,.16);color:#1a7f37}#mq-core .mq-badge.mixed{background:rgba(255,179,0,.18);color:#8a5a00}" +
    "#mq-core .mq-pos{color:#1a7f37}#mq-core .mq-neg{color:#c0392b}#mq-core .tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}" +
    "#mq-core table{width:100%;border-collapse:collapse;font-size:.9rem}#mq-core th,#mq-core td{padding:7px 8px;text-align:right;border-bottom:1px solid var(--line,#e5e5ea);white-space:nowrap}" +
    "#mq-core th:nth-child(-n+3),#mq-core td:nth-child(-n+3){text-align:left}#mq-core tr.mq-hold td{font-weight:600}" +
    "#mq-core .mq-chip{display:inline-block;font-size:.72rem;padding:1px 7px;border-radius:999px;background:rgba(0,122,255,.12);margin-left:6px;font-weight:500}" +
    "#mq-core details{margin-top:10px;font-size:.88rem;color:var(--muted,#6e6e73)}#mq-core summary{cursor:pointer;color:inherit}" +
    "#mq-core .mq-note{font-size:.82rem;color:var(--muted,#6e6e73);margin-top:8px}#mq-core code{font-size:.78rem;word-break:break-all}" +
    "#mq-core .mq-tbl{overflow-x:auto;-webkit-overflow-scrolling:touch}#mq-core .mq-stale{padding:8px 12px;border-radius:10px;background:rgba(255,179,0,.14);font-size:.9rem;margin:8px 0}" +
    "@media (max-width:640px){#mq-core .mq-hide-sm{display:block}#mq-core table,#mq-core tbody,#mq-core tr,#mq-core td{display:block;width:100%}#mq-core thead{display:none}#mq-core tr{border:1px solid var(--line,#e5e5ea);border-radius:12px;padding:8px 10px;margin:0 0 8px}#mq-core td{border:0;padding:2px 0;text-align:left!important;display:flex;justify-content:space-between;gap:10px}#mq-core td:nth-child(-n+3){text-align:left!important}#mq-core td[data-label]::before{content:attr(data-label);color:var(--muted,#6e6e73);font-weight:500}#mq-core td:nth-child(2){font-weight:700;font-size:1rem}#mq-core .mq-card{padding:14px 12px;border-radius:14px}#mq-core table{font-size:.82rem}#mq-core .mq-hide-sm{display:none}}";
  function css() { if (!document.getElementById("mq-css")) { var s = document.createElement("style"); s.id = "mq-css"; s.textContent = CSS; document.head.appendChild(s); } }

  function regimeCard(D) {
    var R = D.regime || {};
    var h = '<div class="mq-card" id="mq-regime"><h3>Market regime check</h3>';
    if (!R.available) return h + '<p class="mq-sub">Regime inputs unavailable' + (R.reason ? ": " + esc(R.reason) : "") + ".</p></div>";
    h += '<div class="mq-badge ' + esc(R.favors) + '">' + esc(R.favorsText) + "</div>";
    h += '<p class="mq-sub">Reading: ' + esc(R.label) + " · prices as of " + esc(R.asOf) + " close</p>";
    h += '<div class="mq-grid">' +
      '<div class="mq-kpi"><span>SPY vs 200-day</span><b class="' + cls(R.spyVsSma200Pct) + '">' + pct(R.spyVsSma200Pct) + '</b><span>' + money(R.spyClose) + " vs " + money(R.spySma200) + " · " + (R.spyAboveSma200 ? "above" : "below") + "</span></div>" +
      '<div class="mq-kpi"><span>50-day vs 200-day</span><b class="' + cls(R.sma50VsSma200Pct) + '">' + pct(R.sma50VsSma200Pct) + '</b><span>' + money(R.spySma50) + " vs " + money(R.spySma200) + " · " + (R.sma50AboveSma200 ? "50-day above" : "50-day below") + "</span></div>" +
      '<div class="mq-kpi"><span>VIX level</span><b>' + Number(R.vix).toFixed(1) + '</b><span>' + esc(R.vixLevel) + " · 20-day avg " + Number(R.vix20dAvg).toFixed(1) + "</span></div>" +
      '<div class="mq-kpi"><span>VIX trend</span><b>' + esc(R.vixTrend) + '</b><span>' + Number(R.vix5dAgo).toFixed(1) + " five sessions ago</span></div></div>";
    h += "<details><summary>How the regime label works</summary><p>" + esc(R.rule) + "</p><p>" + esc(R.basis) + "</p></details></div>";
    return h;
  }
  function listCard(D) {
    var h = '<div class="mq-card" id="mq-list"><h3>Momentum + Quality: top 25</h3>';
    h += '<p class="mq-sub">Equal weight · max ' + D.sectorCap + " names per sector · " + D.eligibleCount + " eligible of " + D.universeCount + " screener names · prices: " + esc(D.priceLabel) + "</p>";
    h += '<div class="mq-tbl"><table aria-label="Momentum plus Quality top 25"><thead><tr><th>#</th><th>Ticker</th><th class="mq-hide-sm">Sector</th><th>M+Q score</th><th>12-1 momentum</th><th>Gross profit / assets</th><th class="mq-hide-sm">Close</th><th class="mq-hide-sm">Combined score</th></tr></thead><tbody>';
    (D.top25 || []).forEach(function (x) {
      h += '<tr' + (x.holding ? ' class="mq-hold"' : "") + "><td>" + x.rank + '</td><td><a href="#/stock/' + encodeURIComponent(x.ticker) + '">' + esc(x.ticker) + "</a>" + (x.holding ? '<span class="mq-chip">Holding</span>' : "") +
        '</td><td class="mq-hide-sm">' + esc(x.sector) + "</td><td>" + (x.mqScore == null ? "n/a" : x.mqScore.toFixed(1)) + '</td><td class="' + cls(x.mom121Pct) + '">' + pct(x.mom121Pct, 0) + "</td><td>" + (x.gpa == null ? "n/a" : Number(x.gpa).toFixed(2)) +
        '</td><td class="mq-hide-sm">' + money(x.close) + '</td><td class="mq-hide-sm">' + (x.combinedScore == null ? "n/a" : x.combinedScore) + "</td></tr>";
    });
    h += "</tbody></table></div>";
    var H = D.holdings || {}, parts = [];
    Object.keys(H).forEach(function (t) { var x = H[t]; parts.push(t + (x.inList ? " in the top 25" : " not in the top 25") + (x.mqRank ? " (M+Q rank " + x.mqRank + " of " + x.eligible + ")" : "")); });
    h += '<p class="mq-note">Your holdings: ' + esc(parts.join(" · ")) + "</p>";
    if (D.skippedBySectorCap && D.skippedBySectorCap.length) h += '<p class="mq-note">Left out by the sector cap: ' + esc(D.skippedBySectorCap.join(", ")) + "</p>";
    var B = D.backtest || {};
    h += "<details><summary>Method and backtest</summary><p>" + esc(D.method) + "</p><p>" + esc(D.universe) + "</p><p>" + esc(B.note) + " Momentum + Quality " + B.mqCagr + "% a year vs SPY " + B.spyCagr + "%; combined score " + B.combinedCagr + "%.</p><p>" + esc(D.survivorshipNote) + "</p></details></div>";
    return h;
  }
  function portCard(D) {
    var M = D.modelPortfolio;
    var h = '<div class="mq-card" id="mq-portfolio"><h3>Model portfolio (timestamped track record)</h3>';
    if (!M) return h + '<p class="mq-sub">No inception snapshot yet.</p></div>';
    h += '<p class="mq-sub">' + esc(M.strategy) + " · started " + esc(M.inceptionLabel) + " at " + esc(M.priceLabel) + " prices</p>";
    h += '<div class="mq-grid"><div class="mq-kpi"><span>Model portfolio since start</span><b class="' + cls(M.portfolioReturnPct) + '">' + pct(M.portfolioReturnPct, 2) + "</b></div>" +
      '<div class="mq-kpi"><span>SPY since start</span><b class="' + cls(M.spyReturnPct) + '">' + pct(M.spyReturnPct, 2) + "</b></div>" +
      '<div class="mq-kpi"><span>RSP (equal-weight S&amp;P 500) since start</span><b class="' + cls(M.rspReturnPct) + '">' + pct(M.rspReturnPct, 2) + "</b></div>" +
      '<div class="mq-kpi"><span>Snapshots</span><b>' + M.snapshots + "</b><span>latest prices " + esc(M.latestPriceDate) + "</span></div></div>";
    h += '<div class="mq-tbl"><table aria-label="Model portfolio holdings at inception"><thead><tr><th>#</th><th>Ticker</th><th>Weight</th><th>Start close</th></tr></thead><tbody>';
    (M.holdings || []).forEach(function (x, i) { h += "<tr><td>" + (i + 1) + "</td><td>" + esc(x.ticker) + "</td><td>" + (x.weight * 100).toFixed(1) + "%</td><td>" + money(x.close) + "</td></tr>"; });
    h += "</tbody></table></div>";
    h += '<p class="mq-note">Append-only ledger · hash chain ' + (M.chainValid ? "verified" : "FAILED") + " · latest SHA-256 <code>" + esc(M.latestHash) + "</code>. Updated only when you ask for a refresh. Returns use dividend-adjusted closes.</p></div>";
    return h;
  }
  function labelCells() { var sec = document.getElementById("mq-core"); if (!sec) return; Array.prototype.forEach.call(sec.querySelectorAll("table"), function (tb) { var heads = Array.prototype.map.call(tb.querySelectorAll("thead th"), function (th) { return th.textContent.trim(); }); Array.prototype.forEach.call(tb.querySelectorAll("tbody tr"), function (tr) { Array.prototype.forEach.call(tr.children, function (td, i) { if (heads[i]) td.setAttribute("data-label", heads[i]); }); }); }); }
  function render() {
    var D = window.MQ_CORE; if (!D) return;
    var route = (location.hash || "#/today").replace(/^#\/?/, "").split("/")[0] || "today";
    var app = document.getElementById("app"); if (!app) return;
    var want = route === "today" || route === "performance";
    var ex = document.getElementById("mq-core");
    if (!want) { if (ex) ex.remove(); return; }
    if (ex) { if (ex.getAttribute("data-route") === route) return; ex.remove(); }
    css();
    var sec = document.createElement("section"); sec.id = "mq-core"; sec.setAttribute("data-route", route); sec.setAttribute("aria-label", "Momentum + Quality core list");
    var h = '<div class="mq-card" style="border:none;padding:0 2px;margin-bottom:0"><h2>Momentum + Quality core list</h2><p class="mq-sub">Added Dec 15, 2026 · built ' + esc(D.asOfLabel) + ". Shown alongside the combined score; existing scores, lists and gates are unchanged.</p>" +
      (D.stale ? '<div class="mq-stale">Stale: ' + esc(D.staleReason || "price data not current") + "</div>" : "") + "</div>";
    h += regimeCard(D);
    if (route === "today") h += listCard(D);
    h += portCard(D);
    if (route === "performance") h += listCard(D);
    sec.innerHTML = h;
    app.appendChild(sec);
    labelCells();
  }
  var busy = false;
  function tick() { if (busy) return; busy = true; try { render(); } catch (e) {} busy = false; }
  window.addEventListener("hashchange", function () { setTimeout(tick, 350); });
  var app = document.getElementById("app");
  if (app && window.MutationObserver) new MutationObserver(function () { setTimeout(tick, 80); }).observe(app, { childList: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(tick, 400); }); else setTimeout(tick, 400);
})();
