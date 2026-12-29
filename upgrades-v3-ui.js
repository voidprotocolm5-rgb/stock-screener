/* Bearish Bulls Picks — v3 + Phase 2 Upgrades (Dec 28, 2026)
   v3:
     1. Apple-clean 3-Tab Top Navigation (Today's Act List | Holdings & Swap Checker | Track Record vs. SPY)
     2. Unified Quote verification badge + Buffett (Q1-Q5) & Thiel (D1-D5) Lens chips + Hard-Gate enforcement
     3. 2x-Better Swap Checker (side-by-side Holdings vs Top Act-List Challengers)
     4. Live Track Record vs. SPY SVG Equity Curve + KPI Strip + SHA-256 Audit Table
     5. Ticker Detail Drawer (tucks deep modules cleanly behind one tap; preserves all routes & parity)
   Phase 2:
     6. Your Holdings (SEZL, MU, CRDO, PLTR) vs. SPY toggle + Sector Attribution horizontal bar chart
     7. Buy-Zone & Drawdown Panel on Holdings Cockpit (52W DD, 50D/200D distances, Fwd P/E & EV/Sales vs peers, zone badge)
     8. Real Earnings Countdown badges (Act List, Holdings, Drawer, Stock page) + Dated Catalyst & Risk Strip
     9. One-click Export / Print Tear Sheet (Ticker Detail Drawer + Track Record vs. SPY)
   Phase 3:
     10. Full portfolio: 7 tracked holdings (core 4 + EXLS, ORCL, DLO) + Custom Portfolio Weights (localStorage only)
     11. After-Tax Swap Hurdle calculator inside the 2x-Better Swap Checker (localStorage only)
     12. Insider Buying (3+ Insiders, 90d) filter chip on Today's Act List + Insiders: N pills
   Research only. Never invents data.
*/
(function () {
  "use strict";

  var perfState = {
    includeHoldings: true,
    attrMode: "model"
  };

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
  function fmtBps(v) {
    if (v == null || v === "" || isNaN(Number(v))) return "n/a";
    var n = Number(v);
    return (n > 0 ? "+" : "") + n + " bps";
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
    var D = window.WATCHLIST || window.DATA || window.QUOTES || {};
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

  function getEarningsCountdown(tk) {
    var EC = window.EARNINGS_COUNTDOWN;
    if (EC && EC.byTicker && EC.byTicker[tk]) return EC.byTicker[tk];
    return null;
  }

  function earningsBadgeHtml(tk) {
    var e = getEarningsCountdown(tk);
    if (!e || e.days == null || !e.label) return "";
    var soon = e.days <= 21;
    var lbl = e.days === 0 ? "Earnings today · " + e.label : "Earnings in " + e.days + "d · " + e.label;
    return '<span class="v3-earn-badge' + (soon ? " is-soon" : "") + '" title="Upcoming earnings (' + esc(e.source || "vendor est.") + ')">' + esc(lbl) + "</span>";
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

  /* ---------- 2. Today's Act List: Buffett/Thiel Chips + Earnings Countdown + Inspect Drawer ---------- */
  function enhanceToday() {
    var app = document.getElementById("app");
    if (!app) return;

    if (!document.getElementById("v3-today-banner")) {
      var L = window.LENSES;
      var T = window.TRENDS;
      var MQ = window.MQ_CORE;
      var EC = window.EARNINGS_COUNTDOWN;
      var assisted = (L && L.lensAssisted) || [];
      var regime = (MQ && MQ.regime && (MQ.regime.label || MQ.regime.headline || MQ.regime.state)) || "Live regime active";
      var trendLine = (T && T.headline && T.headline[0]) ? T.headline[0] : "Market read updated for today.";

      var banner = document.createElement("section");
      banner.id = "v3-today-banner";
      banner.className = "v3-card";
      banner.innerHTML =
        '<div class="v3-card-head">' +
          '<div>' +
            '<p class="v3-kicker">Bearish Bulls Picks · Dec 29, 2026</p>' +
            '<h2 class="v3-title">Today&#39;s Act List &amp; Investor Lenses</h2>' +
            '<p class="v3-sub">' + esc(trendLine) + ' <a href="#/trends">Open full Market Read →</a></p>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">' +
            '<span class="v3-chip v3-chip-accent">Regime: ' + esc(regime) + '</span>' +
            '<span class="v3-chip v3-chip-good">Buffett &amp; Thiel: ' + esc(L ? Object.keys(L.tickers || {}).length : 0) + ' scored</span>' +
            (EC && EC.count ? '<span class="v3-chip">Earnings dates: ' + esc(EC.count) + ' tracked</span>' : '') +
            (assisted.length ? '<span class="v3-chip v3-chip-warn">Lens-assisted: ' + esc(assisted.join(", ")) + '</span>' : '') +
          '</div>' +
        '</div>' +
        '<p class="v3-sub" style="margin:0"><strong>Rule discipline:</strong> Buffett (Q1–Q5) and Thiel (D1–D5) chips show additive quality/durability scores (bonus capped at +4). <strong>Hard gates always win</strong> and are never rescued by lens points. Tap <em>Inspect</em> on any ticker to open its deep-research drawer &amp; printable tear sheet.</p>';
      app.insertBefore(banner, app.firstChild);
    }

    var links = app.querySelectorAll('a[href^="#/stock/"]');
    links.forEach(function (a) {
      if (a.dataset.v3Enhanced) return;
      if (a.closest("#v3-today-banner") || a.closest("#v3-swap-checker") || a.closest("#v3-spy-card") || a.closest("#v3-buy-zone")) return;
      var href = a.getAttribute("href") || "";
      var tk = decodeURIComponent(href.replace("#/stock/", "").split(/[?#]/)[0]).toUpperCase();
      if (!tk || !/^[A-Z0-9.-]{1,6}$/.test(tk)) return;
      a.dataset.v3Enhanced = "1";
      var chips = lensChipsHtml(tk, true);
      var earn = earningsBadgeHtml(tk);
      if (chips || earn) {
        var wrap = document.createElement("span");
        wrap.innerHTML = chips + (earn ? " " + earn : "") + '<button type="button" class="v3-inspect-btn" data-v3-inspect="' + esc(tk) + '">Inspect</button>';
        a.insertAdjacentElement("afterend", wrap);
      }
    });
  }

  /* ---------- 3. Holdings & Swap Checker + Buy-Zone Panel + Dated Catalyst Strip ---------- */
  function buildBuyZoneHtml() {
    var HC = window.HOLDINGS_COCKPIT;
    if (!HC || !HC.holdings) return "";
    var order = ["SEZL", "MU", "CRDO", "PLTR", "EXLS", "ORCL", "DLO"].filter(function (t) { return HC.holdings[t] && HC.holdings[t].buy_zone; });
    if (!order.length) return "";

    var cards = order.map(function (t) {
      var h = HC.holdings[t];
      var bz = h.buy_zone;
      var live = (h.price && h.price.live) || {};
      var toneCls = bz.zone_tone === "good" ? "v3-chip-good" : bz.zone_tone === "warn" ? "v3-chip-warn" : bz.zone_tone === "bad" ? "v3-chip-bad" : "v3-chip-accent";
      var rangePct = 50;
      if (bz.high_52w && bz.low_52w != null && bz.high_52w > bz.low_52w && bz.price_used != null) {
        rangePct = Math.max(2, Math.min(100, Math.round(((bz.price_used - bz.low_52w) / (bz.high_52w - bz.low_52w)) * 100)));
      }
      var fpePeer = bz.peer_median_fwd_pe != null ? "vs " + fmtNum(bz.peer_median_fwd_pe, 1) + "× sector" : "";
      var evPeer = bz.peer_median_ev_sales != null ? "vs " + fmtNum(bz.peer_median_ev_sales, 1) + "× sector" : "";
      var chgCls = typeof live.change_pct === "number" ? (live.change_pct >= 0 ? "up" : "dn") : "";

      return (
        '<div class="v3-bz-card">' +
          '<div class="v3-bz-top">' +
            '<div>' +
              '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap">' +
                '<a href="#/stock/' + encodeURIComponent(t) + '" class="v3-bz-tk">' + esc(t) + '</a>' +
                '<span class="v3-bz-px">' + fmtMoney(live.last_price) + '</span>' +
                (live.change_pct != null ? '<span class="' + chgCls + '" style="font-size:12px;font-weight:600">' + fmtPct(live.change_pct, 2) + '</span>' : '') +
              '</div>' +
              '<div style="margin-top:4px;display:flex;flex-wrap:wrap;gap:5px;align-items:center">' +
                '<span class="v3-chip ' + toneCls + '">' + esc(bz.zone_badge) + '</span>' +
                earningsBadgeHtml(t) +
              '</div>' +
            '</div>' +
            '<button type="button" class="v3-inspect-btn" data-v3-inspect="' + esc(t) + '">Inspect</button>' +
          '</div>' +
          '<div>' +
            '<div style="display:flex;justify-content:space-between;font-size:11px;color:var(--v3-muted)">' +
              '<span>52W Low ' + fmtMoney(bz.low_52w) + '</span>' +
              '<span><strong>' + fmtPct(bz.drawdown_from_52w_high_pct, 1) + '</strong> from 52W High ' + fmtMoney(bz.high_52w) + '</span>' +
            '</div>' +
            '<div class="v3-range-bar" title="Position inside 52-week range: ' + rangePct + '%"><div class="v3-range-fill" style="width:' + rangePct + '%"></div></div>' +
          '</div>' +
          '<div class="v3-bz-metrics">' +
            '<div class="v3-bz-stat"><div class="v3-bz-stat-lbl">vs 50-Day SMA</div><div class="v3-bz-stat-val" style="color:' + (bz.dist_sma50_pct >= 0 ? "var(--v3-good)" : "var(--v3-bad)") + '">' + fmtPct(bz.dist_sma50_pct, 1) + '</div><div class="v3-bz-stat-sub">50D: ' + fmtMoney(bz.sma50) + '</div></div>' +
            '<div class="v3-bz-stat"><div class="v3-bz-stat-lbl">vs 200-Day SMA</div><div class="v3-bz-stat-val" style="color:' + (bz.dist_sma200_pct >= 0 ? "var(--v3-good)" : "var(--v3-bad)") + '">' + fmtPct(bz.dist_sma200_pct, 1) + '</div><div class="v3-bz-stat-sub">200D: ' + fmtMoney(bz.sma200) + '</div></div>' +
            '<div class="v3-bz-stat"><div class="v3-bz-stat-lbl">Forward P/E</div><div class="v3-bz-stat-val">' + (bz.forward_pe != null ? fmtNum(bz.forward_pe, 1) + "×" : "n/a") + '</div><div class="v3-bz-stat-sub">' + esc(fpePeer || (bz.pe_ttm != null ? "TTM " + fmtNum(bz.pe_ttm, 1) + "×" : "")) + '</div></div>' +
            '<div class="v3-bz-stat"><div class="v3-bz-stat-lbl">P/FCF · EV/Sales</div><div class="v3-bz-stat-val">' + (bz.p_fcf != null ? fmtNum(bz.p_fcf, 1) + "×" : "n/a") + ' · ' + (bz.ev_sales != null ? fmtNum(bz.ev_sales, 1) + "×" : "n/a") + '</div><div class="v3-bz-stat-sub">' + esc(evPeer) + '</div></div>' +
          '</div>' +
          '<p class="v3-bz-note">' + esc(bz.zone_note) + '</p>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="v3-card-head">' +
        '<div>' +
          '<p class="v3-kicker">Actionable Entry &amp; Risk Context · Unified Live Quotes</p>' +
          '<h2 class="v3-title">Buy-Zone &amp; Drawdown Panel</h2>' +
          '<p class="v3-sub">Real distance from 52-week highs, 50-day/200-day moving averages, and forward multiples vs. board sector medians — distinguishing constructive pullbacks from thesis checks.</p>' +
        '</div>' +
      '</div>' +
      '<div class="v3-bz-grid">' + cards + '</div>'
    );
  }

  function buildCatalystStripHtml() {
    var HC = window.HOLDINGS_COCKPIT;
    var items = (HC && HC.catalysts) || [];
    if (!items.length) return "";
    var cards = items.slice(0, 6).map(function (c) {
      var tags = (c.tags || []).map(function (tg) {
        var cls = (tg === "MU" || tg === "CRDO" || tg === "SEZL" || tg === "PLTR" || tg === "EXLS" || tg === "ORCL" || tg === "DLO") ? "v3-chip-warn" : "v3-chip-accent";
        return '<span class="v3-chip ' + cls + '">' + esc(tg) + '</span>';
      }).join("");
      var srcHtml = c.url
        ? '<a href="' + esc(c.url) + '" target="_blank" rel="noopener noreferrer">' + esc(c.source) + '</a>'
        : esc(c.source);
      return (
        '<div class="v3-cat-item' + (c.affectsHoldings ? " is-holding-hit" : "") + '">' +
          '<div class="v3-cat-meta">' +
            '<span><strong>' + esc(c.date) + '</strong></span>' +
            (c.eventDate ? '<span class="v3-chip v3-chip-bad">Event: ' + esc(c.eventDate) + '</span>' : '') +
            '<span>· ' + srcHtml + '</span>' +
          '</div>' +
          '<div class="v3-cat-title">' + esc(c.title) + '</div>' +
          (c.whyItMatters ? '<div class="v3-cat-why">' + esc(c.whyItMatters) + '</div>' : '') +
          '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:auto">' + tags + '</div>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="v3-card-head">' +
        '<div>' +
          '<p class="v3-kicker">Event Risk &amp; Macro Drivers · Cited Sources Only</p>' +
          '<h2 class="v3-title">Dated Catalyst &amp; Risk Strip</h2>' +
          '<p class="v3-sub">Live dated catalysts relevant to your holdings and active board sectors — check before scaling in or swapping.</p>' +
        '</div>' +
      '</div>' +
      '<div class="v3-cat-list">' + cards + '</div>'
    );
  }

  function buildSwapCheckerHtml(selectedHolding) {
    var HC = window.HOLDINGS_COCKPIT;
    if (!HC || !HC.holdings) return "";
    var holdOrder = ["SEZL", "MU", "CRDO", "PLTR", "EXLS", "ORCL", "DLO"].filter(function (t) { return HC.holdings[t]; });
    var active = holdOrder.indexOf(selectedHolding) >= 0 ? selectedHolding : holdOrder[0];
    p3SwapActive = active;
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
      '</table></div>' +
      p3TaxPanelHtml(active)
    );
  }

  function enhanceHoldings() {
    var app = document.getElementById("app");
    var HC = window.HOLDINGS_COCKPIT;
    if (!app || !HC || !HC.holdings) return;

    // 1. Unified Quote Verification Banner
    if (!document.getElementById("v3-unified-banner")) {
      var muLive = (HC.holdings.MU && HC.holdings.MU.price && HC.holdings.MU.price.live) || {};
      var allUnified = ["SEZL", "MU", "CRDO", "PLTR", "EXLS", "ORCL", "DLO"].every(function (t) {
        return !HC.holdings[t] || (HC.holdings[t].price && HC.holdings[t].price.live && HC.holdings[t].price.live.unified);
      });
      var b = document.createElement("div");
      b.id = "v3-unified-banner";
      b.className = "v3-unified-banner";
      b.innerHTML =
        '<div><strong>Unified Quote Source Active:</strong> Holdings Cockpit and Main Board share one canonical quote feed (' + esc(muLive.source || "quotes.json / Yahoo Finance") + ') · As of <strong>' + esc(muLive.as_of || HC.as_of) + '</strong>.</div>' +
        '<div><span class="v3-chip v3-chip-good">MU Board = Cockpit: ' + fmtMoney(muLive.last_price) + (allUnified ? " ✓ 7/7 holdings unified" : "") + '</span></div>';
      app.insertBefore(b, app.firstChild);
    }

    var anchor = document.getElementById("v3-unified-banner");

    // 2. Buy-Zone & Drawdown Panel
    if (!document.getElementById("v3-buy-zone")) {
      var bzHtml = buildBuyZoneHtml();
      if (bzHtml) {
        var bzCard = document.createElement("section");
        bzCard.id = "v3-buy-zone";
        bzCard.className = "v3-card";
        bzCard.innerHTML = bzHtml;
        if (anchor) anchor.insertAdjacentElement("afterend", bzCard);
        else app.insertBefore(bzCard, app.firstChild);
        anchor = bzCard;
      }
    } else {
      anchor = document.getElementById("v3-buy-zone");
    }

    // 2b. Phase 3: Custom Portfolio Weights (Local Only)
    if (!document.getElementById("p3-weights-holdings")) {
      var wHtml = p3WeightsPanelHtml("holdings");
      if (wHtml) {
        var wWrap = document.createElement("div");
        wWrap.innerHTML = wHtml;
        var wCard = wWrap.firstChild;
        if (anchor) anchor.insertAdjacentElement("afterend", wCard);
        else app.insertBefore(wCard, app.firstChild);
        anchor = wCard;
      }
    } else {
      anchor = document.getElementById("p3-weights-holdings");
    }

    // 3. Dated Catalyst & Risk Strip
    if (!document.getElementById("v3-catalyst-strip")) {
      var catHtml = buildCatalystStripHtml();
      if (catHtml) {
        var catCard = document.createElement("section");
        catCard.id = "v3-catalyst-strip";
        catCard.className = "v3-card";
        catCard.innerHTML = catHtml;
        if (anchor) anchor.insertAdjacentElement("afterend", catCard);
        else app.insertBefore(catCard, app.firstChild);
        anchor = catCard;
      }
    } else {
      anchor = document.getElementById("v3-catalyst-strip");
    }

    // 4. 2x-Better Swap Checker Card
    if (!document.getElementById("v3-swap-checker")) {
      var card = document.createElement("section");
      card.id = "v3-swap-checker";
      card.className = "v3-card";
      card.innerHTML = buildSwapCheckerHtml("MU");
      if (anchor) anchor.insertAdjacentElement("afterend", card);
      else app.insertBefore(card, app.firstChild);
    }
  }

  /* ---------- 4. Track Record vs. SPY + Your Holdings Toggle + Sector Attribution ---------- */
  function buildSpySvg(curve, includeHoldings) {
    if (!curve || curve.length < 2) return '<p class="v3-sub">Not enough complete close dates yet to plot an equity curve.</p>';
    var W = 820, H = 280, padL = 52, padR = 96, padT = 18, padB = 34;
    var keys = ["model", "frozenCore", "spy", "rsp"];
    if (includeHoldings) keys.push("yourHoldings");
    var vals = [];
    curve.forEach(function (c) {
      keys.forEach(function (k) {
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
      { key: "frozenCore", label: "Frozen Core", color: "#6b4ea0", width: 2.0, dash: "5,3" },
      { key: "rsp", label: "RSP", color: "#9a6700", width: 1.7, dash: "2,3" }
    ];
    if (includeHoldings) {
      series.unshift({ key: "yourHoldings", label: "Holdings", color: "#d9480f", width: 2.9, dash: "" });
    }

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

    return '<svg viewBox="0 0 ' + W + " " + H + '" style="display:block;width:100%;height:auto;max-width:100%;color:var(--v3-ink)" role="img" aria-label="Model Portfolio and Holdings vs SPY Equity Curve">' +
      grid + xLabels + paths + endLabels + "</svg>";
  }

  function buildSectorAttributionHtml(SB, mode) {
    var p3wAttr = mode === "yourHoldings" ? p3Weighted(p3LoadWeights()) : null;
    var attr = p3wAttr ? p3wAttr.attr : ((SB && SB.sectorAttribution && SB.sectorAttribution[mode]) || []);
    if (!attr.length) return "";
    var maxAbs = Math.max.apply(null, attr.map(function (r) { return Math.abs(r.vsSpyBps || 0); }).concat([50]));
    var rows = attr.map(function (r) {
      var bps = r.vsSpyBps || 0;
      var wPct = Math.min(48, Math.max(2, Math.round((Math.abs(bps) / maxAbs) * 48)));
      var tks = (r.tickers || []).slice(0, 4).map(function (x) { return x.ticker + " " + fmtPct(x.returnPct, 1); }).join(" · ");
      return (
        '<div class="v3-attr-row" title="' + esc(tks) + '">' +
          '<div class="v3-attr-sec">' + esc(r.sector) + '<small>' + esc(r.count) + ' names · ' + fmtNum(r.weightPct, 1) + '% wt · avg ' + fmtPct(r.avgReturnPct, 1) + '</small></div>' +
          '<div class="v3-attr-track"><div class="v3-attr-zero"></div><div class="v3-attr-bar ' + (bps >= 0 ? "is-pos" : "is-neg") + '" style="width:' + wPct + '%"></div></div>' +
          '<div class="v3-attr-val ' + (bps >= 0 ? "up" : "dn") + '">' + fmtBps(bps) + ' <span style="color:var(--v3-muted);font-weight:400">(' + fmtBps(r.contributionBps) + ')</span></div>' +
        '</div>'
      );
    }).join("");

    return (
      '<div class="v3-attr-wrap" id="v3-sector-attr">' +
        '<div class="v3-attr-head">' +
          '<div>' +
            '<strong style="font-size:13.5px">Sector Attribution vs. SPY (bps)</strong>' +
            '<div style="font-size:11.5px;color:var(--v3-muted)">Bar shows relative alpha vs SPY (bps); parentheses show total portfolio contribution (bps). Hover any row for tickers.</div>' +
          '</div>' +
          '<div class="v3-pill-bar" style="margin:0">' +
            '<button type="button" class="v3-pill' + (mode === "model" ? " is-on" : "") + '" data-v3-attr-mode="model">M+Q Model (25)</button>' +
            '<button type="button" class="v3-pill' + (mode === "yourHoldings" ? " is-on" : "") + '" data-v3-attr-mode="yourHoldings">Your Holdings (' + esc(p3wAttr ? p3wAttr.label : "EW Core 4") + ')</button>' +
          '</div>' +
        '</div>' +
        '<div class="v3-attr-rows">' + rows + '</div>' +
      '</div>'
    );
  }

  function renderPerformanceInner(SB) {
    var s = Object.assign({}, SB.summary || {});
    var p3w = p3Weighted(p3LoadWeights());
    var p3curve = SB.curve || [];
    var p3label = "EW Core 4";
    if (p3w) {
      p3label = p3w.label;
      s.holdingsReturnPct = p3w.returnPct;
      s.holdingsAlphaBps = p3w.alphaBps;
      s.holdingsAlphaPct = p3w.alphaPct;
      s.holdingsMaxDrawdownPct = p3w.maxDrawdownPct;
      p3curve = (SB.curve || []).map(function (c, i) { return Object.assign({}, c, { yourHoldings: p3w.nav[i] }); });
    }
    var bModel = (SB.holdingsBreadth && SB.holdingsBreadth.model) || {};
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

    return (
      '<div class="v3-card-head">' +
        '<div>' +
          '<p class="v3-kicker">Verifiable Forward Track Record · Indexed to 100 at Inception</p>' +
          '<h2 class="v3-title">Model Portfolio &amp; Holdings vs. SPY</h2>' +
          '<p class="v3-sub">' + esc(SB.inceptionDate) + ' → ' + esc(SB.latestCloseDate) + ' (' + esc(SB.tradingDays) + ' complete trading days). Real historical closes only; SHA-256 append-only ledger.</p>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">' +
          '<button type="button" class="v3-btn' + (perfState.includeHoldings ? " is-active" : "") + '" data-v3-toggle-holdings="1">' + (perfState.includeHoldings ? "✓ " : "+ ") + 'Include Your Holdings</button>' +
          '<button type="button" class="v3-btn" data-v3-print-perf="1">Print / Export Tear Sheet</button>' +
        '</div>' +
      '</div>' +
      '<div class="v3-kpi-grid">' +
        '<div class="v3-kpi"><div class="v3-kpi-lbl">M+Q Model (Top 25)</div><div class="v3-kpi-val ' + (s.modelReturnPct >= 0 ? "up" : "dn") + '">' + fmtPct(s.modelReturnPct, 2) + '</div><div class="v3-kpi-sub">Alpha: ' + fmtBps(s.modelAlphaBps) + ' · DD ' + fmtPct(s.modelMaxDrawdownPct, 2) + '</div></div>' +
        '<div class="v3-kpi"><div class="v3-kpi-lbl">Your Holdings (' + esc(p3label) + ')</div><div class="v3-kpi-val ' + (s.holdingsReturnPct >= 0 ? "up" : "dn") + '">' + fmtPct(s.holdingsReturnPct, 2) + '</div><div class="v3-kpi-sub">Alpha: ' + fmtBps(s.holdingsAlphaBps) + ' · DD ' + fmtPct(s.holdingsMaxDrawdownPct, 2) + '</div></div>' +
        '<div class="v3-kpi"><div class="v3-kpi-lbl">SPY Benchmark</div><div class="v3-kpi-val ' + (s.spyReturnPct >= 0 ? "up" : "dn") + '">' + fmtPct(s.spyReturnPct, 2) + '</div><div class="v3-kpi-sub">RSP: ' + fmtPct(s.rspReturnPct, 2) + ' · DD ' + fmtPct(s.spyMaxDrawdownPct, 2) + '</div></div>' +
        '<div class="v3-kpi"><div class="v3-kpi-lbl">Model Win Rate</div><div class="v3-kpi-val">' + fmtNum(bModel.positiveRatePct, 0) + '%</div><div class="v3-kpi-sub">' + esc(bModel.positiveCount) + '/' + esc(bModel.count) + ' green · ' + fmtNum(s.dailyBeatSpyRateModelPct, 0) + '% days beat SPY</div></div>' +
      '</div>' +
      buildSectorAttributionHtml(SB, perfState.attrMode) +
      '<div class="v3-chart-wrap">' +
        '<div class="v3-chart-legend">' +
          (perfState.includeHoldings ? '<span class="v3-leg-item"><span class="v3-leg-dot" style="background:#d9480f"></span>Your Holdings (' + esc(p3label) + ' · ' + fmtPct(s.holdingsReturnPct, 2) + ')</span>' : '') +
          '<span class="v3-leg-item"><span class="v3-leg-dot" style="background:#1e4fd7"></span>M+Q Model (' + fmtPct(s.modelReturnPct, 2) + ')</span>' +
          '<span class="v3-leg-item"><span class="v3-leg-dot" style="background:#6b4ea0"></span>Frozen Core (' + fmtPct(s.frozenCoreReturnPct, 2) + ')</span>' +
          '<span class="v3-leg-item"><span class="v3-leg-dot" style="background:#0b7a45"></span>SPY (' + fmtPct(s.spyReturnPct, 2) + ')</span>' +
          '<span class="v3-leg-item"><span class="v3-leg-dot" style="background:#9a6700"></span>RSP (' + fmtPct(s.rspReturnPct, 2) + ')</span>' +
        '</div>' +
        buildSpySvg(p3curve, perfState.includeHoldings) +
      '</div>' +
      '<div style="display:flex;flex-wrap:wrap;gap:10px;margin:10px 0 16px;font-size:12.5px">' +
        '<div><strong>Top Winners:</strong> ' + winners + '</div>' +
        '<div><strong>Laggards:</strong> ' + laggards + '</div>' +
      '</div>' +
      '<details open><summary style="cursor:pointer;font-weight:600;font-size:13.5px;margin-bottom:8px">Timestamped Snapshot Audit Trail (' + (SB.auditTrail || []).length + ' SHA-256 verified rows)</summary>' +
      '<div class="v3-table-wrap"><table class="v3-table">' +
        '<thead><tr><th>#</th><th>Close Date</th><th>Recorded (CT)</th><th class="v3-num">M+Q</th><th class="v3-num">Frozen</th><th class="v3-num">SPY</th><th class="v3-num">Alpha</th><th>SHA-256</th></tr></thead>' +
        '<tbody>' + auditRows + '</tbody>' +
      '</table></div></details>'
    );
  }

  function enhancePerformance() {
    var app = document.getElementById("app");
    var SB = window.SPY_BENCHMARK;
    if (!app || !SB) return;
    var card = document.getElementById("v3-spy-card");
    if (!card) {
      card = document.createElement("section");
      card.id = "v3-spy-card";
      card.className = "v3-card";
      app.insertBefore(card, app.firstChild);
    }
    card.innerHTML = renderPerformanceInner(SB);
    if (!document.getElementById("p3-weights-performance")) {
      var wHtml = p3WeightsPanelHtml("performance");
      if (wHtml) {
        var wWrap = document.createElement("div");
        wWrap.innerHTML = wHtml;
        card.insertAdjacentElement("afterend", wWrap.firstChild);
      }
    }
  }

  /* ---------- 5. Printable / Exportable Tear Sheet (Stock + Track Record) ---------- */
  function triggerPrintSheet(html) {
    var el = document.getElementById("v3-print-sheet");
    if (!el) {
      el = document.createElement("div");
      el.id = "v3-print-sheet";
      document.body.appendChild(el);
    }
    el.innerHTML = html;
    document.body.setAttribute("data-v3-print-mode", "1");
    var cleanup = function () {
      document.body.removeAttribute("data-v3-print-mode");
      window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    try {
      window.print();
    } catch (e) {
      cleanup();
    }
    setTimeout(cleanup, 2500);
  }

  function buildStockTearSheetHtml(tk) {
    var qInfo = getQuoteMap();
    var q = qInfo.map[tk] || {};
    var sc = getScoreEntry(tk) || {};
    var ln = getLensEntry(tk);
    var ec = getEarningsCountdown(tk);
    var HC = window.HOLDINGS_COCKPIT;
    var hObj = (HC && HC.holdings && HC.holdings[tk]) || null;
    var bz = hObj && hObj.buy_zone;
    var rep = (HC && HC.replacement_bar_2x && HC.replacement_bar_2x.by_holding && HC.replacement_bar_2x.by_holding[tk]) || null;

    var lensRows = "";
    if (ln) {
      ["buffett", "thiel"].forEach(function (k) {
        var obj = ln[k] || {};
        (obj.checks || []).forEach(function (c) {
          lensRows += '<tr><td><strong>' + esc(c.id) + '</strong></td><td>' + esc(c.label) + '</td><td>' + esc(c.value) + '</td><td>' + (c.na ? "n/a" : (c.pass ? "Pass" : "Fail")) + '</td></tr>';
        });
      });
    }

    var bzHtml = bz
      ? '<h3 style="margin:10px 0 4px">Buy-Zone &amp; Drawdown Context</h3>' +
        '<div class="v3-ps-grid">' +
          '<div class="v3-ps-box"><small>Zone</small><strong>' + esc(bz.zone_badge) + '</strong></div>' +
          '<div class="v3-ps-box"><small>52W Drawdown</small><strong>' + fmtPct(bz.drawdown_from_52w_high_pct, 1) + '</strong></div>' +
          '<div class="v3-ps-box"><small>vs 50D / 200D</small><strong>' + fmtPct(bz.dist_sma50_pct, 1) + ' / ' + fmtPct(bz.dist_sma200_pct, 1) + '</strong></div>' +
          '<div class="v3-ps-box"><small>Fwd P/E · EV/S</small><strong>' + (bz.forward_pe != null ? fmtNum(bz.forward_pe, 1) + "×" : "n/a") + ' · ' + (bz.ev_sales != null ? fmtNum(bz.ev_sales, 1) + "×" : "n/a") + '</strong></div>' +
        '</div>'
      : "";

    var swapHtml = rep
      ? '<p style="font-size:10pt;margin:6px 0"><strong>2x Swap Checker Verdict:</strong> ' + esc(rep.verdict || (rep.clears && rep.clears.length ? rep.clears.length + " challenger(s) clear 2x bar" : "Hold — no challenger clears 2x bar")) + ' (' + esc(rep.candidates_evaluable || 0) + ' challengers evaluated).</p>'
      : "";

    return (
      '<div class="v3-ps-head">' +
        '<div><div style="font-size:9pt;text-transform:uppercase;letter-spacing:0.06em;color:#555e6a">Bearish Bulls Picks · Stock Tear Sheet</div><h1 style="margin:2px 0 0;font-size:20pt">' + esc(tk) + ' — ' + esc(q.name || sc.name || tk) + '</h1></div>' +
        '<div style="text-align:right"><div style="font-size:16pt;font-weight:700;font-family:IBM Plex Mono,monospace">' + fmtMoney(q.price) + ' (' + fmtPct(q.changePct, 2) + ')</div><div style="font-size:8.5pt;color:#555e6a">Unified quote · ' + esc(qInfo.updatedAt || "") + '</div></div>' +
      '</div>' +
      '<div class="v3-ps-grid">' +
        '<div class="v3-ps-box"><small>Composite Score</small><strong>' + (sc.score != null ? esc(sc.score) : "n/a") + '</strong></div>' +
        '<div class="v3-ps-box"><small>Piotroski F-Score</small><strong>' + (sc.fscore != null ? esc(sc.fscore) + "/9" : "n/a") + '</strong></div>' +
        '<div class="v3-ps-box"><small>Buffett / Thiel</small><strong>' + (ln ? (ln.buffett.score + "/5 · " + ln.thiel.score + "/5") : "n/a") + '</strong></div>' +
        '<div class="v3-ps-box"><small>Next Earnings</small><strong>' + (ec ? (ec.label + " (" + ec.days + "d)") : "n/a") + '</strong></div>' +
      '</div>' +
      '<p style="font-size:10pt;margin:4px 0"><strong>Hard Gates:</strong> ' + (ln && ln.hardGates && ln.hardGates.length ? "FAILED — " + esc(ln.hardGates.join(", ")) : "All passed") + '</p>' +
      bzHtml +
      swapHtml +
      (lensRows ? '<h3 style="margin:10px 0 4px">Buffett (Q1–Q5) &amp; Thiel (D1–D5) Checklist</h3><table><thead><tr><th>Code</th><th>Criterion</th><th>Value</th><th>Status</th></tr></thead><tbody>' + lensRows + '</tbody></table>' : '') +
      '<div class="v3-ps-foot">Bearish Bulls Picks — Research and education only, not investment advice. Real market data only; missing values shown as n/a.</div>'
    );
  }

  function buildPerfTearSheetHtml() {
    var SB = window.SPY_BENCHMARK;
    if (!SB) return "";
    var s = Object.assign({}, SB.summary || {});
    var p3w = p3Weighted(p3LoadWeights());
    var p3label = p3w ? p3w.label : "EW Core 4";
    if (p3w) { s.holdingsReturnPct = p3w.returnPct; s.holdingsAlphaBps = p3w.alphaBps; }
    var attr = (p3w && perfState.attrMode === "yourHoldings") ? p3w.attr : ((SB.sectorAttribution && SB.sectorAttribution[perfState.attrMode]) || []);
    var p3curve = p3w ? (SB.curve || []).map(function (c, i) { return Object.assign({}, c, { yourHoldings: p3w.nav[i] }); }) : SB.curve;
    var attrRows = attr.map(function (r) {
      return '<tr><td>' + esc(r.sector) + '</td><td>' + esc(r.count) + '</td><td>' + fmtNum(r.weightPct, 1) + '%</td><td>' + fmtPct(r.avgReturnPct, 2) + '</td><td>' + fmtBps(r.contributionBps) + '</td><td><strong>' + fmtBps(r.vsSpyBps) + '</strong></td></tr>';
    }).join("");
    var auditRows = (SB.auditTrail || []).map(function (r) {
      return '<tr><td>#' + esc(r.seq) + '</td><td>' + esc(r.priceDate) + '</td><td>' + esc(r.recordedLabel) + '</td><td>' + fmtNum(r.mqModel, 2) + '</td><td>' + fmtNum(r.spy, 2) + '</td><td>' + fmtPct(r.mqModelVsSpy, 2) + '</td><td style="font-family:monospace">' + esc(r.hashShort) + '</td></tr>';
    }).join("");

    return (
      '<div class="v3-ps-head">' +
        '<div><div style="font-size:9pt;text-transform:uppercase;letter-spacing:0.06em;color:#555e6a">Bearish Bulls Picks · Investor Performance Tear Sheet</div><h1 style="margin:2px 0 0;font-size:18pt">Track Record vs. SPY (' + esc(SB.inceptionDate) + ' → ' + esc(SB.latestCloseDate) + ')</h1></div>' +
        '<div style="text-align:right;font-size:9pt;color:#555e6a">Generated ' + esc(SB.generatedLabel || "") + '<br>' + esc(SB.tradingDays) + ' complete trading days</div>' +
      '</div>' +
      '<div class="v3-ps-grid">' +
        '<div class="v3-ps-box"><small>M+Q Model (Top 25)</small><strong>' + fmtPct(s.modelReturnPct, 2) + '</strong></div>' +
        '<div class="v3-ps-box"><small>Your Holdings (' + esc(p3label) + ')</small><strong>' + fmtPct(s.holdingsReturnPct, 2) + '</strong></div>' +
        '<div class="v3-ps-box"><small>SPY Benchmark</small><strong>' + fmtPct(s.spyReturnPct, 2) + '</strong></div>' +
        '<div class="v3-ps-box"><small>Holdings Alpha vs SPY</small><strong>' + fmtBps(s.holdingsAlphaBps) + '</strong></div>' +
      '</div>' +
      '<div style="border:1px solid #d0d5dd;border-radius:8px;padding:8px;margin-bottom:10px">' + buildSpySvg(p3curve, perfState.includeHoldings) + '</div>' +
      '<h3 style="margin:8px 0 4px">Sector Attribution (' + (perfState.attrMode === "yourHoldings" ? "Your Holdings · " + p3label : "M+Q Model") + ' vs. SPY)</h3>' +
      '<table><thead><tr><th>Sector</th><th>Names</th><th>Weight</th><th>Avg Return</th><th>Contrib</th><th>vs SPY</th></tr></thead><tbody>' + attrRows + '</tbody></table>' +
      '<h3 style="margin:8px 0 4px">SHA-256 Verified Snapshot Audit Trail</h3>' +
      '<table><thead><tr><th>#</th><th>Close Date</th><th>Recorded (CT)</th><th>M+Q</th><th>SPY</th><th>Alpha</th><th>Hash</th></tr></thead><tbody>' + auditRows + '</tbody></table>' +
      '<div class="v3-ps-foot">Bearish Bulls Picks — Research and education only, not investment advice. Daily complete adjusted closes only; incomplete intraday bars excluded.</div>'
    );
  }

  /* ---------- 6. Ticker Detail Drawer + Stock Page Lens Card ---------- */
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
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap"><strong style="font-size:1.25rem">' + esc(tk) + '</strong> <span class="v3-chip">' + fmtMoney(q.price) + ' (' + fmtPct(q.changePct, 2) + ')</span> ' + earningsBadgeHtml(tk) + '</div>' +
            '<div style="font-size:12.5px;color:var(--v3-muted)">' + esc(q.name || sc.name || "") + ' · Unified quote ' + esc(qInfo.updatedAt ? qInfo.updatedAt.slice(0, 16).replace("T", " ") : "") + '</div>' +
          '</div>' +
          '<div style="display:flex;gap:6px;align-items:center">' +
            '<button type="button" class="v3-btn" data-v3-print-stock="' + esc(tk) + '">Tear Sheet</button>' +
            '<button type="button" class="v3-drawer-close" aria-label="Close drawer">&times;</button>' +
          '</div>' +
        '</div>' +
        '<div class="v3-drawer-body">' +
          '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px">' +
            '<a href="#/stock/' + encodeURIComponent(tk) + '" class="v3-chip v3-chip-accent" data-v3-close-go="1">Open full stock page &amp; chart →</a>' +
            (sc.score != null ? '<span class="v3-chip">Composite ' + esc(sc.score) + '</span>' : '') +
            (sc.fscore != null ? '<span class="v3-chip">F-Score ' + esc(sc.fscore) + '/9</span>' : '') +
            (cyc && cyc.cyclical ? '<span class="v3-chip v3-chip-warn">Lynch Cyclical</span>' : '') +
            (ins && ins.distinctInsiders ? '<span class="v3-chip v3-chip-good">Insider buys: ' + esc(ins.distinctInsiders) + ' insiders</span>' : '') +
            p3DrawerInsiderHtml(tk) +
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
        '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center">' + lensChipsHtml(tk, false) + ' ' + earningsBadgeHtml(tk) + ' <button type="button" class="v3-btn" data-v3-print-stock="' + esc(tk) + '">Print Tear Sheet</button></div>' +
      '</div>' +
      renderLensBreakdown(ln);
    app.appendChild(card);
  }


  /* ================= Phase 3 (Dec 28, 2026) =================
     P3-1 Full portfolio: 7 tracked holdings (core 4 + EXLS, ORCL, DLO) + Custom Portfolio Weights (localStorage only)
     P3-2 After-Tax Swap Hurdle calculator inside the 2x-Better Swap Checker (localStorage only)
     P3-3 Insider Buying (3+ insiders, 90d) filter chip on Today's Act List + Insiders: N pills
     Privacy: weights and cost basis live only in this browser's localStorage. Nothing is published or sent.
  */
  var P3_CORE4 = ["SEZL", "MU", "CRDO", "PLTR"];
  var P3_ALL7 = ["SEZL", "MU", "CRDO", "PLTR", "EXLS", "ORCL", "DLO"];
  var P3_WKEY = "bbp.p3.portfolioWeights.v1";
  var P3_TKEY = "bbp.p3.afterTaxHurdle.v1";
  var p3InsiderOnly = false;
  var p3SwapActive = "MU";
  var p3TaxOpen = false;

  function p3LSGet(k) { try { var s = localStorage.getItem(k); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
  function p3LSSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }

  function p3EqualCore4() { var w = {}; P3_ALL7.forEach(function (t) { w[t] = P3_CORE4.indexOf(t) >= 0 ? 25 : 0; }); return w; }
  function p3EqualAll7() { var w = {}; P3_ALL7.forEach(function (t) { w[t] = 100 / 7; }); return w; }

  function p3LoadWeights() {
    var s = p3LSGet(P3_WKEY);
    var w = p3EqualCore4();
    if (s && s.weights && typeof s.weights === "object") {
      P3_ALL7.forEach(function (t) {
        var v = Number(s.weights[t]);
        if (isFinite(v) && v >= 0) w[t] = Math.min(100, v);
      });
    }
    return w;
  }
  function p3SaveWeights(w) { p3LSSet(P3_WKEY, { weights: w, savedAt: new Date().toISOString() }); }

  function p3WeightsLabel(w) {
    var c4 = p3EqualCore4(), a7 = p3EqualAll7();
    var isC4 = P3_ALL7.every(function (t) { return Math.abs((w[t] || 0) - c4[t]) < 0.01; });
    if (isC4) return "EW Core 4";
    var isA7 = P3_ALL7.every(function (t) { return Math.abs((w[t] || 0) - a7[t]) < 0.01; });
    if (isA7) return "EW All 7";
    return "Custom weights";
  }

  function p3HoldingDaily() {
    var SB = window.SPY_BENCHMARK;
    return (SB && SB.holdingDaily && SB.holdingDaily.series) ? SB.holdingDaily : null;
  }

  /* Weighted buy-and-hold index from real per-holding daily closes (inception close = 100). */
  function p3Weighted(w) {
    var hd = p3HoldingDaily();
    var SB = window.SPY_BENCHMARK;
    if (!hd || !SB || !SB.curve) return null;
    var use = {};
    var tot = 0;
    P3_ALL7.forEach(function (t) { var v = Number(w[t]) || 0; if (v > 0 && hd.series[t]) { use[t] = v; tot += v; } });
    if (tot <= 0) { var c4 = p3EqualCore4(); P3_CORE4.forEach(function (t) { use[t] = c4[t]; }); tot = 100; }
    var n = SB.curve.length;
    var nav = [];
    for (var i = 0; i < n; i++) {
      var sum = 0, den = 0;
      Object.keys(use).forEach(function (t) {
        var idx = hd.series[t].index[i];
        if (typeof idx === "number") { sum += use[t] * idx; den += use[t]; }
      });
      nav.push(den > 0 ? Math.round((sum / den) * 100) / 100 : null);
    }
    var last = nav[nav.length - 1];
    var spyLast = SB.curve[n - 1].spy;
    var ret = last != null ? Math.round((last - 100) * 100) / 100 : null;
    var spyRet = spyLast != null ? Math.round((spyLast - 100) * 100) / 100 : null;
    var peak = null, mdd = 0;
    nav.forEach(function (v) { if (v == null) return; if (peak == null || v > peak) peak = v; var dd = (v / peak - 1) * 100; if (dd < mdd) mdd = dd; });
    var beats = 0, days = 0;
    for (var j = 1; j < n; j++) {
      var p = SB.curve[j - 1], c = SB.curve[j];
      if (nav[j - 1] && nav[j] && p.spy && c.spy) { days++; if (nav[j] / nav[j - 1] - 1 > c.spy / p.spy - 1) beats++; }
    }
    // Sector attribution (same formula as build_spy_benchmark.py)
    var bySec = {};
    Object.keys(use).forEach(function (t) {
      var s = hd.series[t];
      if (s.index[n - 1] == null) return;
      var sec = s.sector || "Unclassified";
      (bySec[sec] = bySec[sec] || []).push({ ticker: t, w: use[t], ret: s.index[n - 1] - 100 });
    });
    var attr = Object.keys(bySec).map(function (sec) {
      var ms = bySec[sec];
      var ws = ms.reduce(function (a, m) { return a + m.w; }, 0);
      var wsec = ws / tot;
      var avg = ms.reduce(function (a, m) { return a + m.w * m.ret; }, 0) / ws;
      return {
        sector: sec, count: ms.length, weightPct: Math.round(wsec * 1000) / 10, avgReturnPct: Math.round(avg * 100) / 100,
        contributionBps: Math.round(wsec * avg * 100), vsSpyBps: Math.round(wsec * (avg - spyRet) * 100),
        tickers: ms.slice().sort(function (a, b) { return b.ret - a.ret; }).map(function (m) { return { ticker: m.ticker, returnPct: Math.round(m.ret * 100) / 100 }; })
      };
    }).sort(function (a, b) { return b.vsSpyBps - a.vsSpyBps; });
    var norm = {};
    P3_ALL7.forEach(function (t) { norm[t] = use[t] ? Math.round((use[t] / tot) * 1000) / 10 : 0; });
    return {
      nav: nav, returnPct: ret, spyReturnPct: spyRet,
      alphaPct: ret != null && spyRet != null ? Math.round((ret - spyRet) * 100) / 100 : null,
      alphaBps: ret != null && spyRet != null ? Math.round((ret - spyRet) * 100) : null,
      maxDrawdownPct: Math.round(mdd * 100) / 100,
      dailyBeatSpyRatePct: days ? Math.round((beats / days) * 1000) / 10 : null,
      attr: attr, norm: norm, label: p3WeightsLabel(w),
      active: P3_ALL7.filter(function (t) { return norm[t] > 0; })
    };
  }

  function p3WeightsPanelHtml(where) {
    if (!p3HoldingDaily()) return "";
    var w = p3LoadWeights();
    var res = p3Weighted(w);
    var raw = 0; P3_ALL7.forEach(function (t) { raw += Number(w[t]) || 0; });
    var rows = P3_ALL7.map(function (t) {
      var v = Number(w[t]) || 0;
      var tag = P3_CORE4.indexOf(t) >= 0 ? "" : ' <span class="v3-chip v3-chip-accent p3-new-chip">Added</span>';
      return '<div class="p3-w-row" data-p3-w-row="' + t + '">' +
        '<label class="p3-w-tk" for="p3-w-num-' + where + '-' + t + '"><a href="#/stock/' + t + '">' + t + '</a>' + tag + '</label>' +
        '<input type="range" class="p3-w-range" min="0" max="100" step="1" value="' + Math.round(v) + '" data-p3-weight="' + t + '" aria-label="' + t + ' weight slider">' +
        '<span class="p3-w-numwrap"><input type="number" class="p3-w-num" id="p3-w-num-' + where + '-' + t + '" min="0" max="100" step="0.5" value="' + (Math.round(v * 100) / 100) + '" data-p3-weight="' + t + '" inputmode="decimal"><span>%</span></span>' +
        '<span class="p3-w-norm" data-p3-norm="' + t + '">' + (res ? fmtNum(res.norm[t], 1) : "n/a") + '% used</span>' +
      '</div>';
    }).join("");
    return '<section class="v3-card p3-weights" id="p3-weights-' + where + '" data-p3-weights-panel="' + where + '">' +
      '<div class="v3-card-head"><div>' +
        '<p class="v3-kicker">Full Portfolio · 7 Tracked Holdings · Stored Only In This Browser</p>' +
        '<h2 class="v3-title">Custom Portfolio Weights (Local Only)</h2>' +
        '<p class="v3-sub">Set your own weights for SEZL, MU, CRDO, PLTR, EXLS, ORCL and DLO. Weights are saved only in this browser (localStorage) — no dollar amounts or position sizes are stored or published. Entries are normalized to 100%. Default: Equal Weight (Core 4).</p>' +
      '</div><div><span class="v3-chip v3-chip-accent" data-p3-w-label>' + esc(res ? res.label : "") + '</span></div></div>' +
      '<div class="p3-w-grid">' + rows + '</div>' +
      '<div class="p3-w-actions">' +
        '<button type="button" class="v3-btn" data-p3-preset="core4">Equal Weight (Core 4)</button>' +
        '<button type="button" class="v3-btn" data-p3-preset="all7">Equal Weight (All 7)</button>' +
        '<span class="v3-sub" style="margin:0" data-p3-w-total>Entered total: ' + fmtNum(raw, 1) + '%</span>' +
      '</div>' +
      '<div class="p3-w-summary" data-p3-w-summary>' + p3WeightsSummaryHtml(res) + '</div>' +
    '</section>';
  }

  function p3WeightsSummaryHtml(res) {
    if (!res) return "";
    var SB = window.SPY_BENCHMARK || {};
    return '<div class="v3-kpi-grid p3-w-kpis">' +
      '<div class="v3-kpi"><div class="v3-kpi-lbl">Your Holdings (' + esc(res.label) + ')</div><div class="v3-kpi-val ' + (res.returnPct >= 0 ? "up" : "dn") + '" data-p3-sum-ret>' + fmtPct(res.returnPct, 2) + '</div><div class="v3-kpi-sub">DD ' + fmtPct(res.maxDrawdownPct, 2) + ' · ' + esc(res.active.join(", ")) + '</div></div>' +
      '<div class="v3-kpi"><div class="v3-kpi-lbl">Alpha vs. SPY</div><div class="v3-kpi-val ' + (res.alphaBps >= 0 ? "up" : "dn") + '" data-p3-sum-alpha>' + fmtBps(res.alphaBps) + '</div><div class="v3-kpi-sub">SPY ' + fmtPct(res.spyReturnPct, 2) + '</div></div>' +
      '<div class="v3-kpi"><div class="v3-kpi-lbl">Window</div><div class="v3-kpi-val" style="font-size:1rem">' + esc(SB.inceptionDate || "") + ' → ' + esc(SB.latestCloseDate || "") + '</div><div class="v3-kpi-sub">Real daily adjusted closes · inception = 100</div></div>' +
    '</div>';
  }

  function p3RefreshWeightPanels() {
    var w = p3LoadWeights();
    var res = p3Weighted(w);
    var raw = 0; P3_ALL7.forEach(function (t) { raw += Number(w[t]) || 0; });
    document.querySelectorAll("[data-p3-weights-panel]").forEach(function (panel) {
      P3_ALL7.forEach(function (t) {
        panel.querySelectorAll('[data-p3-weight="' + t + '"]').forEach(function (inp) {
          if (document.activeElement === inp) return;
          inp.value = inp.type === "range" ? Math.round(Number(w[t]) || 0) : Math.round((Number(w[t]) || 0) * 100) / 100;
        });
        var nm = panel.querySelector('[data-p3-norm="' + t + '"]');
        if (nm && res) nm.textContent = fmtNum(res.norm[t], 1) + "% used";
      });
      var lab = panel.querySelector("[data-p3-w-label]"); if (lab && res) lab.textContent = res.label;
      var tot = panel.querySelector("[data-p3-w-total]"); if (tot) tot.textContent = "Entered total: " + fmtNum(raw, 1) + "%";
      var sum = panel.querySelector("[data-p3-w-summary]"); if (sum) sum.innerHTML = p3WeightsSummaryHtml(res);
    });
  }

  function p3ApplyWeights(t, val) {
    var w = p3LoadWeights();
    var v = Number(val);
    if (!isFinite(v) || v < 0) v = 0;
    if (v > 100) v = 100;
    w[t] = v;
    p3SaveWeights(w);
    p3RefreshWeightPanels();
    if (curView() === "performance" || curView() === "record") enhancePerformance();
  }

  /* ---------- P3-2 After-Tax Swap Hurdle ---------- */
  function p3TaxDefaults() { return { basis: "", rateSel: "", rateCustom: "", growth: "", horizon: "1" }; }
  function p3LoadTax(t) {
    var all = p3LSGet(P3_TKEY) || {};
    return Object.assign(p3TaxDefaults(), all[t] || {});
  }
  function p3SaveTax(t, st) { var all = p3LSGet(P3_TKEY) || {}; all[t] = st; p3LSSet(P3_TKEY, all); }

  function p3TaxRate(st) {
    if (st.rateSel === "custom") { var c = Number(st.rateCustom); return st.rateCustom !== "" && isFinite(c) && c >= 0 ? c : null; }
    if (st.rateSel === "") return null;
    var r = Number(st.rateSel); return isFinite(r) ? r : null;
  }

  function p3TaxCompute(t) {
    var st = p3LoadTax(t);
    var HC = window.HOLDINGS_COCKPIT;
    var q = getQuoteMap().map[t] || {};
    var live = HC && HC.holdings && HC.holdings[t] && HC.holdings[t].price && HC.holdings[t].price.live;
    var P = (live && typeof live.last_price === "number") ? live.last_price : (typeof q.price === "number" ? q.price : null);
    var B = st.basis === "" ? null : Number(st.basis);
    var rate = p3TaxRate(st);
    var g = st.growth === "" ? null : Number(st.growth);
    var n = Number(st.horizon) || 1;
    var out = { price: P, basis: B, rate: rate, growth: g, years: n, ready: false };
    if (P == null || B == null || !isFinite(B) || B <= 0) return out;
    out.gainPct = (P / B - 1) * 100;
    var gainPerShare = Math.max(0, P - B);
    var taxShare = gainPerShare / P; // fraction of position value that is unrealized gain
    if (rate == null) { out.needRate = true; return out; }
    out.taxDragPct = taxShare * rate; // % of position value lost to tax on sale
    out.afterTaxPct = 100 - out.taxDragPct;
    out.ready = true;
    if (g != null && isFinite(g) && g > -100) {
      var a = out.afterTaxPct / 100;
      out.hurdlePct = ((1 + g / 100) / Math.pow(a, 1 / n) - 1) * 100;
      out.twoXPct = 2 * g;
      out.requiredPct = Math.max(out.hurdlePct, out.twoXPct);
      out.extraSpreadPts = out.requiredPct - out.hurdlePct;
      out.taxPremiumPts = out.hurdlePct - g;
    }
    return out;
  }

  function p3TaxResultsHtml(t) {
    var o = p3TaxCompute(t);
    if (o.price == null) return '<p class="v3-sub">Current unified quote for ' + esc(t) + ' is unavailable, so the hurdle cannot be computed.</p>';
    if (o.basis == null || !isFinite(o.basis) || o.basis <= 0) {
      return '<p class="v3-sub p3-tax-neutral">Neutral: enter your cost basis per share for ' + esc(t) + ' to compute the after-tax hurdle. Nothing is entered by default and nothing leaves this browser. Current unified price: <strong>' + fmtMoney(o.price) + '</strong>.</p>';
    }
    if (o.needRate) return '<p class="v3-sub p3-tax-neutral">Choose a capital gains tax rate to compute the tax drag. Unrealized gain vs. your basis: <strong>' + fmtPct(o.gainPct, 1) + '</strong>.</p>';
    var h = '<div class="v3-kpi-grid p3-tax-kpis">' +
      '<div class="v3-kpi"><div class="v3-kpi-lbl">Unrealized Gain</div><div class="v3-kpi-val ' + (o.gainPct >= 0 ? "up" : "dn") + '">' + fmtPct(o.gainPct, 1) + '</div><div class="v3-kpi-sub">Price ' + fmtMoney(o.price) + ' vs. your basis</div></div>' +
      '<div class="v3-kpi"><div class="v3-kpi-lbl">Tax Drag On Sale</div><div class="v3-kpi-val">' + fmtNum(o.taxDragPct, 2) + '%</div><div class="v3-kpi-sub">% of position value lost to tax at ' + fmtNum(o.rate, 1) + '%</div></div>' +
      '<div class="v3-kpi"><div class="v3-kpi-lbl">After-Tax Reinvestable</div><div class="v3-kpi-val">' + fmtNum(o.afterTaxPct, 2) + '%</div><div class="v3-kpi-sub">Capital left to reinvest after tax</div></div>' +
      '<div class="v3-kpi"><div class="v3-kpi-lbl">Break-Even Hurdle (' + esc(o.years) + 'Y)</div><div class="v3-kpi-val">' + (o.hurdlePct != null ? fmtNum(o.hurdlePct, 2) + "%/yr" : "n/a") + '</div><div class="v3-kpi-sub">' + (o.hurdlePct != null ? "Challenger annualized return to match holding" : "Enter expected holding growth") + '</div></div>' +
    '</div>';
    if (o.hurdlePct != null) {
      h += '<p class="v3-sub p3-tax-line">To just break even vs. holding ' + esc(t) + ' (expected ' + fmtNum(o.growth, 1) + '%/yr) over ' + esc(o.years) + ' year' + (o.years > 1 ? "s" : "") + ', a challenger must return at least <strong>' + fmtNum(o.hurdlePct, 2) + '%/yr</strong>' +
        (o.taxPremiumPts > 0.0001 ? ' (' + fmtNum(o.taxPremiumPts, 2) + ' pts/yr above the holding, to earn back the tax paid on sale)' : ' (no taxable gain, so no tax premium)') + '.</p>' +
        '<p class="v3-sub p3-tax-line">The <strong>2x-better bar</strong> asks for at least twice the holding&#39;s expected growth = <strong>' + fmtNum(o.twoXPct, 2) + '%/yr</strong>. ' +
        (o.twoXPct >= o.hurdlePct
          ? 'That is ' + fmtNum(o.extraSpreadPts, 2) + ' pts/yr above the break-even hurdle, so the 2x bar is the binding test: challenger needs <strong>≥ ' + fmtNum(o.requiredPct, 2) + '%/yr</strong>.'
          : 'The after-tax break-even hurdle is higher than the 2x bar by ' + fmtNum(o.hurdlePct - o.twoXPct, 2) + ' pts/yr, so the tax hurdle binds: challenger needs <strong>≥ ' + fmtNum(o.requiredPct, 2) + '%/yr</strong>.') + '</p>';
    }
    h += '<p class="v3-sub" style="font-size:11.5px">Illustrative math only: assumes the gain is taxed at sale, the rate applies to the gain, and returns compound annually. Not tax advice.</p>';
    return h;
  }

  function p3TaxPanelHtml(t) {
    var st = p3LoadTax(t);
    var rates = [["20", "20% LTCG"], ["23.8", "23.8% LTCG+NIIT"], ["37", "37% STCG"], ["custom", "Custom %"]];
    var opts = '<option value=""' + (st.rateSel === "" ? " selected" : "") + '>Choose rate…</option>' + rates.map(function (r) {
      return '<option value="' + r[0] + '"' + (st.rateSel === r[0] ? " selected" : "") + '>' + r[1] + '</option>';
    }).join("");
    var hz = ["1", "3", "5"].map(function (y) { return '<option value="' + y + '"' + (String(st.horizon) === y ? " selected" : "") + '>' + y + 'Y</option>'; }).join("");
    return '<details class="p3-tax" id="p3-tax-panel"' + (p3TaxOpen ? " open" : "") + '>' +
      '<summary>After-Tax Swap Hurdle (Local Only) · ' + esc(t) + '</summary>' +
      '<p class="v3-sub">Optional. Your cost basis and tax rate are saved only in this browser (localStorage) and are never published. Leave blank for a neutral result.</p>' +
      '<div class="p3-tax-inputs">' +
        '<label>Your Cost Basis ($ per share)<input type="number" min="0" step="0.01" inputmode="decimal" placeholder="blank" value="' + esc(st.basis) + '" data-p3-tax="basis"></label>' +
        '<label>Capital Gains Tax Rate<select data-p3-tax="rateSel">' + opts + '</select></label>' +
        '<label class="p3-tax-custom"' + (st.rateSel === "custom" ? "" : ' hidden') + '>Custom Rate (%)<input type="number" min="0" max="60" step="0.1" inputmode="decimal" placeholder="%" value="' + esc(st.rateCustom) + '" data-p3-tax="rateCustom"></label>' +
        '<label>Expected ' + esc(t) + ' Annual Growth (%)<input type="number" step="0.1" inputmode="decimal" placeholder="blank" value="' + esc(st.growth) + '" data-p3-tax="growth"></label>' +
        '<label>Horizon<select data-p3-tax="horizon">' + hz + '</select></label>' +
      '</div>' +
      '<div class="p3-tax-results" id="p3-tax-results">' + p3TaxResultsHtml(t) + '</div>' +
      '<button type="button" class="v3-btn" data-p3-tax-clear="' + esc(t) + '">Clear (back to neutral)</button>' +
    '</details>';
  }

  /* ---------- P3-3 Insider Buying ---------- */
  function p3Insider(tk) {
    var IB = window.INSIDER_BUYING;
    var f = IB && IB.flags && IB.flags[tk];
    return f || null;
  }
  function p3InsiderPillHtml(tk) {
    var f = p3Insider(tk);
    if (!f || !f.cluster3) return "";
    var IB = window.INSIDER_BUYING || {};
    var n = f.insiders10k != null ? f.insiders10k : f.insidersBuying;
    return '<span class="v3-chip v3-chip-good p3-insider-pill" title="Insider buying cluster: ' + esc(n) + ' distinct officers/directors each bought $10K+ on the open market; Form 4 filings ' + esc(IB.windowStart || "") + ' to ' + esc(IB.windowEnd || "") + ' (90 days). Last filing ' + esc(f.lastFiling || "n/a") + '. Info only.">Insiders: ' + esc(n) + '</span>';
  }
  function p3ClusterList() {
    var IB = window.INSIDER_BUYING;
    var f = (IB && IB.flags) || {};
    return Object.keys(f).filter(function (k) { return f[k] && f[k].cluster3; }).sort();
  }

  function p3InsiderBarHtml() {
    var IB = window.INSIDER_BUYING || {};
    var list = p3ClusterList();
    return '<div class="p3-insider-bar" id="p3-insider-bar">' +
      '<button type="button" class="v3-pill p3-insider-chip' + (p3InsiderOnly ? " is-on" : "") + '" data-p3-insider-toggle="1" aria-pressed="' + (p3InsiderOnly ? "true" : "false") + '">' + (p3InsiderOnly ? "✓ " : "") + 'Insider Buying (3+ Insiders, 90d)</button>' +
      '<span class="v3-sub p3-insider-status" id="p3-insider-status" style="margin:0">' + list.length + ' board names have 3+ insider buyers · filings ' + esc(IB.windowStart || "") + ' to ' + esc(IB.windowEnd || "") + '</span>' +
    '</div>';
  }

  function p3ApplyInsiderFilter() {
    var app = document.getElementById("app");
    if (!app) return;
    var bar = document.getElementById("p3-insider-bar");
    if (!bar) {
      var anchor = document.getElementById("decide-tabs") || document.getElementById("v3-today-banner");
      var wrap = document.createElement("div");
      wrap.innerHTML = p3InsiderBarHtml();
      bar = wrap.firstChild;
      if (anchor && anchor.id === "decide-tabs") anchor.insertAdjacentElement("beforebegin", bar);
      else if (anchor) anchor.insertAdjacentElement("afterend", bar);
      else app.insertBefore(bar, app.firstChild);
    } else {
      var chip = bar.querySelector("[data-p3-insider-toggle]");
      if (chip) {
        chip.classList.toggle("is-on", p3InsiderOnly);
        chip.setAttribute("aria-pressed", p3InsiderOnly ? "true" : "false");
        chip.textContent = (p3InsiderOnly ? "✓ " : "") + "Insider Buying (3+ Insiders, 90d)";
      }
    }
    // pills on rows + cards
    app.querySelectorAll("tr.tier-row[data-ticker], article.board-card[data-ticker]").forEach(function (row) {
      var tk = (row.getAttribute("data-ticker") || "").toUpperCase();
      var pill = p3InsiderPillHtml(tk);
      var existing = row.querySelector(".p3-insider-pill");
      if (pill && !existing) {
        var a = row.querySelector('a[href^="#/stock/"]');
        if (a) a.insertAdjacentHTML("afterend", pill);
      }
      var match = !!pill;
      if (p3InsiderOnly && !match) {
        if (!row.hasAttribute("data-p3-hidden")) { row.setAttribute("data-p3-hidden", "1"); row.style.display = "none"; }
      } else if (row.hasAttribute("data-p3-hidden")) {
        row.removeAttribute("data-p3-hidden"); row.style.display = "";
      }
    });
    var status = document.getElementById("p3-insider-status");
    if (status) {
      var IB = window.INSIDER_BUYING || {};
      if (p3InsiderOnly) {
        var vis = {};
        app.querySelectorAll("tr.tier-row[data-ticker], article.board-card[data-ticker]").forEach(function (row) {
          var tk = (row.getAttribute("data-ticker") || "").toUpperCase();
          if (p3Insider(tk) && p3Insider(tk).cluster3) vis[tk] = 1;
        });
        var names = Object.keys(vis).sort();
        var tab = document.querySelector("#decide-tabs .decide-tab[aria-selected='true']");
        var tabName = tab ? tab.textContent.replace(/\s*\d+\s*$/, "").trim() : "this view";
        status.innerHTML = '<strong>' + names.length + '</strong> match' + (names.length === 1 ? "" : "es") + ' in ' + esc(tabName) + (names.length ? ': ' + esc(names.join(", ")) : "") +
          '. All board cluster names: ' + esc(p3ClusterList().join(", ")) + '. <span class="p3-insider-links">' + p3ClusterList().map(function (t) { return '<a href="#/stock/' + encodeURIComponent(t) + '">' + esc(t) + '</a>'; }).join(" · ") + '</span>';
      } else {
        status.textContent = p3ClusterList().length + " board names have 3+ insider buyers · filings " + (IB.windowStart || "") + " to " + (IB.windowEnd || "");
      }
    }
  }

  function p3ShowAllRows() {
    var btns = document.querySelectorAll("#app button");
    for (var i = 0; i < btns.length; i++) {
      if (/^Show all \d+/.test((btns[i].textContent || "").trim())) { btns[i].click(); return true; }
    }
    return false;
  }

  function p3DrawerInsiderHtml(tk) {
    var f = p3Insider(tk);
    if (!f || !f.insidersBuying) return "";
    var IB = window.INSIDER_BUYING || {};
    var n = f.cluster3 && f.insiders10k != null ? f.insiders10k : f.insidersBuying;
    var kind = f.cluster3 ? "cluster (3+ insiders, 90d)" : (f.cluster2 ? "2-insider flag" : "insider buying");
    return '<span class="v3-chip ' + (f.cluster3 ? "v3-chip-good" : "") + ' p3-insider-pill" title="SEC Form 4 open-market purchases by officers/directors">Insiders: ' + esc(n) + ' · ' + esc(kind) + ' · ' + esc(IB.windowStart || "") + ' to ' + esc(IB.windowEnd || "") + '</span>';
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
    var presetBtn = ev.target.closest && ev.target.closest("[data-p3-preset]");
    if (presetBtn) {
      p3SaveWeights(presetBtn.getAttribute("data-p3-preset") === "all7" ? p3EqualAll7() : p3EqualCore4());
      document.querySelectorAll("[data-p3-weight]").forEach(function (inp) { if (document.activeElement === inp) inp.blur(); });
      p3RefreshWeightPanels();
      if (curView() === "performance" || curView() === "record") enhancePerformance();
      return;
    }
    var insToggle = ev.target.closest && ev.target.closest("[data-p3-insider-toggle]");
    if (insToggle) {
      p3InsiderOnly = !p3InsiderOnly;
      if (p3InsiderOnly) p3ShowAllRows();
      setTimeout(p3ApplyInsiderFilter, 80);
      p3ApplyInsiderFilter();
      return;
    }
    var taxClear = ev.target.closest && ev.target.closest("[data-p3-tax-clear]");
    if (taxClear) {
      var ct = taxClear.getAttribute("data-p3-tax-clear");
      p3SaveTax(ct, p3TaxDefaults());
      p3TaxOpen = true;
      var sbox = document.getElementById("v3-swap-checker");
      if (sbox) sbox.innerHTML = buildSwapCheckerHtml(ct);
      return;
    }
    var holdToggle = ev.target.closest && ev.target.closest("[data-v3-toggle-holdings]");
    if (holdToggle) {
      perfState.includeHoldings = !perfState.includeHoldings;
      enhancePerformance();
      return;
    }
    var attrBtn = ev.target.closest && ev.target.closest("[data-v3-attr-mode]");
    if (attrBtn) {
      perfState.attrMode = attrBtn.getAttribute("data-v3-attr-mode");
      enhancePerformance();
      return;
    }
    var printStock = ev.target.closest && ev.target.closest("[data-v3-print-stock]");
    if (printStock) {
      ev.preventDefault();
      triggerPrintSheet(buildStockTearSheetHtml(printStock.getAttribute("data-v3-print-stock")));
      return;
    }
    var printPerf = ev.target.closest && ev.target.closest("[data-v3-print-perf]");
    if (printPerf) {
      ev.preventDefault();
      triggerPrintSheet(buildPerfTearSheetHtml());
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
    if (v === "today" || v === "lists" || v === "") p3ApplyInsiderFilter();
  }
  function schedule() {
    clearTimeout(timer);
    timer = setTimeout(runAll, 60);
  }

  document.addEventListener("input", function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    var wt = el.getAttribute("data-p3-weight");
    if (wt && el.value !== "") {
      p3ApplyWeights(wt, el.value);
      var panel = el.closest("[data-p3-weights-panel]");
      if (panel) panel.querySelectorAll('[data-p3-weight="' + wt + '"]').forEach(function (o) { if (o !== el) o.value = el.type === "range" || o.type === "range" ? Math.round(Number(el.value)) : el.value; });
      return;
    }
    var tf = el.getAttribute("data-p3-tax");
    if (tf && el.tagName !== "SELECT") {
      var st = p3LoadTax(p3SwapActive);
      st[tf] = el.value;
      p3SaveTax(p3SwapActive, st);
      var res = document.getElementById("p3-tax-results");
      if (res) res.innerHTML = p3TaxResultsHtml(p3SwapActive);
    }
  });
  document.addEventListener("change", function (ev) {
    var el = ev.target;
    if (!el || !el.getAttribute) return;
    var tf = el.getAttribute("data-p3-tax");
    if (tf && el.tagName === "SELECT") {
      var st = p3LoadTax(p3SwapActive);
      st[tf] = el.value;
      p3SaveTax(p3SwapActive, st);
      var cust = document.querySelector("#p3-tax-panel .p3-tax-custom");
      if (cust) cust.hidden = st.rateSel !== "custom";
      var res = document.getElementById("p3-tax-results");
      if (res) res.innerHTML = p3TaxResultsHtml(p3SwapActive);
    }
    if (el.getAttribute("data-p3-weight") && el.value === "") p3ApplyWeights(el.getAttribute("data-p3-weight"), 0);
  });
  document.addEventListener("toggle", function (ev) {
    if (ev.target && ev.target.id === "p3-tax-panel") p3TaxOpen = !!ev.target.open;
  }, true);

  window.addEventListener("hashchange", function () { closeDrawer(); schedule(); });
  window.addEventListener("load", schedule);
  var appEl = document.getElementById("app");
  if (appEl && window.MutationObserver) {
    new MutationObserver(schedule).observe(appEl, { childList: true, subtree: false });
  }
  schedule();
})();
