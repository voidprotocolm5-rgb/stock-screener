/* ADDITION (Dec 16, 2026): Monthly scorecard (frozen core + M+Q model portfolio vs SPY/RSP) and "Insider buying" info flags.
   Tracked / info only under the rules freeze. Reads scorecard.js and insider-buying.js. Never changes scores, packs, gates or lists.
   Inline cards only (no slide-out panels). */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pct(v, d) { return v == null ? "n/a" : (v > 0 ? "+" : "") + Number(v).toFixed(d == null ? 1 : d) + "%"; }
  function cls(v) { return v == null ? "" : v > 0.0001 ? "si-pos" : v < -0.0001 ? "si-neg" : ""; }
  function usd(v) { if (v == null) return ""; return v >= 1e6 ? "$" + (v / 1e6).toFixed(1) + "M" : "$" + Math.round(v / 1e3) + "K"; }
  var CSS = "#si-score,#si-insider{margin:22px 0;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,sans-serif}" +
    ".si-card{border:1px solid var(--line,#e5e5ea);border-radius:18px;padding:18px 18px 14px;margin:14px 0;background:var(--card,transparent)}" +
    ".si-card h2{font-size:1.35rem;margin:0 0 4px;letter-spacing:-.01em}.si-card h3{font-size:1.02rem;margin:12px 0 6px}" +
    ".si-sub{color:var(--muted,#6e6e73);font-size:.9rem;margin:0 0 10px}" +
    ".si-pill{display:inline-block;padding:4px 10px;border-radius:999px;background:rgba(0,122,255,.10);color:#0a66c2;font-weight:600;font-size:.8rem;margin:0 6px 8px 0}" +
    ".si-pill.warn{background:rgba(255,149,0,.16);color:#8a4b00}" +
    ".si-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin:10px 0}" +
    ".si-kpi{border:1px solid var(--line,#e5e5ea);border-radius:12px;padding:10px 12px}.si-kpi span{display:block;color:var(--muted,#6e6e73);font-size:.8rem}.si-kpi b{display:block;font-size:1.2rem;margin-top:2px}.si-kpi i{font-style:normal;font-size:.78rem;color:var(--muted,#6e6e73)}" +
    ".si-pos{color:#1a7f37}.si-neg{color:#c0392b}.si-tbl{overflow-x:auto;-webkit-overflow-scrolling:touch}" +
    ".si-card table{width:100%;border-collapse:collapse;font-size:.88rem}.si-card th,.si-card td{padding:7px 8px;text-align:right;border-bottom:1px solid var(--line,#e5e5ea);white-space:nowrap}" +
    ".si-card th:first-child,.si-card td:first-child{text-align:left}.si-card td.si-l{text-align:left;white-space:normal}" +
    ".si-note{font-size:.82rem;color:var(--muted,#6e6e73);margin:8px 0 0}.si-card details{margin-top:10px;font-size:.86rem;color:var(--muted,#6e6e73)}.si-card summary{cursor:pointer}" +
    ".si-chart{width:100%;height:auto;display:block;margin:6px 0}" +
    ".si-legend{display:flex;flex-wrap:wrap;gap:12px;font-size:.8rem;color:var(--muted,#6e6e73)}.si-legend i{display:inline-block;width:14px;height:3px;border-radius:2px;margin-right:5px;vertical-align:middle}" +
    ".si-chip{display:inline-block;font-size:.72rem;padding:2px 8px;border-radius:999px;margin:1px 3px 1px 0;background:rgba(52,199,89,.14);color:#1a7f37;font-weight:600}" +
    ".si-chip.two{background:rgba(0,122,255,.10);color:#0a66c2;font-weight:500}.si-chip.none{background:rgba(142,142,147,.14);color:var(--muted,#6e6e73);font-weight:500}" +
    ".si-stock{margin-top:14px}";
  var COL = { frozenCore: "#007aff", mqModel: "#5856d6", spy: "#8e8e93", rsp: "#ff9500" };
  var NAME = { frozenCore: "Frozen core", mqModel: "M+Q model portfolio", spy: "SPY", rsp: "RSP" };
  function css() { if (!document.getElementById("si-css")) { var s = document.createElement("style"); s.id = "si-css"; s.textContent = CSS; document.head.appendChild(s); } }
  function chart(series) {
    var W = 640, H = 200, pl = 38, pr = 10, pt = 10, pb = 24;
    var keys = ["frozenCore", "mqModel", "spy", "rsp"];
    var vals = []; series.forEach(function (p) { keys.forEach(function (k) { if (p[k] != null) vals.push(p[k]); }); });
    if (!vals.length) return "";
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    var pad = Math.max((hi - lo) * 0.25, 0.5); lo -= pad; hi += pad;
    var n = series.length;
    function x(i) { return n < 2 ? pl + (W - pl - pr) / 2 : pl + i * (W - pl - pr) / (n - 1); }
    function y(v) { return pt + (hi - v) * (H - pt - pb) / (hi - lo); }
    var g = "";
    [lo + pad, (lo + hi) / 2, hi - pad].forEach(function (v) { g += '<line x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v).toFixed(1) + '" y2="' + y(v).toFixed(1) + '" stroke="rgba(142,142,147,.25)"/>' +
      '<text x="' + (pl - 6) + '" y="' + (y(v) + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="#8e8e93">' + v.toFixed(1) + "</text>"; });
    keys.forEach(function (k) {
      var pts = series.map(function (p, i) { return p[k] == null ? null : x(i).toFixed(1) + "," + y(p[k]).toFixed(1); }).filter(Boolean);
      if (n >= 2 && pts.length >= 2) g += '<polyline fill="none" stroke="' + COL[k] + '" stroke-width="2.2" stroke-linejoin="round" points="' + pts.join(" ") + '"/>';
      series.forEach(function (p, i) { if (p[k] != null) g += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(p[k]).toFixed(1) + '" r="' + (n < 2 ? 5 : 3) + '" fill="' + COL[k] + '"/>'; });
    });
    g += '<text x="' + x(0).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="' + (n < 2 ? "middle" : "start") + '" font-size="11" fill="#8e8e93">' + esc(series[0].date) + "</text>";
    if (n >= 2) g += '<text x="' + x(n - 1).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="end" font-size="11" fill="#8e8e93">' + esc(series[n - 1].date) + "</text>";
    var lg = '<div class="si-legend">' + keys.map(function (k) { return '<span><i style="background:' + COL[k] + '"></i>' + NAME[k] + "</span>"; }).join("") + "</div>";
    return '<svg class="si-chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Scorecard chart, indexed to 100 at inception">' + g + "</svg>" + lg +
      (n < 2 ? '<p class="si-note">One recorded row so far (inception). The line grows by one point each time a refresh records a new closing date.</p>' : "");
  }
  function scorecard() {
    var D = window.SCORECARD; if (!D) return "";
    var S = D.sinceInception || {};
    var kpi = [["frozenCore", "Frozen core"], ["mqModel", "M+Q model portfolio"], ["spy", "SPY"], ["rsp", "RSP"]].map(function (a) {
      var v = S[a[0]]; return '<div class="si-kpi"><span>' + a[1] + '</span><b class="' + cls(v) + '">' + pct(v, 2) + "</b>" +
        (a[0] === "frozenCore" && v != null && S.spy != null ? '<i>vs SPY ' + pct(v - S.spy, 2) + "</i>" : "") +
        (a[0] === "mqModel" && v != null && S.spy != null ? '<i>vs SPY ' + pct(v - S.spy, 2) + "</i>" : "") + "</div>";
    }).join("");
    var rows = (D.rows || []).slice().reverse().map(function (r) {
      return "<tr><td>" + esc(r.recordedLabel) + "</td><td>" + esc(r.priceDate) + "</td><td>" + Number(r.frozenCore).toFixed(2) + "</td><td>" + Number(r.mqModel).toFixed(2) +
        "</td><td>" + Number(r.spy).toFixed(2) + "</td><td>" + Number(r.rsp).toFixed(2) + '</td><td class="' + cls(r.frozenCore - r.spy) + '">' + pct(r.frozenCore - r.spy, 2) +
        '</td><td class="' + cls(r.mqModel - r.spy) + '">' + pct(r.mqModel - r.spy, 2) + "</td><td>" + (r.stale ? "stale" : "ok") + "</td></tr>";
    }).join("");
    var mo = (D.months || []).map(function (m) {
      return "<tr><td>" + esc(m.month) + (m.partial ? " (to date)" : "") + '</td><td class="' + cls(m.frozenCore) + '">' + pct(m.frozenCore, 2) + '</td><td class="' + cls(m.mqModel) + '">' + pct(m.mqModel, 2) +
        '</td><td class="' + cls(m.spy) + '">' + pct(m.spy, 2) + '</td><td class="' + cls(m.rsp) + '">' + pct(m.rsp, 2) + "</td></tr>";
    }).join("");
    var last = (D.rows || [])[(D.rows || []).length - 1] || {};
    return '<div class="si-card"><h2>Monthly scorecard</h2><p class="si-sub">Frozen core and the Momentum + Quality model portfolio vs SPY and RSP, since the Dec 15, 2026 inception closes. One timestamped row per refresh, append-only and hash-chained.</p>' +
      '<span class="si-pill">Tracked / info only</span>' + (D.stale ? '<span class="si-pill warn">Stale data: ' + esc(D.staleReason || "") + "</span>" : "") +
      (D.chainValid === false ? '<span class="si-pill warn">Hash chain check failed</span>' : '<span class="si-pill">Hash chain valid · ' + (D.rows || []).length + " row(s)</span>") +
      '<h3>Since inception (' + esc(S.inceptionDate || "") + " → " + esc(S.latestDate || "") + " close)</h3><div class=\"si-grid\">" + kpi + "</div>" +
      chart(D.series || []) +
      '<h3>By month</h3><div class="si-tbl"><table><thead><tr><th>Month</th><th>Frozen core</th><th>M+Q model</th><th>SPY</th><th>RSP</th></tr></thead><tbody>' + (mo || '<tr><td colspan="5">No rows yet</td></tr>') + "</tbody></table></div>" +
      '<details><summary>Recorded rows (' + (D.rows || []).length + "), newest first</summary><div class=\"si-tbl\"><table><thead><tr><th>Recorded</th><th>Close</th><th>Frozen core</th><th>M+Q model</th><th>SPY</th><th>RSP</th><th>Core − SPY</th><th>M+Q − SPY</th><th>Data</th></tr></thead><tbody>" + rows + "</tbody></table></div>" +
      '<p class="si-note">Index values start at 100. Latest row hash: ' + esc((last.hash || "").slice(0, 16)) + "…</p></details></div>";
  }
  function flagChip(t, I) {
    var f = I && I.flags ? I.flags[t] : null;
    if (!f) return '<span class="si-chip none">Insider buying: none in 90d</span>';
    if (f.cluster3) return '<span class="si-chip">Insider cluster: ' + f.insiders10k + " insiders bought</span>";
    if (f.cluster2) return '<span class="si-chip two">2 insiders bought</span>';
    return '<span class="si-chip none">' + f.insidersBuying + " insider" + (f.insidersBuying === 1 ? "" : "s") + " bought</span>";
  }
  function insiderCard() {
    var I = window.INSIDER_BUYING; if (!I) return "";
    function row(r) {
      var f = (I.flags || {})[r.ticker] || {};
      return "<tr><td>" + esc(r.ticker) + (r.holding ? ' <span class="si-chip two">holding</span>' : "") + "</td><td>" + flagChip(r.ticker, I) + "</td><td>" + (f.insiders10k != null ? f.insiders10k : 0) +
        "</td><td>" + usd(f.totalUsd) + "</td><td>" + esc(f.lastFiling || "") + "</td><td class=\"si-l\">" + esc(r.group || "") + "</td></tr>";
    }
    var list = (I.current || []);
    var body = list.length ? list.map(row).join("") : '<tr><td colspan="6">No screener name or holding has 2+ insider buyers in the last 90 days.</td></tr>';
    var hold = (I.holdings || []).map(function (t) {
      var f = (I.flags || {})[t];
      return "<tr><td>" + esc(t) + "</td><td>" + flagChip(t, I) + "</td><td>" + (f ? f.insidersBuying : 0) + "</td><td>" + (f ? usd(f.totalUsd) : "–") + "</td><td>" + esc(f ? f.lastFiling : "–") + "</td></tr>";
    }).join("");
    var B = I.backtest || {};
    var bt = (B.rows || []).map(function (r) {
      return '<tr><td class="si-l">' + esc(r.name) + "</td><td>" + pct(r.cagr) + '</td><td class="' + cls(r.exSpy) + '">' + pct(r.exSpy) + "</td><td>" + pct(r.maxDD) + '</td><td class="' + cls(r.h1) + '">' + pct(r.h1) + '</td><td class="' + cls(r.h2) + '">' + pct(r.h2) + "</td></tr>";
    }).join("");
    var ev = (B.events || []).map(function (r) {
      return '<tr><td class="si-l">' + esc(r.horizon) + "</td><td>" + r.n + '</td><td class="' + cls(r.meanEx) + '">' + pct(r.meanEx, 2) + "</td><td>" + pct(r.medEx, 2) + "</td><td>" + (r.hit == null ? "n/a" : r.hit.toFixed(0) + "%") + "</td><td>" + pct(r.pre2020, 2) + "</td><td>" + pct(r.post2020, 2) + "</td></tr>";
    }).join("");
    return '<div class="si-card"><h2>Insider buying</h2><p class="si-sub">SEC Form 4 open-market purchases (code P) by officers and directors. Cluster = ' + esc(I.definition || "") + ". Filings " + esc(I.windowStart || "") + " to " + esc(I.windowEnd || "") + ".</p>" +
      '<span class="si-pill">Tracked / info only</span><span class="si-pill">Does not change scores or lists</span>' + (I.stale ? '<span class="si-pill warn">Stale: ' + esc(I.staleReason || "") + "</span>" : "") +
      "<h3>Your holdings</h3><div class=\"si-tbl\"><table><thead><tr><th>Ticker</th><th>Flag</th><th>Insiders buying</th><th>Total bought</th><th>Last filing</th></tr></thead><tbody>" + hold + "</tbody></table></div>" +
      "<h3>Screener names and holdings with 2+ insider buyers (last 90 days)</h3><div class=\"si-tbl\"><table><thead><tr><th>Ticker</th><th>Flag</th><th>Insiders ≥ $10K</th><th>Total bought</th><th>Last filing</th><th>List</th></tr></thead><tbody>" + body + "</tbody></table></div>" +
      (bt ? "<h3>Backtest: portfolios, " + esc(B.window || "") + "</h3><div class=\"si-tbl\"><table><thead><tr><th>Portfolio</th><th>CAGR</th><th>vs SPY / yr</th><th>Max DD</th><th>vs SPY before 2020</th><th>vs SPY 2020+</th></tr></thead><tbody>" + bt + "</tbody></table></div>" : "") +
      (ev ? "<h3>Backtest: returns after a cluster filing (primary definition)</h3><div class=\"si-tbl\"><table><thead><tr><th>Horizon</th><th>n</th><th>Mean vs SPY</th><th>Median vs SPY</th><th>Beat SPY</th><th>Mean vs SPY, before 2020</th><th>Mean vs SPY, 2020+</th></tr></thead><tbody>" + ev + "</tbody></table></div>" : "") +
      '<details><summary>Method and caveats</summary><p>' + (I.caveats || []).map(esc).join(" ") + "</p></details></div>";
  }
  function stockCard(t) {
    var I = window.INSIDER_BUYING; if (!I) return "";
    var f = (I.flags || {})[t];
    var txt = !f ? "No open-market insider purchases filed in the last 90 days." :
      f.insidersBuying + " officer/director" + (f.insidersBuying === 1 ? "" : "s") + " bought on the open market in the last 90 days (" + f.insiders10k + " with $10K or more), " + usd(f.totalUsd) + " total, last filing " + esc(f.lastFiling) + ".";
    return '<section class="si-stock si-card" aria-label="Insider buying"><h3>Insider buying <span class="si-pill">Tracked / info only</span></h3><div>' + flagChip(t, I) + "</div><p class=\"si-sub\" style=\"margin-top:6px\">" + txt + "</p></section>";
  }
  function render() {
    var app = document.getElementById("app"); if (!app || !app.children.length) return;
    var h = location.hash || "#/today";
    var route = h.replace(/^#\/?/, "").split("/")[0] || "today";
    var ex = document.getElementById("si-score");
    if (route === "today" || route === "performance") {
      if (!ex && window.SCORECARD) {
        css();
        var sec = document.createElement("section"); sec.id = "si-score"; sec.setAttribute("data-route", route); sec.setAttribute("aria-label", "Monthly scorecard");
        sec.innerHTML = scorecard();
        var fz = document.getElementById("fz-core");
        if (fz && fz.parentNode === app) app.insertBefore(sec, fz.nextSibling); else app.appendChild(sec);
      }
    } else if (ex) ex.remove();
    var ei = document.getElementById("si-insider");
    if (route === "today") {
      if (!ei && window.INSIDER_BUYING) {
        css();
        var s2 = document.createElement("section"); s2.id = "si-insider"; s2.setAttribute("aria-label", "Insider buying");
        s2.innerHTML = insiderCard();
        var sc = document.getElementById("si-score");
        if (sc && sc.parentNode === app) app.insertBefore(s2, sc.nextSibling); else app.appendChild(s2);
      }
    } else if (ei) ei.remove();
    var m = h.match(/^#\/stock\/([^?\/]+)/);
    if (m && window.INSIDER_BUYING && !app.querySelector(".si-stock")) {
      var t = decodeURIComponent(m[1]).toUpperCase();
      var I = window.INSIDER_BUYING;
      if ((I.universe || []).indexOf(t) >= 0 || (I.holdings || []).indexOf(t) >= 0) { css(); app.insertAdjacentHTML("beforeend", stockCard(t)); }
    }
  }
  var busy = false;
  function tick() { if (busy) return; busy = true; try { render(); } catch (e) {} busy = false; }
  window.addEventListener("hashchange", function () { setTimeout(tick, 450); });
  var start = function () { var app = document.getElementById("app"); if (app && window.MutationObserver) new MutationObserver(function () { setTimeout(tick, 160); }).observe(app, { childList: true }); setTimeout(tick, 700); };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
