/* ADDITION (Dec 15, 2026): Lynch cyclical flag + Act-confirmed tag. Display-only labels from cyclical-tags.js.
   Does not change lists, scores, tiers, packs or gates. No slide-out panel. */
(function () {
  "use strict";
  var T = null, TRIED = false, MODE = "all";
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  var CSS = ".ct-chip{display:inline-block;font-size:.72rem;line-height:1.3;padding:1px 7px;border-radius:999px;margin:2px 4px 2px 0;vertical-align:middle;white-space:nowrap;font-weight:600}" +
    ".ct-cyc{background:rgba(255,149,0,.16);color:#9a5b00;border:1px solid rgba(255,149,0,.45)}" +
    ".ct-conf{background:rgba(52,199,89,.15);color:#1a7f37;border:1px solid rgba(52,199,89,.45)}" +
    "[data-theme=dark] .ct-cyc{color:#ffb340}[data-theme=dark] .ct-conf{color:#5fd97f}" +
    ".ct-bar{margin:8px 0;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:.88rem}" +
    ".ct-bar button{padding:5px 11px;border-radius:999px;border:1px solid var(--line,#d2d2d7);background:transparent;color:inherit;cursor:pointer;font-size:.85rem}" +
    ".ct-bar button.is-on{background:#111;color:#fff}[data-theme=dark] .ct-bar button.is-on{background:#f5f5f7;color:#111}" +
    ".ct-bar details{flex-basis:100%;font-size:.84rem;opacity:.85}.ct-hide{display:none!important}" +
    ".ct-sep{margin:14px 0 6px;font-weight:600;font-size:.92rem;opacity:.85}.ct-sep-row td{font-weight:600;opacity:.85}" +
    ".ct-hold{margin:6px 0 0}";
  function css() { if (!document.getElementById("ct-css")) { var s = document.createElement("style"); s.id = "ct-css"; s.textContent = CSS; document.head.appendChild(s); } }
  function load(cb) {
    if (window.CYCLICAL_TAGS) { T = window.CYCLICAL_TAGS; cb(); return; }
    if (TRIED) return; TRIED = true;
    var el = document.createElement("script"); el.src = "cyclical-tags.js?v=" + Date.now();
    el.onload = function () { T = window.CYCLICAL_TAGS; cb(); }; el.onerror = function () {};
    document.head.appendChild(el);
  }
  function isCyc(t) { return T && (T.cyclical || []).indexOf(t) !== -1; }
  function isConf(t) { return T && (T.actConfirmed || []).indexOf(t) !== -1; }
  function chipsHtml(t) {
    var h = "";
    if (isCyc(t)) h += '<span class="ct-chip ct-cyc" title="Cyclical (Lynch): ' + esc(((T.cyclicalWhy || {})[t] || []).join(", ")) + '">Cyclical (Lynch)</span>';
    if (isConf(t)) h += '<span class="ct-chip ct-conf" title="Top tier, not cyclical, strong on quality, balance-sheet strength and technicals. Tracked, testing since Dec 15.">Act-confirmed · tracked</span>';
    return h;
  }
  function addChips(el, t, where) {
    if (el.querySelector(":scope > .ct-chips") || el.querySelector(".ct-chips")) return;
    var h = chipsHtml(t); if (!h) return;
    var s = document.createElement("span"); s.className = "ct-chips"; s.innerHTML = h;
    where.appendChild(s);
  }
  function items() {
    return Array.prototype.slice.call(document.querySelectorAll("article.board-card[data-ticker], tr.tier-row[data-ticker]"));
  }
  function bar() {
    var anchor = document.querySelector(".board-cards[aria-label]") || document.querySelector("tr.tier-row");
    if (!anchor) return;
    var host = anchor.closest("table") ? anchor.closest("table").parentNode : anchor.parentNode;
    var before = anchor.closest("table") ? anchor.closest("table").parentNode : anchor;
    if (document.getElementById("ct-bar")) return;
    var d = document.createElement("div"); d.id = "ct-bar"; d.className = "ct-bar";
    var nC = items().filter(function (e) { return isCyc(e.getAttribute("data-ticker")); }).length;
    var nA = items().filter(function (e) { return isConf(e.getAttribute("data-ticker")); }).length;
    d.innerHTML = '<span>Labels:</span>' +
      [["all", "All names"], ["group", "Group cyclicals separately"], ["hide", "Hide cyclicals"], ["conf", "Act-confirmed only (" + nA + ")"]].map(function (p) {
        return '<button type="button" data-ct="' + p[0] + '" class="' + (MODE === p[0] ? "is-on" : "") + '">' + p[1] + "</button>";
      }).join("") +
      '<details><summary>Learn more</summary>Cyclical (Lynch): energy, refiners, tankers and shipping, miners and materials, chemicals, rails, airlines, memory chips and similar businesses whose profits swing with the economy or commodity prices. At peak earnings they look cheapest, so a low valuation can be a trap. Act-confirmed (tracked, testing since Dec 15): top tier, not cyclical, and at or above the median on quality, balance-sheet strength and technical score. These are labels only; the Act today list is unchanged. Scores dated ' + esc(T.scoresDate) + ".</details>";
    host.insertBefore(d, before);
    d.addEventListener("click", function (e) {
      var b = e.target.closest("button[data-ct]"); if (!b) return;
      MODE = b.getAttribute("data-ct");
      Array.prototype.forEach.call(d.querySelectorAll("button[data-ct]"), function (x) { x.classList.toggle("is-on", x === b); });
      apply();
    });
  }
  function apply() {
    Array.prototype.forEach.call(document.querySelectorAll(".ct-sep, .ct-sep-row"), function (x) { x.remove(); });
    var list = items();
    list.forEach(function (e) {
      var t = e.getAttribute("data-ticker");
      e.classList.remove("ct-hide");
      if (MODE === "hide" && isCyc(t)) e.classList.add("ct-hide");
      if (MODE === "conf" && !isConf(t)) e.classList.add("ct-hide");
    });
    if (MODE !== "group") return;
    // move cyclicals to the end of their own container, under a heading; original order is restored on re-render
    var groups = {};
    list.forEach(function (e) { var p = e.parentNode; if (!p.__ctid) p.__ctid = Math.random(); (groups[p.__ctid] = groups[p.__ctid] || []).push(e); });
    Object.keys(groups).forEach(function (k) {
      var arr = groups[k], cyc = arr.filter(function (e) { return isCyc(e.getAttribute("data-ticker")); });
      if (!cyc.length) return;
      var first = cyc[0], row = first.tagName === "TR";
      if (row) {
        var sep = document.createElement("tr"); sep.className = "ct-sep-row";
        sep.innerHTML = '<td colspan="20">Cyclicals (Lynch), shown separately · ' + cyc.length + "</td>";
        first.parentNode.appendChild(sep);
      } else {
        var s2 = document.createElement("div"); s2.className = "ct-sep"; s2.textContent = "Cyclicals (Lynch), shown separately · " + cyc.length;
        first.parentNode.appendChild(s2);
      }
      cyc.forEach(function (e) { e.parentNode.appendChild(e); });
    });
  }
  function holdings() {
    Array.prototype.forEach.call(document.querySelectorAll("article.hold-card"), function (c) {
      var a = c.querySelector(".tkr a"); if (!a || c.querySelector(".ct-hold")) return;
      var t = a.textContent.trim(), h = chipsHtml(t);
      var hd = c.querySelector(".hd") || c;
      var p = document.createElement("div"); p.className = "ct-hold";
      p.innerHTML = h || '<span class="ct-chip" style="opacity:.7;border:1px solid var(--line,#d2d2d7)">Not cyclical (Lynch)</span>';
      hd.parentNode.insertBefore(p, hd.nextSibling);
    });
  }
  function stockPage() {
    var m = (location.hash || "").match(/^#\/stock\/([^?]+)/); if (!m) return;
    var t = decodeURIComponent(m[1]).toUpperCase();
    var app = document.getElementById("app"); if (!app || app.querySelector(".ct-stock")) return;
    var h1 = app.querySelector("h1, h2"); if (!h1) return;
    var h = chipsHtml(t); if (!h && !(T.holdings && T.holdings[t])) return;
    var p = document.createElement("div"); p.className = "ct-stock"; p.style.margin = "4px 0 8px";
    p.innerHTML = h || '<span class="ct-chip" style="opacity:.7;border:1px solid var(--line,#d2d2d7)">Not cyclical (Lynch)</span>';
    h1.parentNode.insertBefore(p, h1.nextSibling);
  }
  var busy = false;
  function run() {
    if (!T || busy) return; busy = true;
    try {
      css();
      items().forEach(function (e) {
        var t = e.getAttribute("data-ticker");
        if (e.tagName === "TR") { var c = e.querySelector("td.col-tkr .name-cell") || e.querySelector("td"); if (c) addChips(e, t, c); }
        else { var m = e.querySelector(".board-card-meta") || e; addChips(e, t, m); }
      });
      bar(); apply(); holdings(); stockPage();
    } finally { busy = false; }
  }
  function tick() { load(run); }
  window.addEventListener("hashchange", function () { setTimeout(tick, 350); });
  var app = document.getElementById("app");
  if (app && window.MutationObserver) new MutationObserver(function () { if (!busy) setTimeout(tick, 50); }).observe(app, { childList: true, subtree: true });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", tick); else tick();
})();
