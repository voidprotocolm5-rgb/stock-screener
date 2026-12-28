/* Bearish Bulls Picks — v3 Upgrades (Dec 28, 2026)
   1. Apple-clean 3-Tab Top Navigation (Today&#39;s Act List | Holdings & Swap Checker | Track Record vs. SPY)
   2. Unified Quote verification badge + Buffett (Q1-Q5) & Thiel (D1-D5) Lens chips + Hard-Gate enforcement
   3. 2x-Better Swap Checker (side-by-side Holdings vs Top Act-List Challengers)
   4. Live Track Record vs. SPY SVG Equity Curve + KPI Strip + SHA-256 Audit Table
   5. Ticker Detail Drawer (tucks deep modules cleanly behind one tap; preserves all routes & parity)
   Research only. Never invents data.
*/
(function () {
  "use strict";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function fmtMoney(v) {
    if (v == null || v === "" || isNaN(Number(v))) return "n/a";
    return "$" + Number(v).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmtPct(v, d) {
    if (v == null || v === "" || isNaN(Number(v))) return "n/a";
    var n = Number(v);
    return (n > 0 ? "+" : "") + n.toFixed(d == null ? 2 : d) + "%";
  }
  function fmtNum(v, d) {
    if (v == null || v === "" || isNaN(Number(v))) return "n/a";
    return Number(v).toFixed(d == null ? 1 : d);
  }
  function curView() {
    var h = (location.hash || "#/today").replace(/^#\/?/, "");
    return (h.split("/")[0] || "today").toLowerCase();
  }
  function curTicker() {
    var h = (location.hash || "").replace(/^#\/?/, "");
    var parts = h.split("/");
    return parts[0] === "stock" && parts[1] ? decodeURIComponent(parts[1]).toUpperCase() : null;
  }

  function getQuoteMap() {
    var map = {};
    var D = window.DATA || window.QUOTES || {};
    var list = D.stocks || D.quotes || D.tickers || D.rows || [];
    if (Array.isArray(list)) {
      list.forEach(function (r) {
        var tk = (r.ticker || r.symbol || "").toUpperCase();
        if (tk) map[tk] = r;
      });
    }
    return { map: map, updatedAt: D.updatedAt || null };
  }

  function getScoreEntry(tk) {
    var S = window.SCORES || {};
    var sc = (S.combined && S.combined.scores) || S.scores || {};
    return sc[tk] || null;
  }

  function getLensEntry(tk) {
    var L = window.LENSES;
    return (L && L.tickers && L.tickers[tk]) || null;
  }

  function lensChipsHtml(tk, compact) {
    var e = getLensEntry(tk);
    if (!e) return "";
    var b = e.buffett || {};
    var th = e.thiel || {};
    var bCls = b.score >= 4 ? "v3-chip-good" : b.score === 3 ? "v3-chip-accent" : "";
    var tCls = th.score >= 4 ? "v3-chip-good" : th.score === 3 ? "v3-chip-purple" : "";
    var out = '<span class="v3-lens-row">';
    out += '<span class="v3-chip ' + bCls + '" title="Buffett Quality Lens (Q1-Q5)">Buffett ' + esc(b.score) + "/" + esc(b.max || 5) + "</span>";
    out += '<span class="v3-chip ' + tCls + '" title="Thiel Durability Lens (D1-D5)">Thiel ' + esc(th.score) + "/" + esc(th.max || 5) + "</span>";
    if (e.lensAssisted && !(e.hardGates && e.hardGates.length)) {
      out += '<span class="v3-chip v3-chip-warn" title="Crossed 72 enter line with lens bonus (+' + esc(e.bonus) + ')">Lens-assisted</span>';
    }
    if (!compact && e.hardGates && e.hardGates.length) {
      out += '<span class="v3-chip v3-chip-bad" title="Hard gates always win: ' + esc(e.hardGates.join(", ")) + '">Hard-gated</span>';
    }
    out += "</span>";
    return out;
  }

  /* ---------- 1. Apple-Clean 3-Tab Top Nav ---------- */
  function upgradeNav() {
    var nav = document.querySelector("header.site-head nav.tabs");
    if (!nav) return;
    if (!nav.dataset.v3Upgraded) {
      nav.innerHTML =
        '<a href="#/today" data-nav="today" class="v3-primary-tab">Today&#39;s Act List</a>' +
        '<a href="#/holdings" data-nav="holdings" class="v3-primary-tab">Holdings &amp; Swap Checker</a>' +
        '<a href="#/performance" data-nav="performance" class="v3-primary-tab">Track Record vs. SPY</a>' +
        '<span class="v3-util-nav" aria-label="Secondary views">' +
          '<a href="#/trends" data-nav="trends">Market Read</a>' +
          '<a href="#/options" data-nav="options">Options</a>' +
          '<a href="#/more" data-nav="more">More</a>' +
        "</span>";
      nav.dataset.v3Upgraded = "1";
    }
    var v = curView();
    nav.querySelectorAll("a[data-nav]").forEach(function (a) {
      var match = a.getAttribute("data-nav") === v || (v === "record" && a.getAttribute("data-nav") === "performance");
      a.classList.toggle("is-active", match);
      if (match) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  /* ---------- 2. Today&#39;s Act List: Buffett/Thiel Chips + Quick Market Read Banner + Inspect Drawer ---------- */
  function enhanceToday() {
    var app = document.getElementById("app");
    if (!app) return;

    // Add concise Buffett/Thiel & Market Read banner once
    if (!document.getElementById("v3-today-banner")) {
      var L = window.LENSES;
      var T = window.TRENDS;
      var MQ = window.MQ_CORE;
      var assisted = (L && L.lensAssisted) || [];
      var regime = (MQ && MQ.regime && (MQ.regime.label || MQ.regime.headline || MQ.regime.state)) || "Live regime active";
      var trendLine = (T && T.headline && T.headline[0]) ? T.headline[0] : "Market read updated for today.";

      var banner = document.createElement("section");
      banner.id = "v3-today-banner";
      banner.className = "v3-card";
      banner.innerHTML =
        '<div class="v3-card-head">' +
          '<div>' +
            '<p class="v3-kicker">Bearish Bulls Picks · Dec 28, 2026</p>' +
            '<h2 class="v3-title">Today&#39;s Act List &amp; Investor Lenses</h2>' +
            '<p class="v3-sub">' + esc(trendLine) + ' <a href="#/trends">Open full Market Read →</a></p>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">' +
            '<span class="v3-chip v3-chip-accent">Regime: ' + esc(regime) + '</span>' +
            '<span class="v3-chip v3-chip-good">Buffett &amp; Thiel Lenses: ' + esc(L ? Object.keys(L.tickers || {}).length : 0) + ' scored</span>' +
            (assisted.length ? '<span class="v3-chip v3-chip-warn">Lens-assisted: ' + esc(assisted.join(", ")) + '</span>' : '') +
          '</div>' +
        '</div>' +
        '<p class="v3-sub" style="margin:0"><strong>Rule discipline:</strong> Buffett (Q1–Q5) and Thiel (D1–D5) chips show additive quality/durability scores (bonus capped at +4). <strong>Hard gates always win</strong> and are never rescued by lens points. Tap <em>Inspect</em> on any ticker to open its deep-research drawer.</p>';
      app.insertBefore(banner, app.firstChild);
    }

    // Attach Buffett/Thiel chips + Inspect button to ticker links in board tables/cards
    var links = app.querySelectorAll('a[href^="#/stock/"]');
    links.forEach(function (a) {
      if (a.dataset.v3Enhanced) return;
      if (a.closest("#v3-today-banner") || a.closest("#v3-swap-checker") || a.closest("#v3-spy-card")) return;
      var href = a.getAttribute("href") || "";
      var tk = decodeURIComponent(href.replace("#/stock/", "").split(/[?#]/)[0]).toUpperCase();
      if (!tk || !/^[A-Z0-9.-]{1,6}$/.test(tk)) return;
      a.dataset.v3Enhanced = "1";
      var chips = lensChipsHtml(tk, true);
      if (chips) {
        var wrap = document.createElement("span");
        wrap.innerHTML = chips + '<button type="button" class="v3-inspect-btn" data-v3-inspect="' + esc(tk) + '">Inspect</button>';
        a.insertAdjacentElement("afterend", wrap);
      }
    });
  }

  /* ---------- 3. Holdings & Swap Checker ---------- */
  function buildSwapCheckerHtml(selectedHolding) {
    var HC = window.HOLDINGS_COCKPIT;
    if (!HC || !HC.holdings) return "";
    var holdOrder = ["SEZL", "MU", "CRDO", "PLTR"].filter(function (t) { return HC.holdings[t]; });
    var active = holdOrder.indexOf(selectedHolding) >= 0 ? selectedHolding : holdOrder[0];
    var rep = (HC.replacement_bar_2x && HC.replacement_bar_2x.by_holding && HC.replacement_bar_2x.by_holding[active]) || {};
    var hm = rep.holding_metrics || {};
    var bar = rep.bar || {};
    var clears = rep.clears || [];
    var misses = rep.nearest_misses_min_of_growth_x_and_quality_x || [];
    var qInfo = getQuoteMap();

    var hLive = (HC.holdings[active].price && HC.holdings[active].price.live) || {};
    var hScore = getScoreEntry(active) || {};
    var hLens = getLensEntry(active);

    var pills = holdOrder.map(function (t) {
      var r = (HC.replacement_bar_2x && HC.replacement_bar_2x.by_holding && HC.replacement_bar_2x.by_holding[t]) || {};
      var nClr = (r.clears || []).length;
      return '<button type="button" class="v3-pill' + (t === active ? " is-on" : "") + '" data-v3-swap-hold="' + esc(t) + '">' +
        esc(t) + (nClr ? " (" + nClr + " clears)" : " · Hold") + "</button>";
    }).join("");

    var verdictBadge = clears.length
      ? '<span class="v3-chip v3-chip-warn">SWAP CANDIDATE — ' + clears.length + ' clears 2x bar</span>'
      : '<span class="v3-chip v3-chip-good">HOLD ' + esc(active) + ' — No challenger clears 2x bar</span>';

    var candidates = clears.concat(misses).slice(0, 6);
    var rowsHtml =
      '<tr class="is-holding">' +
        '<td><strong>' + esc(active) + '</strong> <span class="v3-chip v3-chip-accent">Current Holding</span></td>' +
        '<td class="v3-num">' + fmtMoney(hLive.last_price) + '</td>' +
        '<td class="v3-num">' + fmtPct(hm.fwd_rev_g, 1) + '</td>' +
        '<td class="v3-num">' + fmtPct(hm.fwd_eps_g, 1) + '</td>' +
        '<td class="v3-num">' + fmtNum(hm.Q, 1) + '</td>' +
        '<td class="v3-num">' + (hm.fscore != null ? esc(hm.fscore) : "n/a") + '</td>' +
        '<td>' + (hLens ? ('B ' + hLens.buffett.score + '/' + (hLens.buffett.max || 5) + ' · T ' + hLens.thiel.score + '/' + (hLens.thiel.max || 5)) : "n/a") + '</td>' +
        '<td class="v3-num">' + (hScore.score != null ? esc(hScore.score) : "n/a") + '</td>' +
        '<td><span class="v3-chip">Baseline</span></td>' +
      '</tr>';

    candidates.forEach(function (c) {
      var tk = c.ticker;
      var q = qInfo.map[tk] || {};
      var sc = getScoreEntry(tk) || {};
      var ln = getLensEntry(tk);
      var statusBadge = c.clears
        ? '<span class="v3-chip v3-chip-good">Clears 2x</span>'
        : (c.clears_but_gated ? '<span class="v3-chip v3-chip-bad">Gated</span>' : '<span class="v3-chip">Miss (' + esc(c.min_ratio != null ? c.min_ratio + "×" : "below 2×") + ')</span>');
      rowsHtml +=
        '<tr>' +
          '<td><a href="#/stock/' + encodeURIComponent(tk) + '"><strong>' + esc(tk) + '</strong></a> <button type="button" class="v3-inspect-btn" data-v3-inspect="' + esc(tk) + '">Inspect</button></td>' +
          '<td class="v3-num">' + fmtMoney(q.price) + '</td>' +
          '<td class="v3-num">' + (c.growth_x != null ? esc(c.growth_x) + "×" : "n/a") + '</td>' +
          '<td class="v3-num">' + (c.eps_growth_x != null && c.eps_growth_x !== "insufficient data" ? esc(c.eps_growth_x) + "×" : "n/a") + '</td>' +
          '<td class="v3-num">' + (c.quality_x != null ? esc(c.quality_x) + "×" : "n/a") + '</td>' +
          '<td class="v3-num">' + (sc.fscore != null ? esc(sc.fscore) : "n/a") + '</td>' +
          '<td>' + (ln ? ('B ' + ln.buffett.score + '/' + (ln.buffett.max || 5) + ' · T ' + ln.thiel.score + '/' + (ln.thiel.max || 5)) : "n/a") + '</td>' +
          '<td class="v3-num">' + (c.composite != null ? esc(c.composite) : "n/a") + '</td>' +
          '<td>' + statusBadge + '</td>' +
        '</tr>';
    });

    return (
      '<div class="v3-card-head">' +
        '<div>' +
          '<p class="v3-kicker">Concentrated Portfolio Discipline</p>' +
          '<h2 class="v3-title">2x-Better Swap Checker</h2>' +
          '<p class="v3-sub">A challenger only justifies replacing a holding if it clears <strong>≥ 2× forward revenue growth</strong>, <strong>≥ 2× forward EPS growth</strong> (when defined), and <strong>≥ 2× business quality Q = √(ROIC × FCF margin)</strong>, with F-Score ≥ holding and zero hard gates.</p>' +
        '</div>' +
        '<div>' + verdictBadge + '</div>' +
      '</div>' +
      '<div class="v3-pill-bar">' + pills + '</div>' +
      '<p class="v3-sub" style="margin-bottom:10px"><strong>' + esc(active) + ' 2x bar to beat:</strong> Rev growth ≥ ' + esc(bar.fwd_growth_x2) + '% · EPS growth ≥ ' + esc(bar.fwd_eps_growth_x2) + '% · Quality Q ≥ ' + esc(bar.Q_x2) + ' · F-Score ≥ ' + esc(bar.fscore_floor) + ' (' + esc(rep.candidates_evaluable || 0) + ' challengers evaluated).</p>' +
      '<div class="v3-table-wrap"><table class="v3-table">' +
        '<thead><tr><th>Ticker</th><th class="v3-num">Price</th><th class="v3-num">Rev Growth (or ×)</th><th class="v3-num">EPS Growth (or ×)</th><th class="v3-num">Quality Q (or ×)</th><th class="v3-num">F-Score</th><th>Buffett / Thiel</th><th class="v3-num">Score</th><th>Verdict</th></tr></thead>' +
        '<tbody>' + rowsHtml + '</tbody>' +
      '</table></div>'
    );
  }

  function enhanceHoldings() {
    var app = document.getElementById("app");
    var HC = window.HOLDINGS_COCKPIT;
    if (!app || !HC || !HC.holdings) return;

    // 1. Unified Quote Verification Banner
    if (!document.getElementById("v3-unified-banner")) {
      var muLive = (HC.holdings.MU && HC.holdings.MU.price && HC.holdings.MU.price.live) || {};
      var allUnified = ["SEZL", "MU", "CRDO", "PLTR"].every(function (t) {
        return !HC.holdings[t] || (HC.holdings[t].price && HC.holdings[t].price.live && HC.holdings[t].price.live.unified);
      });
      var b = document.createElement("div");
      b.id = "v3-unified-banner";
      b.className = "v3-unified-banner";
      b.innerHTML =
        '<div><strong>Unified Quote Source Active:</strong> Holdings Cockpit and Main Board share one canonical quote feed (' + esc(muLive.source || "quotes.json / Yahoo Finance") + ') · As of <strong>' + esc(muLive.as_of || HC.as_of) + '</strong>.</div>' +
        '<div><span class="v3-chip v3-chip-good">MU Board = Cockpit: ' + fmtMoney(muLive.last_price) + (allUnified ? " ✓ 100% Unified" : "") + '</span></div>';
      app.insertBefore(b, app.firstChild);
    }

    // 2. 2x-Better Swap Checker Card
    if (!document.getElementById("v3-swap-checker")) {
      var card = document.createElement("section");
      card.id = "v3-swap-checker";
      card.className = "v3-card";
      card.innerHTML = buildSwapCheckerHtml("MU");
      var banner = document.getElementById("v3-unified-banner");
      if (banner) banner.insertAdjacentElement("afterend", card);
      else app.insertBefore(card, app.firstChild);
    }
  }

  /* ---------- 4. Track Record vs. SPY SVG Equity Curve ---------- */
  function buildSpySvg(curve) {
    if (!curve || curve.length < 2) return '<p class="v3-sub">Not enough complete close dates yet to plot an equity curve.</p>';
    var W = 820, H = 270, padL = 52, padR = 72, padT = 18, padB = 34;
    var vals = [];
    curve.forEach(function (c) {
      ["model", "frozenCore", "spy", "rsp"].forEach(function (k) {
        if (typeof c[k] === "number") vals.push(c[k]);
      });
    });
    var minV = Math.floor(Math.min.apply(null, vals) - 1);
    var maxV = Math.ceil(Math.max.apply(null, vals) + 1);
    if (maxV <= minV) maxV = minV + 2;

    var xOf = function (i) { return padL + (i / (curve.length - 1)) * (W - padL - padR); };
    var yOf = function (v) { return padT + (1 - (v - minV) / (maxV - minV)) * (H - padT - padB); };

    var grid = "";
    var ticks = 4;
    for (var g = 0; g <= ticks; g++) {
      var gv = minV + (g / ticks) * (maxV - minV);
      var gy = yOf(gv);
      grid += '<line x1="' + padL + '" y1="' + gy.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + gy.toFixed(1) + '" stroke="currentColor" stroke-opacity="0.12" stroke-dasharray="3,3"/>';
      grid += '<text x="' + (padL - 8) + '" y="' + (gy + 4).toFixed(1) + '" text-anchor="end" font-size="11" fill="currentColor" opacity="0.65">' + gv.toFixed(0) + '</text>';
    }
    // 100 baseline
    if (minV <= 100 && maxV >= 100) {
      var y100 = yOf(100);
      grid += '<line x1="' + padL + '" y1="' + y100.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y100.toFixed(1) + '" stroke="currentColor" stroke-opacity="0.30" stroke-width="1.2"/>';
    }

    var xLabels = "";
    curve.forEach(function (c, i) {
      var step = Math.max(1, Math.floor(curve.length / 6));
      if (i === 0 || i === curve.length - 1 || i % step === 0) {
        xLabels += '<text x="' + xOf(i).toFixed(1) + '" y="' + (H - 10) + '" text-anchor="middle" font-size="11" fill="currentColor" opacity="0.65">' + esc(c.date.slice(5)) + '</text>';
      }
    });

    var series = [
      { key: "spy", label: "SPY", color: "#0b7a45", width: 2.6, dash: "" },
      { key: "model", label: "M+Q Model", color: "#1e4fd7", width: 2.8, dash: "" },
      { key: "frozenCore", label: "Frozen Core", color: "#6b4ea0", width: 2.2, dash: "5,3" },
      { key: "rsp", label: "RSP", color: "#9a6700", width: 1.8, dash: "2,3" }
    ];

    var paths = "";
    var endLabels = "";
    series.forEach(function (s) {
      var pts = [];
      curve.forEach(function (c, i) {
        if (typeof c[s.key] === "number") pts.push(xOf(i).toFixed(1) + "," + yOf(c[s.key]).toFixed(1));
      });
      if (!pts.length) return;
      paths += '<polyline fill="none" stroke="' + s.color + '" stroke-width="' + s.width + '" ' + (s.dash ? 'stroke-dasharray="' + s.dash + '" ' : '') + 'stroke-linejoin="round" stroke-linecap="round" points="' + pts.join(" ") + '"/>';
      var lastPt = curve[curve.length - 1][s.key];
      if (typeof lastPt === "number") {
        var lx = xOf(curve.length - 1);
        var ly = yOf(lastPt);
        paths += '<circle cx="' + lx.toFixed(1) + '" cy="' + ly.toFixed(1) + '" r="3.8" fill="' + s.color + '"/>';
        endLabels += '<text x="' + (lx + 7).toFixed(1) + '" y="' + (ly + 4).toFixed(1) + '" font-size="11" font-weight="700" fill="' + s.color + '">' + s.label + " " + lastPt.toFixed(1) + '</text>';
      }
    });

    return '<svg viewBox="0 0 ' + W + " " + H + '" style="display:block;width:100%;height:auto;max-width:100%;color:var(--v3-ink)" role="img" aria-label="Model Portfolio vs SPY Equity Curve">' +
      grid + xLabels + paths + endLabels + "</svg>";
  }

  function enhancePerformance() {
    var app = document.getElementById("app");
    var SB = window.SPY_BENCHMARK;
    if (!app || !SB || document.getElementById("v3-spy-card")) return;

    var s = SB.summary || {};
    var bModel = (SB.holdingsBreadth && SB.holdingsBreadth.model) || {};
    var card = document.createElement("section");
    card.id = "v3-spy-card";
    card.className = "v3-card";

    var auditRows = (SB.auditTrail || []).map(function (r) {
      return '<tr>' +
        '<td>#' + esc(r.seq) + '</td>' +
        '<td>' + esc(r.priceDate) + '</td>' +
        '<td>' + esc(r.recordedLabel) + '</td>' +
        '<td class="v3-num">' + fmtNum(r.mqModel, 2) + '</td>' +
        '<td class="v3-num">' + fmtNum(r.frozenCore, 2) + '</td>' +
        '<td class="v3-num">' + fmtNum(r.spy, 2) + '</td>' +
        '<td class="v3-num">' + fmtPct(r.mqModelVsSpy, 2) + '</td>' +
        '<td style="font-family:var(--mono);font-size:11.5px;color:var(--v3-muted)">' + esc(r.hashShort) + '</td>' +
      '</tr>';
    }).join("");

    var winners = (bModel.topWinners || []).map(function (w) {
      return '<span class="v3-chip v3-chip-good">' + esc(w.ticker) + " " + fmtPct(w.returnPct, 1) + '</span>';
    }).join(" ");
    var laggards = (bModel.topLaggards || []).map(function (w) {
      return '<span class="v3-chip v3-chip-bad">' + esc(w.ticker) + " " + fmtPct(w.returnPct, 1) + '</span>';
    }).join(" ");

    card.innerHTML =
      '<div class="v3-card-head">' +
        '<div>' +
          '<p class="v3-kicker">Verifiable Forward Track Record · Indexed to 100 at Inception</p>' +
          '<h2 class="v3-title">Model Portfolio vs. SPY Equity Curve</h2>' +
          '<p class="v3-sub">' + esc(SB.inceptionDate) + ' → ' + esc(SB.latestCloseDate) + ' (' + esc(SB.tradingDays) + ' complete trading days). Real historical closes only; SHA-256 append-only ledger.</p>' +
        '</div>' +
        '<div><span class="v3-chip ' + (s.modelAlphaPct >= 0 ? "v3-chip-good" : "v3-chip-bad") + '">Alpha vs SPY: ' + fmtPct(s.modelAlphaPct, 2) + ' (' + (s.modelAlphaBps >= 0 ? "+" : "") + esc(s.modelAlphaBps) + ' bps)</span></div>' +
      '</div>' +
      '<div class="v3-kpi-grid">' +
        '<div class="v3-kpi"><div class="v3-kpi-lbl">M+Q Model (Top 25)</div><div class="v3-kpi-val ' + (s.modelReturnPct >= 0 ? "up" : "dn") + '">' + fmtPct(s.modelReturnPct, 2) + '</div><div class="v3-kpi-sub">Max DD: ' + fmtPct(s.modelMaxDrawdownPct, 2) + '</div></div>' +
        '<div class="v3-kpi"><div class="v3-kpi-lbl">Frozen Core (25)</div><div class="v3-kpi-val ' + (s.frozenCoreReturnPct >= 0 ? "up" : "dn") + '">' + fmtPct(s.frozenCoreReturnPct, 2) + '</div><div class="v3-kpi-sub">Max DD: ' + fmtPct(s.frozenMaxDrawdownPct, 2) + '</div></div>' +
        '<div class="v3-kpi"><div class="v3-kpi-lbl">SPY Benchmark</div><div class="v3-kpi-val ' + (s.spyReturnPct >= 0 ? "up" : "dn") + '">' + fmtPct(s.spyReturnPct, 2) + '</div><div class="v3-kpi-sub">RSP: ' + fmtPct(s.rspReturnPct, 2) + ' · DD: ' + fmtPct(s.spyMaxDrawdownPct, 2) + '</div></div>' +
        '<div class="v3-kpi"><div class="v3-kpi-lbl">Win Rate</div><div class="v3-kpi-val">' + fmtNum(bModel.positiveRatePct, 0) + '%</div><div class="v3-kpi-sub">' + esc(bModel.positiveCount) + '/' + esc(bModel.count) + ' names green · ' + fmtNum(s.dailyBeatSpyRateModelPct, 0) + '% days beat SPY</div></div>' +
      '</div>' +
      '<div class="v3-chart-wrap">' +
        '<div class="v3-chart-legend">' +
          '<span class="v3-leg-item"><span class="v3-leg-dot" style="background:#1e4fd7"></span>M+Q Model (' + fmtPct(s.modelReturnPct, 2) + ')</span>' +
          '<span class="v3-leg-item"><span class="v3-leg-dot" style="background:#6b4ea0"></span>Frozen Core (' + fmtPct(s.frozenCoreReturnPct, 2) + ')</span>' +
          '<span class="v3-leg-item"><span class="v3-leg-dot" style="background:#0b7a45"></span>SPY (' + fmtPct(s.spyReturnPct, 2) + ')</span>' +
          '<span class="v3-leg-item"><span class="v3-leg-dot" style="background:#9a6700"></span>RSP (' + fmtPct(s.rspReturnPct, 2) + ')</span>' +
        '</div>' +
        buildSpySvg(SB.curve) +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;margin:10px 0 16px;font-size:12.5px">' +
        '<div><strong>Top Winners:</strong> ' + winners + '</div>' +
        '<div><strong>Laggards:</strong> ' + laggards + '</div>' +
      '</div>' +
      '<details open><summary style="cursor:pointer;font-weight:600;font-size:13.5px;margin-bottom:8px">Timestamped Snapshot Audit Trail (' + (SB.auditTrail || []).length + ' SHA-256 verified rows)</summary>' +
      '<div class="v3-table-wrap"><table class="v3-table">' +
        '<thead><tr><th>#</th><th>Close Date</th><th>Recorded (CT)</th><th class="v3-num">M+Q</th><th class="v3-num">Frozen</th><th class="v3-num">SPY</th><th class="v3-num">Alpha</th><th>SHA-256</th></tr></thead>' +
        '<tbody>' + auditRows + '</tbody>' +
      '</table></div></details>';

    app.insertBefore(card, app.firstChild);
  }

  /* ---------- 5. Ticker Detail Drawer + Stock Page Lens Card ---------- */
  function renderLensBreakdown(e) {
    if (!e) return '<p class="v3-sub">No Buffett/Thiel lens data available for this ticker.</p>';
    function listChecks(obj, title) {
      var rows = (obj.checks || []).map(function (c) {
        var badge = c.na ? '<span class="v3-chip">n/a</span>' : (c.pass ? '<span class="v3-chip v3-chip-good">Pass</span>' : '<span class="v3-chip v3-chip-bad">Fail</span>');
        return '<li><div><strong>' + esc(c.id) + '</strong> ' + esc(c.label) + '<div style="color:var(--v3-muted);font-size:11.5px">' + esc(c.value) + ' · ' + esc(c.source) + '</div></div><div>' + badge + '</div></li>';
      }).join("");
      return '<h4 style="margin:14px 0 4px">' + esc(title) + ' (' + esc(obj.score) + '/' + esc(obj.max || 5) + ')</h4><ul class="v3-check-list">' + rows + '</ul>';
    }
    var gates = (e.hardGates && e.hardGates.length)
      ? '<div style="margin:10px 0;padding:10px 12px;border-radius:12px;background:var(--v3-bad-bg);color:var(--v3-bad);font-size:12.5px"><strong>Hard Gates Failed (always win):</strong> ' + esc(e.hardGates.join(", ")) + '</div>'
      : '<div style="margin:10px 0;padding:8px 12px;border-radius:12px;background:var(--v3-good-bg);color:var(--v3-good);font-size:12.5px"><strong>Hard Gates:</strong> All passed · Base ' + esc(e.baseScore) + ' + Lens bonus +' + esc(e.bonus) + ' → Adjusted ' + esc(e.adjustedScore) + (e.lensAssisted ? ' (Lens-assisted)' : '') + '</div>';
    return gates + listChecks(e.buffett || {}, "Buffett Quality Lens (Q1–Q5)") + listChecks(e.thiel || {}, "Thiel Durability Lens (D1–D5)");
  }

  function openDrawer(tk) {
    closeDrawer();
    var qInfo = getQuoteMap();
    var q = qInfo.map[tk] || {};
    var sc = getScoreEntry(tk) || {};
    var ln = getLensEntry(tk);
    var cyc = (window.CYCLICAL_TAGS && window.CYCLICAL_TAGS.byTicker && window.CYCLICAL_TAGS.byTicker[tk]) || null;
    var ins = (window.INSIDER_BUYING && window.INSIDER_BUYING.byTicker && window.INSIDER_BUYING.byTicker[tk]) || null;

    var bd = document.createElement("div");
    bd.id = "v3-drawer-backdrop";
    bd.className = "v3-drawer-backdrop";
    bd.innerHTML =
      '<aside class="v3-drawer" role="dialog" aria-modal="true" aria-label="' + esc(tk) + ' Deep Research">' +
        '<div class="v3-drawer-hd">' +
          '<div>' +
            '<div style="display:flex;align-items:center;gap:8px"><strong style="font-size:1.25rem">' + esc(tk) + '</strong> <span class="v3-chip">' + fmtMoney(q.price) + ' (' + fmtPct(q.changePct, 2) + ')</span></div>' +
            '<div style="font-size:12.5px;color:var(--v3-muted)">' + esc(q.name || sc.name || "") + ' · Unified quote ' + esc(qInfo.updatedAt ? qInfo.updatedAt.slice(0, 16).replace("T", " ") : "") + '</div>' +
          '</div>' +
          '<button type="button" class="v3-drawer-close" aria-label="Close drawer">&times;</button>' +
        '</div>' +
        '<div class="v3-drawer-body">' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">' +
            '<a href="#/stock/' + encodeURIComponent(tk) + '" class="v3-chip v3-chip-accent" data-v3-close-go="1">Open full stock page &amp; chart →</a>' +
            (sc.score != null ? '<span class="v3-chip">Composite ' + esc(sc.score) + '</span>' : '') +
            (sc.fscore != null ? '<span class="v3-chip">F-Score ' + esc(sc.fscore) + '/9</span>' : '') +
            (cyc && cyc.cyclical ? '<span class="v3-chip v3-chip-warn">Lynch Cyclical</span>' : '') +
            (ins && ins.distinctInsiders ? '<span class="v3-chip v3-chip-good">Insider buys: ' + esc(ins.distinctInsiders) + ' insiders</span>' : '') +
          '</div>' +
          renderLensBreakdown(ln) +
        '</div>' +
      '</aside>';
    document.body.appendChild(bd);
  }

  function closeDrawer() {
    var ex = document.getElementById("v3-drawer-backdrop");
    if (ex) ex.remove();
  }

  function enhanceStockPage() {
    var tk = curTicker();
    var app = document.getElementById("app");
    if (!tk || !app || document.getElementById("v3-stock-lens-card")) return;
    var ln = getLensEntry(tk);
    if (!ln) return;
    var card = document.createElement("section");
    card.id = "v3-stock-lens-card";
    card.className = "v3-card";
    card.innerHTML =
      '<div class="v3-card-head">' +
        '<div><p class="v3-kicker">Investor Lenses · Additive Only</p><h2 class="v3-title">Buffett (Q1–Q5) &amp; Thiel (D1–D5) Breakdown</h2></div>' +
        '<div>' + lensChipsHtml(tk, false) + '</div>' +
      '</div>' +
      renderLensBreakdown(ln);
    app.appendChild(card);
  }

  /* ---------- Event Delegation & Lifecycle ---------- */
  document.addEventListener("click", function (ev) {
    var insBtn = ev.target.closest && ev.target.closest("[data-v3-inspect]");
    if (insBtn) {
      ev.preventDefault();
      ev.stopPropagation();
      openDrawer(insBtn.getAttribute("data-v3-inspect"));
      return;
    }
    var swapBtn = ev.target.closest && ev.target.closest("[data-v3-swap-hold]");
    if (swapBtn) {
      var box = document.getElementById("v3-swap-checker");
      if (box) box.innerHTML = buildSwapCheckerHtml(swapBtn.getAttribute("data-v3-swap-hold"));
      return;
    }
    if (ev.target.id === "v3-drawer-backdrop" || (ev.target.closest && (ev.target.closest(".v3-drawer-close") || ev.target.closest("[data-v3-close-go]")))) {
      closeDrawer();
    }
  });

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") closeDrawer();
  });

  var timer = null;
  function runAll() {
    upgradeNav();
    var v = curView();
    if (v === "today" || v === "lists" || v === "") enhanceToday();
    else if (v === "holdings") enhanceHoldings();
    else if (v === "performance" || v === "record") enhancePerformance();
    else if (v === "stock") enhanceStockPage();
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(runAll, 60);
  }

  window.addEventListener("hashchange", function () { closeDrawer(); schedule(); });
  window.addEventListener("load", schedule);
  var appEl = document.getElementById("app");
  if (appEl && window.MutationObserver) {
    new MutationObserver(schedule).observe(appEl, { childList: true, subtree: false });
  }
  schedule();
})();
