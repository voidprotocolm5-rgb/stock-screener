/* Bearish Bulls Picks: phone layer (MOBILE-OVERHAUL preview, Dec 2 2026).
   Layout only. Every field the desktop shows stays reachable: it moves behind a tap, a collapsible section or a bottom sheet.
   Nothing here fetches new data or computes new numbers. */
(function () {
  "use strict";
  var MQ = window.matchMedia("(max-width: 640px)");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var root = document.documentElement;
  function mob() { return MQ.matches; }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* ---------- theme: dark by default on phones, light on desktop; a tap on the moon/sun switches and is remembered ---------- */
  var TKEY = "bbp-theme";
  function pickTheme() {
    var saved = null; try { saved = localStorage.getItem(TKEY); } catch (e) {}
    var t = mob() ? (saved || "dark") : "light"; // desktop stays light, as today
    root.setAttribute("data-theme", t);
    var m = $('meta[name="theme-color"]'); if (m) m.setAttribute("content", t === "dark" ? "#0b0d10" : "#f4f1ea");
    var b = $("#m-theme"); if (b) { b.textContent = t === "dark" ? "\u2600" : "\u263E"; b.setAttribute("aria-label", t === "dark" ? "Switch to light theme" : "Switch to dark theme"); }
  }
  pickTheme();

  /* ---------- chrome: bottom tab bar, theme button, tappable freshness line ---------- */
  var TABS = [
    ["today", "#/today", "Today", '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>'],
    ["lists", "#/lists", "Lists", '<path d="M4 6h16M4 12h16M4 18h10"/>'],
    ["search", "#search", "Search", '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>'],
    ["market", "#/trends", "Market", '<path d="M3 17l5-6 4 4 8-9"/><path d="M14 6h6v6"/>'],
    ["more", "#/more", "More", '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>']
  ];
  function buildChrome() {
    if (!$("#m-tabbar")) {
      var nav = document.createElement("nav");
      nav.id = "m-tabbar"; nav.className = "m-tabbar"; nav.setAttribute("aria-label", "Primary (phone)");
      nav.innerHTML = TABS.map(function (t) {
        return '<a href="' + t[1] + '" data-mtab="' + t[0] + '"' + (t[0] === "search" ? ' role="button"' : "") + '><svg viewBox="0 0 24 24" aria-hidden="true">' + t[3] + "</svg><span>" + t[2] + "</span></a>";
      }).join("");
      document.body.appendChild(nav);
      nav.addEventListener("click", function (e) {
        var a = e.target.closest("a[data-mtab]"); if (!a) return;
        if (a.getAttribute("data-mtab") === "search") { e.preventDefault(); openSearch(); }
      });
    }
    var inner = $(".site-head-inner");
    if (inner && !$("#m-theme")) {
      var b = document.createElement("button");
      b.id = "m-theme"; b.type = "button"; b.className = "m-theme";
      b.addEventListener("click", function () {
        var t = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
        try { localStorage.setItem(TKEY, t); } catch (e) {}
        pickTheme();
      });
      inner.appendChild(b); pickTheme();
    }
    var fl = $("#fresh-line");
    if (fl && !fl.__m) { fl.__m = 1; fl.addEventListener("click", function () { if (mob()) fl.classList.toggle("is-open"); }); }
    markTab();
  }
  function curView() {
    var h = (location.hash || "#/today").replace(/^#\/?/, "").split("/");
    return h[0] || "today";
  }
  function markTab() {
    var v = curView();
    var key = v === "today" || v === "watchlist" ? "today" : v === "lists" ? "lists" : (v === "trends" || v === "market") ? "market" : v === "stock" ? "" : "more";
    $$("#m-tabbar a[data-mtab]").forEach(function (a) {
      var on = a.getAttribute("data-mtab") === key;
      a.classList.toggle("is-on", on); if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  }

  /* ---------- bottom sheet (replaces hover floats and side panels on phones) ---------- */
  var sheetEl = null, backEl = null, lastFocus = null;
  function openSheet(title, html, opts) {
    opts = opts || {};
    closeSheet(true);
    lastFocus = document.activeElement;
    backEl = document.createElement("div"); backEl.className = "m-sheet-back";
    sheetEl = document.createElement("section"); sheetEl.className = "m-sheet" + (opts.tall ? " tall" : "");
    sheetEl.setAttribute("role", "dialog"); sheetEl.setAttribute("aria-modal", "true"); sheetEl.setAttribute("aria-label", title);
    sheetEl.innerHTML = '<div class="m-grab" aria-hidden="true"></div><div class="m-sheet-hd"><h2>' + esc(title) + '</h2><button type="button" class="m-x" aria-label="Close">\u2715</button></div><div class="m-sheet-bd">' + html + "</div>";
    document.body.appendChild(backEl); document.body.appendChild(sheetEl);
    document.body.classList.add("m-locked");
    requestAnimationFrame(function () { backEl.classList.add("on"); sheetEl.classList.add("on"); });
    backEl.addEventListener("click", function () { closeSheet(); });
    $(".m-x", sheetEl).addEventListener("click", function () { closeSheet(); });
    // drag the grab bar / header down to dismiss
    var hd = $(".m-sheet-hd", sheetEl), grab = $(".m-grab", sheetEl), y0 = null, dy = 0;
    [hd, grab].forEach(function (el) {
      el.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; dy = 0; sheetEl.style.transition = "none"; }, { passive: true });
      el.addEventListener("touchmove", function (e) { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); sheetEl.style.transform = "translateY(" + dy + "px)"; }, { passive: true });
      el.addEventListener("touchend", function () { sheetEl.style.transition = ""; sheetEl.style.transform = ""; if (dy > 90) closeSheet(); y0 = null; });
    });
    if (opts.onOpen) opts.onOpen(sheetEl);
    var f = $("input, button.m-opt, a", $(".m-sheet-bd", sheetEl)); if (f && opts.focus !== false) setTimeout(function () { try { f.focus({ preventScroll: true }); } catch (e) {} }, reduce ? 0 : 200);
    return sheetEl;
  }
  function closeSheet(now) {
    if (!sheetEl) return;
    var s = sheetEl, b = backEl; sheetEl = null; backEl = null;
    document.body.classList.remove("m-locked");
    s.classList.remove("on"); b.classList.remove("on");
    setTimeout(function () { s.remove(); b.remove(); }, now || reduce ? 0 : 220);
    if (lastFocus && lastFocus.focus) try { lastFocus.focus({ preventScroll: true }); } catch (e) {}
  }
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeSheet(); });
  // hover tooltips (chip data-tip) become a tap: the same text opens in a sheet
  document.addEventListener("click", function (e) {
    if (!mob()) return;
    var c = e.target.closest && e.target.closest("#app [data-tip]");
    if (!c || !c.getAttribute("data-tip") || e.target.closest("a[href]")) return;
    e.preventDefault(); e.stopPropagation();
    openSheet((c.textContent || "Details").trim().slice(0, 60), "<p>" + esc(c.getAttribute("data-tip")) + "</p>", { focus: false });
  }, true);
  window.addEventListener("hashchange", function () { closeSheet(true); });

  /* ---------- search sheet: every board row (all tiers, including near misses and hard-gate fails) ---------- */
  function openSearch() {
    var rows = (window.__bbpRows && window.__bbpRows()) || [];
    var TL = { both: "BOTH", pass: "PASS", sourced: "SOURCED", near: "NEAR", hard: "GATE", unscreened: "NO SCREEN" };
    function list(q) {
      q = (q || "").trim().toLowerCase();
      var r = q ? rows.filter(function (x) { return x.t.toLowerCase().indexOf(q) !== -1 || (x.name || "").toLowerCase().indexOf(q) !== -1; }) : rows.filter(function (x) { return x.decide === "act"; });
      r = r.slice().sort(function (a, b) { var as = q ? (a.t.toLowerCase().indexOf(q) === 0 ? 0 : 1) : 0, bs = q ? (b.t.toLowerCase().indexOf(q) === 0 ? 0 : 1) : 0; if (as !== bs) return as - bs; return (b.score == null ? -1 : b.score) - (a.score == null ? -1 : a.score); });
      var head = q ? r.length + " match" + (r.length === 1 ? "" : "es") + " in " + rows.length + " board names" : "Act today (" + r.length + "). Type to search all " + rows.length + " board names.";
      return '<p class="m-hint">' + esc(head) + "</p>" + r.slice(0, 60).map(function (x) {
        var chg = x.price != null && x.changePct != null ? '<span class="chg-pill ' + (x.changePct > 0 ? "up" : x.changePct < 0 ? "down" : "") + '">' + (x.changePct > 0 ? "+" : "") + Number(x.changePct).toFixed(2) + "%</span>" : '<span class="chg-pill">\u2014</span>';
        return '<a class="m-res" href="#/stock/' + encodeURIComponent(x.t) + '"><span class="m-res-id"><b>' + esc(x.t) + "</b><small>" + esc(x.name) + '</small></span><span class="m-res-r"><span class="tier-mini t-' + esc(x.tier) + '">' + esc(TL[x.tier] || x.tier) + '</span><span class="score sc-' + (x.score == null ? "na" : x.score >= 72 ? "hi" : x.score >= 68 ? "mid" : "lo") + '">' + (x.score == null ? "\u2014" : x.score) + "</span>" +
          '<span class="m-res-px">' + (x.price != null ? "$" + Number(x.price).toFixed(2) : "Quote missing") + "</span>" + chg + "</span></a>";
      }).join("") + (r.length > 60 ? '<p class="m-hint">Showing 60 of ' + r.length + ". Keep typing to narrow it.</p>" : "");
    }
    openSheet("Search", '<input class="m-search" type="search" inputmode="search" autocomplete="off" placeholder="Ticker or company name" aria-label="Search ticker or name"><div class="m-res-list">' + list("") + "</div>", {
      tall: true,
      onOpen: function (s) {
        var inp = $(".m-search", s), out = $(".m-res-list", s);
        inp.addEventListener("input", function () { out.innerHTML = list(inp.value); });
      }
    });
  }

  /* ---------- select -> chip + sheet (sort and screen filter keep every option, group labels included) ---------- */
  function selectToChip(sel, label) {
    if (!sel || sel.__m) return; sel.__m = 1;
    var chip = document.createElement("button");
    chip.type = "button"; chip.className = "m-chip-sel";
    var cur = function () { var o = sel.options[sel.selectedIndex]; return o ? o.textContent : ""; };
    chip.innerHTML = '<span class="k">' + esc(label) + '</span> <span class="v">' + esc(cur()) + "</span> \u25be";
    sel.parentNode.insertBefore(chip, sel.nextSibling);
    chip.addEventListener("click", function () {
      var html = "", grp = null;
      Array.prototype.forEach.call(sel.options, function (o) {
        if (o.disabled) { html += '<p class="m-grp">' + esc(o.textContent.replace(/^-+\s*|\s*-+$/g, "")) + "</p>"; return; }
        html += '<button type="button" class="m-opt' + (o.selected ? " is-on" : "") + '" data-v="' + esc(o.value) + '">' + esc(o.textContent) + (o.selected ? ' <span aria-hidden="true">\u2713</span>' : "") + "</button>";
      });
      openSheet(label, html, {
        tall: sel.options.length > 12, focus: false,
        onOpen: function (s) {
          s.addEventListener("click", function (e) {
            var b = e.target.closest("button.m-opt"); if (!b) return;
            sel.value = b.getAttribute("data-v"); closeSheet(true);
            sel.dispatchEvent(new Event("change", { bubbles: true }));
          });
          var on = $(".m-opt.is-on", s); if (on) on.scrollIntoView({ block: "center" });
        }
      });
    });
  }

  /* ---------- collapsible sections: header row stays, body folds; nothing is deleted ---------- */
  function collapsible(el, open, title) {
    if (el.__mc) return; el.__mc = 1;
    var h = el.querySelector(":scope > h2, :scope > .hd > h2, :scope > .card-hd, :scope > h3, :scope > .mr-hd, :scope > .hs-hd");
    var txt = title || (h ? h.textContent.trim() : "");
    if (!txt) return;
    el.classList.add("m-coll"); if (!open) el.classList.add("is-shut");
    var peek = (el.innerText || "").replace(txt, "").replace(/\s+/g, " ").trim().slice(0, 96);
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "m-coll-btn"; btn.setAttribute("aria-expanded", open ? "true" : "false");
    btn.innerHTML = '<span class="t">' + esc(txt) + '</span><span class="p">' + esc(peek) + (peek.length >= 96 ? "\u2026" : "") + '</span><span class="c" aria-hidden="true">\u25be</span>';
    el.insertBefore(btn, el.firstChild);
    if (h && h.parentNode === el) h.classList.add("m-coll-h");
    btn.addEventListener("click", function () {
      var shut = el.classList.toggle("is-shut");
      btn.setAttribute("aria-expanded", shut ? "false" : "true");
    });
  }
  function openColl(el) { if (el && el.classList.contains("is-shut")) { el.classList.remove("is-shut"); var b = el.querySelector(":scope > .m-coll-btn"); if (b) b.setAttribute("aria-expanded", "true"); } }

  /* ---------- views without cards: wrap each h2 and what follows it into a foldable section ---------- */
  function wrapSections(app, sel) {
    var out = [];
    $$(sel, app).forEach(function (h) {
      if (h.parentNode !== app || h.__mw) return; h.__mw = 1;
      var sec = document.createElement("section"); sec.className = "card m-wrap";
      app.insertBefore(sec, h);
      var n = h; while (n) { var nx = n.nextSibling; sec.appendChild(n); n = nx; if (!n || (n.nodeType === 1 && (n.matches(sel) || n.matches(".foot-note, footer")))) break; }
      out.push(sec);
    });
    return out;
  }
  /* ---------- long paragraphs: 2-line clamp with a "More" tap (full text stays in the DOM) ---------- */
  function clampLong(scope) {
    $$("p.lede, p.decide-rule, p.why, .tbl-note, p.m-clamp3", scope).forEach(function (p) {
      if (p.__mcl || (p.textContent || "").length < (p.classList.contains("m-clamp3") ? 120 : 170) || p.closest(".m-sheet, .bc-more, .m-coll.is-shut")) return;
      p.__mcl = 1; p.classList.add("m-clamp");
      var b = document.createElement("button"); b.type = "button"; b.className = "m-more-btn"; b.textContent = "More";
      b.addEventListener("click", function () { var o = p.classList.toggle("is-open"); b.textContent = o ? "Less" : "More"; });
      p.parentNode.insertBefore(b, p.nextSibling);
    });
  }

  /* ---------- tables on phones: stacked cards, each cell labeled with its column header ---------- */
  function stackTables(scope) {
    $$("table", scope).forEach(function (t) {
      if (t.__ms || t.matches("table.board:not(.perf-table)")) return; t.__ms = 1;
      var heads = $$("thead th", t).map(function (th) { return th.textContent.trim(); });
      $$("tbody tr", t).forEach(function (tr) { $$("td", tr).forEach(function (td, i) { if (heads[i]) td.setAttribute("data-label", heads[i]); }); });
      t.classList.add("m-stack");
    });
  }

  /* ---------- swipeable segmented tabs ---------- */
  function swipe(el, onLeft, onRight) {
    if (!el || el.__msw) return; el.__msw = 1;
    var x0 = null, y0 = null, t0 = 0, xl = 0, yl = 0;
    el.addEventListener("touchstart", function (e) { if (e.target.closest(".m-hscroll, .hs-grid, .setup-cards, .tier-pills, .decide-tabs, .chips, .bc-stats")) { x0 = null; return; } x0 = xl = e.touches[0].clientX; y0 = yl = e.touches[0].clientY; t0 = Date.now(); }, { passive: true });
    el.addEventListener("touchmove", function (e) { if (e.touches[0]) { xl = e.touches[0].clientX; yl = e.touches[0].clientY; } }, { passive: true });
    el.addEventListener("touchend", function (e) {
      if (x0 == null) return;
      var ct = e.changedTouches && e.changedTouches[0]; var dx = (ct ? ct.clientX : xl) - x0, dy = (ct ? ct.clientY : yl) - y0;
      x0 = null;
      if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.8 && Date.now() - t0 < 600) { if (dx < 0) onLeft(); else onRight(); }
    }, { passive: true });
  }
  function decideStep(dir) {
    var tabs = $$("#decide-tabs [data-decide]"); if (!tabs.length) return;
    var i = tabs.findIndex(function (b) { return b.classList.contains("is-on"); });
    var n = tabs[Math.min(tabs.length - 1, Math.max(0, i + dir))];
    if (n && n !== tabs[i]) { root.setAttribute("data-swipe", dir > 0 ? "l" : "r"); n.click(); }
  }

  /* ---------- carousel dots for horizontally scrolling card rows ---------- */
  function dots(scroller, cls) {
    if (!scroller || scroller.__md) return; scroller.__md = 1;
    var kids = Array.prototype.slice.call(scroller.children); if (kids.length < 2) return;
    var d = document.createElement("div"); d.className = "m-dots " + (cls || "");
    d.innerHTML = kids.map(function (_, i) { return '<i class="' + (i ? "" : "on") + '"></i>'; }).join("");
    scroller.parentNode.insertBefore(d, scroller.nextSibling);
    scroller.addEventListener("scroll", function () {
      var w = kids[0].getBoundingClientRect().width + 10; var i = Math.round(scroller.scrollLeft / w);
      $$("i", d).forEach(function (x, j) { x.classList.toggle("on", j === i); });
    }, { passive: true });
  }

  /* ---------- per-view enhancement after each render ---------- */
  function enhance() {
    var app = $("#app"); if (!app) return;
    markTab();
    stackTables(app);
    if (!mob()) return;
    var v = curView();
    document.body.setAttribute("data-view", v);
    $$("#event-chips .event").forEach(function (ev) { if (ev.__m) return; ev.__m = 1; ev.addEventListener("click", function (e) { if (e.target.closest("a")) return; ev.classList.toggle("is-open"); }); });
    selectToChip($("#board-sort"), "Sort");
    selectToChip($("#board-pack"), "Screen");
    var leg = $("details.chip-legend");
    if (leg && !leg.__m) {
      leg.__m = 1;
      leg.addEventListener("click", function (e) { if (!e.target.closest("summary")) return; e.preventDefault(); openSheet("What do these mean?", leg.querySelector(".chip-legend-body").innerHTML, { tall: true, focus: false }); });
    }
    var dt = $("#decide-tabs"); if (dt) { var on = $(".is-on", dt); if (on && on.scrollIntoView && !dt.__ms) { dt.__ms = 1; dt.scrollLeft = Math.max(0, on.offsetLeft - 16); } }
    swipe(app, function () { if (curView() === "lists") decideStep(1); }, function () { if (curView() === "lists") decideStep(-1); });
    dots($(".setup-cards", app), "setups");
    dots($(".hs-grid", app), "holds");
    if (v === "stock") enhanceStock(app);
    if (v === "holdings") {
      $$("article.card.hold-card", app).forEach(function (el, i) { collapsible(el, i < 1); });
      $$(".hold-grid .hold > p", app).forEach(function (p) { p.classList.add("m-clamp3"); });
    }
    if (v === "earnings") wrapSections(app, "h2.sec-h").forEach(function (el, i) { collapsible(el, i < 2); });
    if (v === "options") $$("article.card.opt-card, article.card.rule, section.card", app).forEach(function (el, i) { collapsible(el, el.classList.contains("opt-card") && i < 3); });
    if (v === "trends") $$(".mr-cluster", app).forEach(function (el, i) { collapsible(el, i === 0); });
    if (v === "performance" || v === "validation" || v === "exits" || v === "books" || v === "screens" || v === "gate" || v === "market") $$("article.card.panel", app).forEach(function (el, i) { collapsible(el, i < 1); });
    clampLong(app);
    var r = root.getAttribute("data-swipe"); if (r) { app.classList.add("m-slide-" + r); setTimeout(function () { app.classList.remove("m-slide-" + r); root.removeAttribute("data-swipe"); }, 260); }
  }
  function enhanceStock(app) {
    // Kalshi-style jump chips; each opens and scrolls to its section
    var secs = [];
    var add = function (el, label) { if (el) { el.id = el.id || ("m-sec-" + secs.length); secs.push([el, label]); } };
    add($(".px-row", app), "Price");
    add($(".verdict-box", app), "Verdict");
    add($(".screens-detail", app), "Screens");
    var p3 = $$(".cols-3", app);
    if (p3[0]) add(p3[0], "Why · risks");
    add($(".cols-4", app), "Stats");
    add($("#chart-box", app), "Chart");
    add($(".fit-block", app), "Books fit");
    if (p3[1]) add(p3[1], "Industry · options");
    var peers = $$("article.card.panel", app).filter(function (a) { var h = a.querySelector("h2"); return h && /Peers/.test(h.textContent); })[0];
    add(peers, "Peers");
    if (!$(".m-jump", app) && secs.length) {
      var nav = document.createElement("nav"); nav.className = "m-jump m-hscroll"; nav.setAttribute("aria-label", "Jump to section");
      nav.innerHTML = secs.map(function (s) { return '<a href="#' + s[0].id + '" data-jump="' + s[0].id + '">' + esc(s[1]) + "</a>"; }).join("");
      var hd = $(".ticker-hd", app); if (hd) hd.parentNode.insertBefore(nav, $(".px-row", app) ? $(".px-row", app).nextSibling : hd.nextSibling);
      nav.addEventListener("click", function (e) {
        var a = e.target.closest("a[data-jump]"); if (!a) return; e.preventDefault();
        var el = document.getElementById(a.getAttribute("data-jump"));
        $$(".m-coll", el).concat(el.classList.contains("m-coll") ? [el] : []).forEach(openColl);
        var y = el.getBoundingClientRect().top + scrollY - 104; scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" });
      });
    }
    // Why open; everything else folds to a one-line peek
    $$("article.card.panel", app).forEach(function (el) {
      var h = el.querySelector("h2"); var t = h ? h.textContent : "";
      collapsible(el, /^Why$/.test(t.trim()));
    });
    $$(".cols-4 article.card.stat", app).forEach(function (el) { el.classList.add("m-statchip"); });
  }

  /* ---------- skeleton while a view's scripts load, and a short fade on every view change ---------- */
  var skelT = null, lastRender = 0;
  function skeleton(e) {
    var app = $("#app"); if (!app || !mob()) return;
    var t0 = e && e.timeStamp != null ? e.timeStamp : performance.now();
    clearTimeout(skelT);
    skelT = setTimeout(function () {
      if (lastRender >= t0) return; // the view already rendered (the router can finish before this listener runs)
      var s = $("#m-skel") || document.createElement("div");
      s.id = "m-skel"; s.className = "m-skel"; s.setAttribute("aria-hidden", "true");
      s.innerHTML = '<i class="h"></i><i></i><i></i><i class="b"></i><i class="b"></i><i class="b"></i>';
      app.parentNode.insertBefore(s, app); app.classList.add("m-loading");
    }, 90);
  }
  function unskeleton() { clearTimeout(skelT); var s = $("#m-skel"); if (s) s.remove(); var app = $("#app"); if (app) app.classList.remove("m-loading"); }
  window.addEventListener("hashchange", skeleton);

  var mo = new MutationObserver(function (muts) {
    if (!muts.some(function (m) { return m.target.id === "app" && m.type === "childList"; })) return;
    lastRender = performance.now();
    unskeleton();
    var app = $("#app");
    if (!reduce && mob()) { app.classList.remove("m-enter"); void app.offsetWidth; app.classList.add("m-enter"); }
    enhance();
  });
  function start() {
    buildChrome();
    var app = $("#app"); if (app) mo.observe(app, { childList: true });
    enhance();
    MQ.addEventListener && MQ.addEventListener("change", function () { pickTheme(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.addEventListener("hashchange", markTab);
  window.__bbpSheet = { open: openSheet, close: closeSheet, search: openSearch };
})();
