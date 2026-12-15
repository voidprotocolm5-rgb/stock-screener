/* ADDITION (Dec 15, 2026): investor playbooks (R4) under Books + display-only book-factor flags on stock pages.
   Additive only; reads books-investors.js and book-factors.js. Never changes scores, packs, gates, the Act list or Mid sma200_sb50. */
(function () {
  "use strict";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function sg(v, d) { return v == null ? "n/a" : (v > 0 ? "+" : "") + Number(v).toFixed(d == null ? 1 : d); }
  var CSS = "#bf-books,.bf-stock{margin:22px 0;font-family:-apple-system,BlinkMacSystemFont,'SF Pro Text','Segoe UI',Roboto,sans-serif}" +
    ".bf-card{border:1px solid var(--line,#e5e5ea);border-radius:18px;padding:18px 18px 14px;margin:14px 0;background:var(--card,transparent)}" +
    ".bf-card h2{font-size:1.3rem;margin:0 0 4px;letter-spacing:-.01em}.bf-card h3{font-size:1.02rem;margin:0 0 4px}" +
    ".bf-sub{color:var(--muted,#6e6e73);font-size:.9rem;margin:0 0 10px}.bf-take{font-size:1rem;margin:6px 0 10px}" +
    ".bf-chip{display:inline-block;font-size:.76rem;padding:3px 9px;border-radius:999px;margin:2px 4px 2px 0;font-weight:600;white-space:nowrap}" +
    ".bf-ok{background:rgba(52,199,89,.16);color:#1a7f37}.bf-bad{background:rgba(255,59,48,.13);color:#c0392b}.bf-mid{background:rgba(255,179,0,.18);color:#8a5a00}.bf-info{background:rgba(142,142,147,.16);color:var(--muted,#6e6e73)}.bf-blue{background:rgba(0,122,255,.12);color:#0a66c2}" +
    ".bf-tbl{overflow-x:auto;-webkit-overflow-scrolling:touch}.bf-tbl table{width:100%;border-collapse:collapse;font-size:.88rem}.bf-tbl th,.bf-tbl td{padding:7px 8px;text-align:right;border-bottom:1px solid var(--line,#e5e5ea);white-space:nowrap}.bf-tbl th:first-child,.bf-tbl td:first-child{text-align:left;white-space:normal;min-width:180px}" +
    ".bf-pos{color:#1a7f37}.bf-neg{color:#c0392b}.bf-card ul{margin:6px 0 6px 18px;padding:0}.bf-card li{margin:3px 0}.bf-card details{margin-top:8px}.bf-card summary{cursor:pointer;color:#0a66c2;font-size:.9rem}" +
    ".bf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px;margin:10px 0}.bf-kpi{border:1px solid var(--line,#e5e5ea);border-radius:12px;padding:10px 12px}.bf-kpi span{display:block;color:var(--muted,#6e6e73);font-size:.8rem}.bf-kpi b{display:block;font-size:1.05rem;margin-top:2px}" +
    ".bf-group{font-size:.8rem;text-transform:uppercase;letter-spacing:.06em;color:var(--muted,#6e6e73);margin:22px 0 4px}" +
    "@media(max-width:640px){.bf-card{padding:14px 13px 10px;border-radius:14px}.bf-tbl table{font-size:.82rem}}";
  function css() { if (!document.getElementById("bf-css")) { var s = document.createElement("style"); s.id = "bf-css"; s.textContent = CSS; document.head.appendChild(s); } }
  var ST = { helped_filter: "bf-ok", mixed: "bf-mid", failed: "bf-info", info: "bf-info", untested: "bf-info", benchmark: "bf-blue" };
  function cls(v) { return v == null ? "" : v > 0 ? "bf-pos" : v < 0 ? "bf-neg" : ""; }
  function redChips(s) {
    var h = "";
    if (s.altmanZone) h += '<span class="bf-chip ' + (s.altmanZone === "distress" ? "bf-bad" : s.altmanZone === "grey" ? "bf-mid" : "bf-ok") + '">Altman Z ' + esc(s.altmanZ) + " · " + esc(s.altmanZone) + "</span>";
    else h += '<span class="bf-chip bf-info">Altman Z n/a</span>';
    if (s.beneishFlag != null) h += '<span class="bf-chip ' + (s.beneishFlag ? "bf-bad" : "bf-ok") + '">Beneish M ' + esc(s.beneishM) + (s.beneishFlag ? " · check filings" : " · clean") + "</span>";
    else h += '<span class="bf-chip bf-info">Beneish M n/a</span>';
    if (s.piotroskiF != null) h += '<span class="bf-chip ' + (s.piotroskiF <= 3 ? "bf-bad" : s.piotroskiF >= 7 ? "bf-ok" : "bf-mid") + '">Piotroski F ' + esc(s.piotroskiF) + "/9</span>";
    return h;
  }
  function stockCard(t, s, BF) {
    var red = s.redFlags || [];
    var take = red.length ? "Red flag" + (red.length > 1 ? "s" : "") + ": " + red.map(function (x) { return { altman: "Altman distress zone", beneish: "Beneish manipulation-risk score", piotroski: "weak Piotroski score" }[x]; }).join(", ") + ". In the 10-year test, skipping flagged names helped." +
      (red.indexOf("beneish") !== -1 ? " The Beneish score leans on sales growth, so a fast grower can trip it without any sign of manipulation." : "")
      : (s.redFlagCheck === "pass" ? "No red flags (Altman, Beneish, Piotroski)." : "Red-flag check not available for this name (financials skip Altman and Beneish).");
    var mv = s.minerviniRules == null ? "n/a" : (s.minervini ? "Passes (7/7 price rules + RS " + s.rsPct + ")" : s.minerviniRules + "/7 price rules, RS " + (s.rsPct == null ? "n/a" : s.rsPct));
    var info = [
      ["Magic Formula rank", s.magicPct == null ? "n/a (financials/utilities skipped)" : "top " + Math.max(1, 100 - s.magicPct) + "% of screener"],
      ["CAN SLIM proxy", s.canslimN + " of 5 checks"],
      ["Mohanram G (growth)", s.mohanramG6 == null ? "n/a" : s.mohanramG6 + " of 6"],
      ["Moat-growth (Fisher/Thiel)", s.moat == null ? "n/a (needs GM ≥35%, growth ≥10%)" : s.moat + "/100"],
      ["Buffett-style quality", s.buffettQ ? "Yes" : "No"],
      ["Graham defensive", s.grahamDef ? "Yes" : "No"],
      ["Lynch PEG ≤1", s.lynchPeg == null ? "No" : "Yes (PEG " + s.lynchPeg + ")"],
      ["Price implies FCF growth", s.impliedFcfGrowth10y == null ? "n/a (FCF ≤ 0)" : sg(s.impliedFcfGrowth10y) + "% a year for 10 yrs"]
    ];
    return '<section class="bf-stock"><article class="bf-card"><h2>Investor-book flags</h2>' +
      '<p class="bf-sub">Display only · ' + esc(BF.asOfLabel) + (BF.stale ? " · stale: " + esc(BF.staleReason) : "") + " · SEC data " + esc(BF.secCacheDate) + "</p>" +
      '<p class="bf-take">' + esc(take) + "</p>" +
      '<p><b>Red-flag check</b> <span class="bf-chip bf-ok">Tested: avoiding helped</span><br>' + redChips(s) + "</p>" +
      '<p><b>Minervini trend template</b> <span class="bf-chip bf-mid">Tested: mixed</span><br>' + esc(mv) + "</p>" +
      '<details><summary>Info-only book checks</summary><div class="bf-grid">' + info.map(function (x) { return '<div class="bf-kpi"><span>' + esc(x[0]) + "</span><b>" + esc(x[1]) + "</b></div>"; }).join("") + "</div>" +
      '<p class="bf-sub">These did not beat SPY or Momentum + Quality in the 10-year test (or are untested). Details on <a href="#/books">Books</a>.</p></details></article></section>';
  }
  function booksSection() {
    var BI = window.BOOKS_INVESTORS, BF = window.BOOK_FACTORS; if (!BI) return "";
    var h = '<section id="bf-books">';
    var bt = BF && BF.backtest;
    h += '<article class="bf-card"><h2>Investor playbooks (R4): what held up</h2><p class="bf-sub">' + esc(BI.books.length) + " books and papers from hedge fund managers, quants, academics and angel investors. Principles are paraphrased (no quotes). Every measurable idea was backtested " + esc(BI.window) + ": monthly rebalance, top 25, equal weight, 30% sector cap, 10 bps.</p>";
    if (bt) h += '<p class="bf-take"><b>Bottom line:</b> two ideas beat both SPY (' + bt.spyCAGR + "% a year) and Momentum + Quality (" + bt.mqCAGR + "%): skipping red-flag names (" + bt.redFlagFilter.cagr + "%, " + sg(bt.redFlagFilter.exSPY) + " vs SPY, ahead in both halves) and the Minervini trend template (" + bt.minervini.cagr + "%, " + sg(bt.minervini.exSPY) + " but fragile). Most of that edge came in 2020–21. Everything else is info only.</p>";
    var key = { "MQ ex all three red flags": 1, "Minervini trend template + RS>=70": 1, "MQ  Momentum + quality (benchmark, engine D3)": 1, "SPY": 1, "Fisher/Thiel moat-growth proxy": 1, "Lynch PEG<=1 GARP": 1, "Greenblatt Magic Formula": 1, "O'Neil CAN SLIM proxy (cash if SPY<200d)": 1, "Buffett-style quality at fair price": 1, "Graham defensive (adapted)": 1, "Piotroski F>=8 in cheapest 20% book/market": 1 };
    function tbl(rows) {
      return '<div class="bf-tbl"><table><thead><tr><th>Strategy</th><th>CAGR</th><th>vs SPY</th><th>vs MQ</th><th>2015–20</th><th>2021–26</th><th>Ex 2020–21</th><th>Max DD</th><th>Yrs beat SPY</th></tr></thead><tbody>' +
        rows.map(function (r) { return "<tr><td>" + esc(r.name.replace("MQ  ", "MQ ")) + "</td><td>" + r.cagr.toFixed(1) + "%</td><td class='" + cls(r.exSPY) + "'>" + sg(r.exSPY) + "</td><td class='" + cls(r.vsMQ) + "'>" + sg(r.vsMQ) + "</td><td class='" + cls(r.h1) + "'>" + sg(r.h1) + "</td><td class='" + cls(r.h2) + "'>" + sg(r.h2) + "</td><td class='" + cls(r.ex2020_21) + "'>" + sg(r.ex2020_21) + "</td><td>" + r.maxDD.toFixed(0) + "%</td><td>" + esc(r.yrs) + "</td></tr>"; }).join("") + "</tbody></table></div>";
    }
    h += tbl(BI.results.filter(function (r) { return key[r.name]; })) +
      "<details><summary>All " + BI.results.length + " tested variants</summary>" + tbl(BI.results) + "</details>" +
      "<details><summary>Caveats (read before trusting any number)</summary><ul>" + BI.caveats.map(function (c) { return "<li>" + esc(c) + "</li>"; }).join("") + "</ul></details></article>";
    if (BF && BF.stocks) {
      h += '<article class="bf-card"><h3>Your holdings</h3><p class="bf-sub">Display only · ' + esc(BF.asOfLabel) + (BF.stale ? " · stale" : "") + "</p><div class='bf-tbl'><table><thead><tr><th>Stock</th><th>Red flags</th><th>Altman Z</th><th>Beneish M</th><th>Piotroski F</th><th>Minervini</th><th>Implied FCF growth</th></tr></thead><tbody>";
      (BF.holdings || []).forEach(function (t) { var s = BF.stocks[t]; if (!s) { h += "<tr><td>" + esc(t) + "</td><td colspan=6>n/a (not in SEC cache)</td></tr>"; return; }
        h += '<tr><td><a href="#/stock/' + encodeURIComponent(t) + '">' + esc(t) + "</a></td><td>" + (s.redFlags.length ? '<span class="bf-chip bf-bad">' + esc(s.redFlags.join(", ")) + "</span>" : s.redFlagCheck === "pass" ? '<span class="bf-chip bf-ok">none</span>' : "n/a") + "</td><td>" + esc(s.altmanZ == null ? "n/a" : s.altmanZ) + "</td><td>" + esc(s.beneishM == null ? "n/a" : s.beneishM) + "</td><td>" + esc(s.piotroskiF == null ? "n/a" : s.piotroskiF + "/9") + "</td><td>" + (s.minervini ? "Pass" : esc((s.minerviniRules == null ? "n/a" : s.minerviniRules + "/7") + " · RS " + (s.rsPct == null ? "n/a" : s.rsPct))) + "</td><td>" + esc(s.impliedFcfGrowth10y == null ? "n/a" : sg(s.impliedFcfGrowth10y) + "%/yr") + "</td></tr>"; });
      h += "</tbody></table></div>";
      if (BF.regime) h += '<p class="bf-sub" style="margin-top:10px"><b>Liquidity and regime (Druckenmiller idea):</b> ' + esc(BF.regime.note) + ". " + esc(BF.regime.status) + "</p>";
      h += "</article>";
    }
    var groups = {}; BI.books.forEach(function (b) { (groups[b.group] = groups[b.group] || []).push(b); });
    Object.keys(groups).forEach(function (g) {
      h += '<p class="bf-group">' + esc(g) + "</p>";
      groups[g].forEach(function (b) {
        h += '<article class="bf-card"><h3>' + esc(b.who) + " — <i>" + esc(b.title) + "</i> <span class='bf-sub'>(" + esc(b.year) + ")</span></h3>" +
          '<span class="bf-chip ' + (ST[b.status] || "bf-info") + '">' + esc(BI.status[b.status]) + "</span>" +
          "<ul>" + b.principles.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul>" +
          "<details><summary>What it screens for and how we measure it</summary><p><b>Screens for:</b> " + esc(b.screens) + "</p><p><b>Our data:</b> " + esc(b.maps) + "</p></details></article>";
      });
    });
    h += '<p class="tbl-note">Full write-up: library/BOOKS-RULES-R4-INVESTORS.md. Research only, not investment advice.</p></section>';
    return h;
  }
  var busy = false;
  function tick() {
    if (busy) return; busy = true;
    try {
      var app = document.getElementById("app"); if (!app) return;
      var route = (location.hash || "#/today").replace(/^#\/?/, "").split("/")[0] || "today";
      if (route === "books" && !document.getElementById("bf-books") && window.BOOKS_INVESTORS) { css(); app.insertAdjacentHTML("beforeend", booksSection()); }
      var m = (location.hash || "").match(/^#\/stock\/([^?\/]+)/);
      if (m && window.BOOK_FACTORS && !app.querySelector(".bf-stock")) {
        var t = decodeURIComponent(m[1]).toUpperCase(), s = window.BOOK_FACTORS.stocks[t] || window.BOOK_FACTORS.stocks[t.replace(".", "-")];
        if (s && app.children.length) { css(); app.insertAdjacentHTML("beforeend", stockCard(t, s, window.BOOK_FACTORS)); }
      }
    } finally { busy = false; }
  }
  window.addEventListener("hashchange", function () { setTimeout(tick, 400); });
  var app = document.getElementById("app");
  if (app && window.MutationObserver) new MutationObserver(function () { if (!busy) setTimeout(tick, 120); }).observe(app, { childList: true });
  setTimeout(tick, 600);
})();
