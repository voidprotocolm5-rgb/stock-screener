/* ADDITION (Dec 15, 2026): Rules freeze note, frozen-core forward test vs SPY/RSP, exit watch + inverse-vol weights,
   PEAD / sell-rule / sizing test results. Tracked / info only. Reads frozen-core.js. Never changes scores, packs, gates or lists. */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pct(v, d) { return v == null ? "n/a" : (v > 0 ? "+" : "") + Number(v).toFixed(d == null ? 1 : d) + "%"; }
  function cls(v) { return v == null ? "" : v > 0 ? "fz-pos" : v < 0 ? "fz-neg" : ""; }
  function wt(v) { return v == null ? "–" : (v * 100).toFixed(1) + "%"; }
  var LBL = { outTop50: "Out of top 50", trail20: "−20% from high", below200d: "Below 200-day", redFlag: "Red flag" };
  var CSS = "#fz-core{margin:22px 0;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,sans-serif}" +
    "#fz-core .fz-card{border:1px solid var(--line,#e5e5ea);border-radius:18px;padding:18px 18px 14px;margin:14px 0;background:var(--card,transparent)}" +
    "#fz-core h2{font-size:1.35rem;margin:0 0 4px;letter-spacing:-.01em}#fz-core h3{font-size:1.05rem;margin:0 0 6px}" +
    "#fz-core .fz-sub{color:var(--muted,#6e6e73);font-size:.9rem;margin:0 0 10px}" +
    "#fz-core .fz-pill{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:rgba(0,122,255,.12);color:#0a66c2;font-weight:600;font-size:.9rem;margin:2px 0 8px}" +
    "#fz-core .fz-pill.warn{background:rgba(255,59,48,.12);color:#c0392b}" +
    "#fz-core .fz-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:10px 0}" +
    "#fz-core .fz-kpi{border:1px solid var(--line,#e5e5ea);border-radius:12px;padding:10px 12px}#fz-core .fz-kpi span{display:block;color:var(--muted,#6e6e73);font-size:.8rem}#fz-core .fz-kpi b{display:block;font-size:1.2rem;margin-top:2px}" +
    "#fz-core .fz-pos{color:#1a7f37}#fz-core .fz-neg{color:#c0392b}#fz-core .fz-tbl{overflow-x:auto;-webkit-overflow-scrolling:touch}" +
    "#fz-core table{width:100%;border-collapse:collapse;font-size:.88rem}#fz-core th,#fz-core td{padding:7px 8px;text-align:right;border-bottom:1px solid var(--line,#e5e5ea);white-space:nowrap}" +
    "#fz-core th:first-child,#fz-core td:first-child{text-align:left}#fz-core td.fz-l,#fz-core th.fz-l{text-align:left;white-space:normal}" +
    "#fz-core .fz-chip{display:inline-block;font-size:.72rem;padding:2px 8px;border-radius:999px;margin:1px 3px 1px 0;background:rgba(255,149,0,.16);color:#8a4b00;font-weight:600}" +
    "#fz-core .fz-chip.ok{background:rgba(52,199,89,.14);color:#1a7f37}#fz-core .fz-chip.info{background:rgba(0,122,255,.10);color:#0a66c2;font-weight:500}" +
    "#fz-core details{margin-top:10px;font-size:.88rem;color:var(--muted,#6e6e73)}#fz-core summary{cursor:pointer}" +
    "#fz-core .fz-note{font-size:.82rem;color:var(--muted,#6e6e73);margin-top:8px;line-height:1.45}#fz-core code{font-size:.76rem;word-break:break-all}" +
    "#fz-core .fz-stale{padding:8px 12px;border-radius:10px;background:rgba(255,179,0,.14);font-size:.9rem;margin:8px 0}" +
    "@media (max-width:640px){#fz-core table,#fz-core tbody,#fz-core tr,#fz-core td{display:block;width:100%}#fz-core thead{display:none}#fz-core tr{border:1px solid var(--line,#e5e5ea);border-radius:12px;padding:8px 10px;margin:0 0 8px}#fz-core td{border:0;padding:3px 0;text-align:left!important;display:flex;justify-content:space-between;gap:10px;white-space:normal}#fz-core td[data-label]::before{content:attr(data-label);color:var(--muted,#6e6e73);font-weight:500;flex:0 0 auto}#fz-core td:first-child{font-weight:700;font-size:1rem}}";
  function css() { if (!document.getElementById("fz-css")) { var s = document.createElement("style"); s.id = "fz-css"; s.textContent = CSS; document.head.appendChild(s); } }
  function chips(ex) {
    if (!ex || !ex.available) return '<span class="fz-chip info">no data</span>';
    if (!ex.triggered || !ex.triggered.length) return '<span class="fz-chip ok">None</span>';
    return ex.triggered.map(function (k) { return '<span class="fz-chip">' + esc(LBL[k] || k) + "</span>"; }).join("");
  }
  function revTxt(r) {
    if (!r || r.error || r.flag == null) return "–";
    return esc(r.flag) + " (" + pct(r.fyEpsChg90dPct) + ", " + (r.up30 == null ? "?" : r.up30) + "↑/" + (r.down30 == null ? "?" : r.down30) + "↓)";
  }
  function headCard(D) {
    var fz = D.freeze || {}; var p = D.performance || {};
    var h = '<div class="fz-card"><h2>Frozen core · forward test</h2>' +
      '<div class="fz-pill' + (fz.ok ? "" : " warn") + '">🔒 Rules frozen until Jun 15, 2027' + (fz.ok ? "" : " · WARNING: rule files changed") + "</div>" +
      '<p class="fz-sub">Momentum + Quality minus red-flag names (Altman Z, Beneish M, Piotroski F), top 25, equal weight, 7-name sector cap, monthly rebalance. Frozen Dec 15, 2026 with no tinkering; new research below is tracked / info only. Built ' + esc(D.asOfLabel) + ".</p>" +
      (D.stale ? '<div class="fz-stale">Stale: ' + esc(D.staleReason || "price data not current") + "</div>" : "");
    if (p.inceptionDate) {
      h += '<div class="fz-grid"><div class="fz-kpi"><span>Frozen core</span><b class="' + cls(p.corePct) + '">' + pct(p.corePct, 2) + '</b></div>' +
        '<div class="fz-kpi"><span>SPY</span><b class="' + cls(p.spyPct) + '">' + pct(p.spyPct, 2) + '</b></div>' +
        '<div class="fz-kpi"><span>RSP (equal-weight)</span><b class="' + cls(p.rspPct) + '">' + pct(p.rspPct, 2) + '</b></div>' +
        '<div class="fz-kpi"><span>Since</span><b>' + esc(p.inceptionDate) + "</b></div></div>" +
        '<p class="fz-note">Incepted at the Dec 15, 2026 closes (recorded ' + esc(p.inceptionRecordedAt) + "). " + esc(p.snapshots) + " snapshot(s) through " + esc(p.latestDate) +
        ". Append-only ledger, SHA-256 chained (" + (p.chainValid ? "chain valid" : "CHAIN BROKEN") + "). Updates only when a refresh is run.</p>";
    }
    h += "<details><summary>Freeze fingerprint</summary><p class=\"fz-note\">Freeze hash (SHA-256 of the frozen rule files): <code>" + esc(fz.freezeHash) + "</code><br>Latest ledger hash: <code>" + esc(p.latestHash) + "</code></p></details></div>";
    return h;
  }
  function holdCard(D) {
    var H = D.holdings || {}; var rows = "";
    Object.keys(H).forEach(function (t) {
      var x = H[t], e = x.exit || {};
      rows += "<tr><td>" + esc(t) + "</td><td class=\"fz-l\">" + chips(e) + "</td><td>" + (e.coreRank || "–") + "</td><td>" + pct(e.fromHighPct) + "</td><td>" + pct(e.vs200dPct) + "</td><td>" + wt(x.ivWeightInHoldings) + "</td><td class=\"fz-l\">" + revTxt(x.revisions) + "</td></tr>";
    });
    return '<div class="fz-card"><h3>Your holdings · exit watch</h3><p class="fz-sub">Which tested sell rules are triggered now, plus an inverse-volatility weight across your four holdings. Tracked / info only; not a trade instruction.</p>' +
      '<div class="fz-tbl"><table><thead><tr><th>Stock</th><th class="fz-l">Exit watch</th><th>Core rank</th><th>From 52w high</th><th>vs 200-day</th><th>Inverse-vol wt</th><th class="fz-l">EPS revisions (FY, 90d)</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
      '<p class="fz-note">Inverse-vol weight = 1 / 63-day volatility, 40% cap, across SEZL, MU, CRDO, PLTR. EPS revisions are Yahoo\'s current analyst data (info only): free history does not exist, so revisions cannot be backtested here. MU and CRDO\'s Beneish flag is driven by very fast revenue growth, not a known accounting problem.</p></div>';
  }
  function coreCard(D) {
    var rows = (D.core || []).map(function (c) {
      return "<tr><td>" + c.rank + ". " + esc(c.ticker) + (c.holding ? ' <span class="fz-chip info">yours</span>' : "") + "</td><td class=\"fz-l\">" + esc(c.sector) + "</td><td>" + (c.mqScore == null ? "–" : c.mqScore) + "</td><td>" + wt(0.04) + "</td><td>" + wt(c.ivWeight) + "</td><td class=\"fz-l\">" + chips(c.exit) + "</td></tr>";
    }).join("");
    var rm = (D.removedTopByRedFlags || []).slice(0, 8).map(function (r) { return esc(r.ticker) + " (#" + r.mqRank + ", " + esc((r.redFlags || []).join("/")) + ")"; }).join(", ");
    return '<div class="fz-card"><h3>Frozen core · 25 names</h3><p class="fz-sub">' + esc(D.clean) + " of " + esc(D.eligible) + " eligible names pass the red-flag check. Live weights are equal (4%); inverse-vol weights are shown for tracking only.</p>" +
      '<div class="fz-tbl"><table><thead><tr><th>Stock</th><th class="fz-l">Sector</th><th>M+Q</th><th>Weight</th><th>Inverse-vol wt</th><th class="fz-l">Exit watch</th></tr></thead><tbody>' + rows + "</tbody></table></div>" +
      (rm ? '<p class="fz-note">Removed from the top of Momentum + Quality by red flags: ' + rm + ".</p>" : "") + "</div>";
  }
  var SHOW = [["Frozen core (MQ ex red flags), equal weight", "Frozen core (equal weight)"], ["Exit only when out of top 50 (buffer)", "Sell only when out of top 50"],
    ["Trailing stop -20% from high (daily, to T-bills)", "Trailing stop −20%"], ["Exit when below 200-day (checked at rebalance)", "Sell below 200-day"],
    ["Exit when a red flag appears", "Sell on a new red flag"], ["Inverse-volatility weights (63-day, 10% cap)", "Inverse-vol sizing"], ["Buffer + inverse-vol", "Top-50 buffer + inverse-vol"],
    ["SPY", "SPY"], ["RSP (equal-weight S&P 500)", "RSP"]];
  var PEAD = [["PEAD standalone: top-decile SUE, 1-month window (equal weight, all qualifying names)", "Top-decile earnings surprise, held 1 mo"], ["PEAD standalone: top-decile SUE, 3-month window (equal weight, all qualifying names)", "Top-decile earnings surprise, held 3 mo"],
    ["PEAD standalone: top-decile 3-day reaction, 1-month window (equal weight, all qualifying names)", "Top-decile 3-day reaction, 1 mo"], ["PEAD standalone: top-decile 3-day reaction, 3-month window (equal weight, all qualifying names)", "Top-decile 3-day reaction, 3 mo"],
    ["Frozen core minus bottom-30% SUE names", "Frozen core minus weak surprises"], ["Frozen core ranked 50/50 with SUE", "Frozen core blended with surprise"],
    ["Frozen core minus bottom-30% 3-day reaction names", "Frozen core minus weak reactions"], ["Frozen core ranked 50/50 with 3-day reaction", "Frozen core blended with reaction"]];
  function tbl(S, list) {
    return '<div class="fz-tbl"><table><thead><tr><th>Strategy</th><th>CAGR</th><th>vs SPY</th><th>Max drop</th><th>Sharpe</th><th>2015–20</th><th>2021–26</th><th>Ex 2020–21</th></tr></thead><tbody>' +
      list.map(function (p) { var s = S[p[0]]; if (!s) return ""; return "<tr><td>" + esc(p[1]) + "</td><td>" + s.CAGR.toFixed(1) + "%</td><td class=\"" + cls(s.exSPY) + "\">" + pct(s.exSPY) + "</td><td>" + s.MaxDD.toFixed(0) + "%</td><td>" + s.Sharpe.toFixed(2) + "</td><td class=\"" + cls(s.H1_ex) + "\">" + pct(s.H1_ex) + "</td><td class=\"" + cls(s.H2_ex) + "\">" + pct(s.H2_ex) + "</td><td class=\"" + cls(s.ex2020_21_ex) + "\">" + pct(s.ex2020_21_ex) + "</td></tr>"; }).join("") + "</tbody></table></div>";
  }
  function testCard(D) {
    var B = D.backtest || {}; if (!B.stats) return "";
    var es = (B.eventStudy || {}).sue_dec || {}, er = (B.eventStudy || {}).rx_dec || {};
    return '<div class="fz-card"><h3>Research during the freeze (tracked / info only)</h3><p class="fz-sub">10-year backtest, ' + esc(B.window) + ". Same engine: monthly rebalance, 30% sector cap, 10 bps costs, SEC data used the day after filing. vs SPY = annual return difference.</p>" +
      "<h3>Sell rules and position sizing</h3>" + tbl(B.stats, SHOW) +
      '<p class="fz-note">Only the top-50 buffer slightly helped (+0.2 pts a year, fewer trades). The −20% trailing stop and the 200-day exit cost 2–5 pts a year. Inverse-vol sizing cut the worst drop (−27% vs −32%) and raised Sharpe (0.64 vs 0.57) but gave up about 2 pts a year. A new red flag already forces a sale at each rebalance, so that rule adds nothing.</p>' +
      "<h3>Post-earnings drift (PEAD)</h3>" + tbl(B.stats, PEAD) +
      '<p class="fz-note">Event study on ' + esc(B.events) + " SEC filings: top-decile surprise names beat bottom-decile by " + pct(es.spread_3m, 2) + " over the next 3 months (" + pct((es.spread3mByHalf || {})["2015-2020"], 2) + " in 2015–20, " + pct((es.spread3mByHalf || {})["2021-2026"], 2) + " since 2021). The 3-day reaction reversed instead (" + pct(er.spread_3m, 2) + "), likely inflated by survivorship. Verdict: no usable drift edge in this data; filing dates lag the actual earnings release by days to weeks, which blunts the test.</p>" +
      '<p class="fz-note">Caveats: ' + esc(B.variantsTested) + " variants tested today, so the best looking one is partly luck. Free data covers only stocks still listed (delisted losers missing). Most of the frozen core's edge came in 2020–21: excluding those years it trailed SPY by about 1.9 pts a year.</p></div>";
  }
  function labelCells() { var sec = document.getElementById("fz-core"); if (!sec) return; Array.prototype.forEach.call(sec.querySelectorAll("table"), function (tb) { var heads = Array.prototype.map.call(tb.querySelectorAll("thead th"), function (th) { return th.textContent.trim(); }); Array.prototype.forEach.call(tb.querySelectorAll("tbody tr"), function (tr) { Array.prototype.forEach.call(tr.children, function (td, i) { if (heads[i]) td.setAttribute("data-label", heads[i]); }); }); }); }
  function render() {
    var D = window.FROZEN_CORE; if (!D) return;
    var route = (location.hash || "#/today").replace(/^#\/?/, "").split("/")[0] || "today";
    var app = document.getElementById("app"); if (!app) return;
    var want = route === "today" || route === "performance";
    var ex = document.getElementById("fz-core");
    if (!want) { if (ex) ex.remove(); return; }
    if (ex) { if (ex.getAttribute("data-route") === route) return; ex.remove(); }
    css();
    var sec = document.createElement("section"); sec.id = "fz-core"; sec.setAttribute("data-route", route); sec.setAttribute("aria-label", "Frozen core forward test");
    sec.innerHTML = headCard(D) + holdCard(D) + coreCard(D) + testCard(D);
    var mq = document.getElementById("mq-core");
    if (mq && mq.parentNode === app) app.insertBefore(sec, mq.nextSibling); else app.appendChild(sec);
    labelCells();
  }
  var busy = false;
  function tick() { if (busy) return; busy = true; try { render(); } catch (e) {} busy = false; }
  window.addEventListener("hashchange", function () { setTimeout(tick, 420); });
  var app = document.getElementById("app");
  if (app && window.MutationObserver) new MutationObserver(function () { setTimeout(tick, 140); }).observe(app, { childList: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { setTimeout(tick, 500); }); else setTimeout(tick, 500);
})();
