/* ADDITION (Dec 15, 2026): list track record + lean-refresh labels. Additive only; reads list-track-record.json and lean-status.js. */
(function () {
  "use strict";
  var DATA = null, LOADING = null;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function pct(v) { return v == null ? "n/a" : (v > 0 ? "+" : "") + Number(v).toFixed(1) + "%"; }
  function cls(v) { return v == null ? "" : v > 0 ? "ltr-pos" : v < 0 ? "ltr-neg" : ""; }
  function load() {
    if (DATA) return Promise.resolve(DATA);
    if (!LOADING) LOADING = fetch("list-track-record.json?v=" + Date.now()).then(function (r) { return r.json(); }).then(function (d) { DATA = d; return d; }).catch(function () { return null; });
    return LOADING;
  }
  var CSS = "#list-track-record{margin-top:22px}#list-track-record .ltr-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0}" +
    "#list-track-record .ltr-kpi{border:1px solid var(--line,#e5e5ea);border-radius:12px;padding:10px 12px}#list-track-record .ltr-kpi b{display:block;font-size:1.35rem}" +
    "#list-track-record .ltr-pos{color:#1a7f37}#list-track-record .ltr-neg{color:#c0392b}#list-track-record .tbl-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch}" +
    "#list-track-record table{width:100%;border-collapse:collapse;font-size:.92rem}#list-track-record th,#list-track-record td{padding:6px 8px;text-align:right;border-bottom:1px solid var(--line,#e5e5ea);white-space:nowrap}" +
    "#list-track-record th:first-child,#list-track-record td:first-child{text-align:left}#list-track-record details{margin-top:10px}#list-track-record .ltr-tabs button{margin-right:6px;padding:6px 12px;border-radius:999px;border:1px solid var(--line,#d2d2d7);background:transparent;cursor:pointer}" +
    "#list-track-record .ltr-tabs button.is-on{background:#111;color:#fff}.lean-kept-note{margin:8px 0;padding:8px 12px;border-radius:10px;background:rgba(255,179,0,.14);font-size:.9rem}";

  function table(D, grp) {
    var S = D.summary[grp];
    var h = '<div class="tbl-wrap"><table aria-label="Results by holding period"><thead><tr><th>Holding period</th><th>Beat SPY</th><th>Avg vs SPY</th><th>Median vs SPY</th><th>Avg return</th><th>SPY same days</th><th>Sample</th><th>Best</th><th>Worst</th></tr></thead><tbody>';
    D.horizons.forEach(function (n) {
      var s = S[String(n)];
      if (!s || s.status !== "complete") { h += "<tr><td>" + n + " trading days</td><td colspan=\"8\" style=\"text-align:left\">Not enough history yet</td></tr>"; return; }
      h += "<tr><td>" + n + " trading days</td><td>" + s.hitRate.toFixed(0) + "%</td><td class=\"" + cls(s.avgExcess) + "\">" + pct(s.avgExcess) + "</td><td class=\"" + cls(s.medianExcess) + "\">" + pct(s.medianExcess) +
        "</td><td class=\"" + cls(s.avgRet) + "\">" + pct(s.avgRet) + "</td><td>" + pct(s.avgSpy) + "</td><td>" + s.n + " picks · " + s.lists + " lists</td><td>" + esc(s.best.t) + " " + pct(s.best.excess) + "</td><td>" + esc(s.worst.t) + " " + pct(s.worst.excess) + "</td></tr>";
    });
    return h + "</tbody></table></div>";
  }
  function byDate(D, grp) {
    var h = '<div class="tbl-wrap"><table aria-label="Each list by date"><thead><tr><th>List date</th><th>Names</th>';
    D.horizons.forEach(function (n) { h += "<th>" + n + "d avg vs SPY</th>"; });
    h += "</tr></thead><tbody>";
    D.lists.forEach(function (L) {
      var names = L[grp] || [];
      h += "<tr><td>" + esc(L.date) + "</td><td style=\"text-align:left;white-space:normal\">" + (names.length ? esc(names.join(", ")) : "none") + "</td>";
      D.horizons.forEach(function (n) {
        var w = ((L.windows || {})[grp] || {})[String(n)] || {};
        h += "<td class=\"" + cls(w.avgExcess) + "\">" + (w.status === "complete" && w.avgExcess != null ? pct(w.avgExcess) : "not yet") + "</td>";
      });
      h += "</tr>";
    });
    return h + "</tbody></table></div>";
  }

  /* ADDITION (Dec 15, 2026): fairer scoreboard views + tracked rows (reads D.fair). */
  var VIEW = "spy", FGRP = null;
  var VIEWS = [["spy", "vs SPY"], ["rsp", "vs equal-weight S&P (RSP)"], ["sectorNeutral", "Sector-neutral"], ["once", "Each name once"]];
  var GLABEL = { topTier: "Top tier", act: "Act today", topExCyc: "Top tier without cyclicals (tracked)", actConfirmed: "Act-confirmed (tracked, testing since Dec 15)" };
  var VSHORT = { spy: "SPY", rsp: "RSP", sectorNeutral: "its sector", once: "SPY" };
  function fairTable(D, g, v) {
    var S = D.fair.summary[g] || {};
    var h = '<div class="tbl-wrap"><table aria-label="Fairer scoreboard"><thead><tr><th>Holding period</th><th>Beat ' + VSHORT[v] + '</th><th>Avg vs ' + VSHORT[v] + '</th><th>Median vs ' + VSHORT[v] + '</th><th>Avg return</th><th>' + VSHORT[v] + ' same days</th><th>Sample</th></tr></thead><tbody>';
    D.horizons.forEach(function (n) {
      var s = ((S[String(n)] || {})[v]) || {};
      if (s.status !== "complete") { h += "<tr><td>" + n + " trading days</td><td colspan=\"6\" style=\"text-align:left\">Not enough history yet</td></tr>"; return; }
      h += "<tr><td>" + n + " trading days</td><td>" + s.hitRate.toFixed(0) + "%</td><td class=\"" + cls(s.avgExcess) + "\">" + pct(s.avgExcess) + "</td><td class=\"" + cls(s.medianExcess) + "\">" + pct(s.medianExcess) +
        "</td><td class=\"" + cls(s.avgRet) + "\">" + pct(s.avgRet) + "</td><td>" + pct(s.avgBench) + "</td><td>" + s.n + (v === "once" ? " names" : " picks") + " · " + s.lists + " lists</td></tr>";
    });
    return h + "</tbody></table></div>";
  }
  function fairCompare(D, v) {
    var h = '<div class="tbl-wrap"><table aria-label="20-day comparison"><thead><tr><th>List (20 trading days)</th><th>Beat ' + VSHORT[v] + '</th><th>Avg vs ' + VSHORT[v] + '</th><th>Sample</th></tr></thead><tbody>';
    ["topTier", "act", "topExCyc", "actConfirmed"].forEach(function (g) {
      var s = (((D.fair.summary[g] || {})["20"] || {})[v]) || {};
      h += "<tr><td>" + GLABEL[g] + "</td>" + (s.status === "complete" ? "<td>" + s.hitRate.toFixed(0) + "%</td><td class=\"" + cls(s.avgExcess) + "\">" + pct(s.avgExcess) + "</td><td>" + s.n + (v === "once" ? " names" : " picks") + "</td>" : '<td colspan="3" style="text-align:left">Not enough history yet</td>') + "</tr>";
    });
    return h + "</tbody></table></div>";
  }
  function fairHtml(D, g) {
    if (!D.fair) return "";
    var fg = FGRP || g, v = VIEW;
    var s20 = (((D.fair.summary[fg] || {})["20"] || {})[v]) || {};
    var take = s20.status === "complete" ? GLABEL[fg] + ": beat " + (v === "sectorNeutral" ? "the average stock in its sector" : v === "rsp" ? "the equal-weight S&P 500 (RSP)" : "SPY") + " " + s20.hitRate.toFixed(0) + "% of the time over 20 trading days, averaging " + pct(s20.avgExcess) + " (" + s20.n + (v === "once" ? " names, each counted once" : " picks from " + s20.lists + " lists") + ")." : "";
    var btn = function (attr, val, label, on) { return '<button type="button" ' + attr + '="' + val + '" class="' + (on ? "is-on" : "") + '">' + label + "</button>"; };
    return '<div id="ltr-fair" style="margin-top:18px"><h3 style="margin:0 0 6px">Fairer scoreboard</h3>' +
      '<p class="why">Same lists and real closing prices, measured four ways, plus two tracked labels that do not change the Act list.</p>' +
      '<div class="ltr-tabs ltr-views" role="tablist" style="margin-bottom:6px">' + VIEWS.map(function (p) { return btn("data-view", p[0], p[1], v === p[0]); }).join("") + "</div>" +
      '<div class="ltr-tabs ltr-fgrp" role="tablist" style="margin-bottom:6px">' + ["topTier", "act", "topExCyc", "actConfirmed"].map(function (k) { return btn("data-fgrp", k, GLABEL[k], fg === k); }).join("") + "</div>" +
      (take ? "<p><b>" + esc(take) + "</b></p>" : "") +
      fairTable(D, fg, v) +
      '<details open><summary>Side by side at 20 trading days</summary>' + fairCompare(D, v) + "</details>" +
      '<details><summary>Learn more: what these views mean</summary><ul>' + VIEWS.map(function (p) { return "<li><b>" + p[1] + ":</b> " + esc(D.fair.views[p[0]]) + "</li>"; }).join("") +
      "<li>" + esc(D.fair.rows.topExCyc) + "</li><li>" + esc(D.fair.rows.actConfirmed) + "</li><li>" + esc(D.fair.rows.early) + "</li></ul></details></div>";
  }
  function render(D, grp) {
    grp = grp || "topTier";
    var S20 = D.summary[grp]["20"], S5 = D.summary[grp]["5"];
    var label = grp === "act" ? "Act today" : "Top tier";
    var take = "";
    if (S20 && S20.status === "complete") {
      take = label + " names beat SPY " + S20.hitRate.toFixed(0) + "% of the time over 20 trading days, and on average finished " + pct(S20.avgExcess) + " versus SPY (" + S20.n + " picks from " + S20.lists + " lists).";
    } else if (S5 && S5.status === "complete") {
      take = label + " names beat SPY " + S5.hitRate.toFixed(0) + "% of the time over 5 trading days (" + S5.n + " picks).";
    }
    return '<section class="card" id="list-track-record" aria-label="List track record"><style>' + CSS + "</style>" +
      '<h2 class="sec-h">Did our lists beat the market?</h2>' +
      '<p class="lede">How the Top tier and Act today lists did after they were published, compared with the S&amp;P 500 fund (SPY) over the same days. Prices through the ' + esc(D.pricesThrough) + ' close.</p>' +
      '<div class="ltr-tabs" role="tablist"><button type="button" data-grp="topTier" class="' + (grp === "topTier" ? "is-on" : "") + '">Top tier</button><button type="button" data-grp="act" class="' + (grp === "act" ? "is-on" : "") + '">Act today</button></div>' +
      (take ? '<p><b>' + esc(take) + "</b></p>" : "") +
      table(D, grp) +
      '<p class="why">Beat SPY = share of picks that did better than SPY. Avg vs SPY = average pick return minus SPY over the same days. Best and Worst are vs SPY. Sample = picks counted; a name on the list several days counts each day.</p>' +
      '<details><summary>Each list by date</summary>' + byDate(D, grp) + "</details>" +
      fairHtml(D, grp) +
      '<details><summary>Learn more: how this is measured</summary><ul>' + D.method.map(function (m) { return "<li>" + esc(m) + "</li>"; }).join("") + "</ul><p class=\"why\">" + esc(D.priceSource) + "</p></details>" +
      "</section>";
  }
  function mount() {
    if ((location.hash || "").indexOf("#/performance") !== 0) return;
    var app = document.getElementById("app");
    if (!app || document.getElementById("list-track-record")) return;
    load().then(function (D) {
      if (!D || (location.hash || "").indexOf("#/performance") !== 0 || document.getElementById("list-track-record")) return;
      var holder = document.createElement("div");
      holder.innerHTML = render(D, "topTier");
      app.appendChild(holder.firstChild);
      var sec = document.getElementById("list-track-record");
      sec.addEventListener("click", function (e) {
        var fb = e.target.closest("button[data-view], button[data-fgrp]");
        if (fb) {
          if (fb.hasAttribute("data-view")) VIEW = fb.getAttribute("data-view"); else FGRP = fb.getAttribute("data-fgrp");
          var on = sec.querySelector("button[data-grp].is-on");
          var t2 = document.createElement("div");
          t2.innerHTML = render(D, on ? on.getAttribute("data-grp") : "topTier");
          sec.replaceWith(t2.firstChild);
          return;
        }
        var b = e.target.closest("button[data-grp]");
        if (!b) return;
        FGRP = null;
        var tmp = document.createElement("div");
        tmp.innerHTML = render(D, b.getAttribute("data-grp"));
        sec.replaceWith(tmp.firstChild);
      });
    });
  }
  var LEAN_TRIED = false;
  function leanNote() {
    if (!window.LEAN_STATUS && !LEAN_TRIED) {
      LEAN_TRIED = true;
      var el = document.createElement("script");
      el.src = "lean-status.js?v=" + Date.now();
      el.onload = function () { leanNote(); };
      el.onerror = function () {};
      document.head.appendChild(el);
      return;
    }
    var L = window.LEAN_STATUS;
    if (!L || !L.kept) return;
    var app = document.getElementById("app");
    if (!app || document.getElementById("lean-kept-note")) return;
    var d = document.createElement("details");
    d.id = "lean-kept-note"; d.className = "lean-kept-note";
    d.innerHTML = "<summary>Lean refresh " + esc(L.leanRunLabel) + ": some sections were not rebuilt and show their last full-refresh data</summary><ul>" +
      L.kept.map(function (k) { return "<li>" + esc(k.label) + ": last updated " + esc(k.lastUpdatedLabel) + (k.wasStale ? " (was marked stale)" : "") + "</li>"; }).join("") + "</ul>";
    app.parentNode.insertBefore(d, app);
  }
  function tick() { mount(); leanNote(); }
  window.addEventListener("hashchange", function () { setTimeout(tick, 300); });
  var app = document.getElementById("app");
  if (app && window.MutationObserver) new MutationObserver(function () { tick(); }).observe(app, { childList: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tick); else tick();
})();
