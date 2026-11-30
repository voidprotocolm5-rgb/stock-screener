/* Thesis-card renderer for the #/stock/TICKER page. Research only — not a trade call. */
(function () {
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function root() { return document.getElementById("thesis-card-root"); }
  function pack() { return window.THESIS_CARDS || null; }
  function byTicker(t) {
    const P = pack();
    if (!P || !Array.isArray(P.cards)) return null;
    t = String(t || "").toUpperCase();
    return P.cards.find((c) => (c.ticker || "").toUpperCase() === t) || null;
  }
  function isInsuff(v) {
    if (v == null) return true;
    if (typeof v === "string" && /insufficient data/i.test(v)) return true;
    return false;
  }
  function fmtNum(v, digits) {
    if (v == null || v === "" || (typeof v === "number" && !isFinite(v))) return "insufficient data";
    if (typeof v === "string") return v;
    const n = Number(v);
    if (!isFinite(n)) return "insufficient data";
    return n.toLocaleString("en-US", { maximumFractionDigits: digits == null ? 1 : digits });
  }
  function list(items, mapFn) {
    if (!items || !items.length) return "<p class=\"thesis-dim\">None listed.</p>";
    return "<ul class=\"thesis-list\">" + items.map(mapFn).join("") + "</ul>";
  }
  function sourceLink(src) {
    if (!src) return "";
    if (typeof src === "string") return esc(src);
    const label = src.type || src.name || "source";
    const extra = [src.filed, src.asOf].filter(Boolean).join(", ");
    if (src.url) {
      return "<a href=\"" + esc(src.url) + "\" target=\"_blank\" rel=\"noopener noreferrer\">" + esc(label) + (extra ? " · " + esc(extra) : "") + "</a>";
    }
    return esc(label) + (extra ? " · " + esc(extra) : "");
  }
  function driverItem(g) {
    if (typeof g === "string") return "<li>" + esc(g) + "</li>";
    const q = g.quote || g.text || "";
    const src = sourceLink(g.source);
    return "<li>" + (q ? "“" + esc(q) + "”" : esc(g.note || "")) + (src ? " <span class=\"thesis-dim\">(" + src + ")</span>" : "") + "</li>";
  }
  function riskItem(r) {
    if (typeof r === "string") return "<li>" + esc(r) + "</li>";
    return "<li>" + esc(r.text || r.risk || r.note || JSON.stringify(r)) + "</li>";
  }
  function earnBlock(c) {
    const e = c.nextEarnings || {};
    const date = e.date || "insufficient data";
    const confirmed = e.confirmed === true;
    const timing = e.timing || "";
    const note = e.note || "";
    const src = e.source || e.date_source || "";
    const est = !confirmed;
    return (
      "<p><b>Next earnings:</b> " + esc(date) + (timing ? " · " + esc(timing) : "") +
      (est ? " <span class=\"thesis-flag\">estimate — not confirmed on company IR</span>" : " <span class=\"thesis-ok\">confirmed on company IR</span>") +
      "</p>" +
      (note ? "<p class=\"thesis-dim\">" + esc(note) + (src ? " · " + esc(src) : "") + "</p>" : (src ? "<p class=\"thesis-dim\">" + esc(src) + "</p>" : ""))
    );
  }
  function dcfBlock(c) {
    const dcf = c.dcf || {};
    const gaps = dcf.gaps || [];
    const scenarios = dcf.scenarios;
    const empty =
      !scenarios ||
      (Array.isArray(scenarios) && !scenarios.length) ||
      (typeof scenarios === "object" && !Array.isArray(scenarios) && !Object.keys(scenarios).length);
    const rga = (c.ticker || "").toUpperCase() === "RGA";
    let html = "<h3>DCF scenarios</h3>";
    html += "<p class=\"thesis-flag\">DCF grids are model assumptions, not price targets.</p>";
    if (rga || empty) {
      html += "<p><b>" + (rga ? "RGA FCF/DCF is insufficient data</b> — An insurer’s operating cash flow mixes policyholder flows, so an FCF-based DCF was not computed."
        : "DCF is insufficient data</b> — No DCF scenarios were computed.") + "</p>";
      if (gaps.length) html += list(gaps, function (g) { return "<li>" + esc(g) + "</li>"; });
      return html;
    }
    if (gaps.length) html += list(gaps, function (g) { return "<li>" + esc(g) + "</li>"; });
    const rows = Array.isArray(scenarios)
      ? scenarios
      : ["bull", "base", "bear"].filter(function (k) { return scenarios[k]; }).map(function (k) {
          const s = scenarios[k] || {};
          return Object.assign({ name: k }, s);
        });
    if (!rows.length) {
      html += "<p>insufficient data</p>";
      return html;
    }
    html += "<div class=\"thesis-tbl-wrap\"><table class=\"thesis-tbl\"><thead><tr><th>Scenario</th><th>Value / share</th><th>Named assumptions</th></tr></thead><tbody>";
    rows.forEach(function (s) {
      const name = s.name || s.label || "scenario";
      const vps = s.valuePerShare != null ? "$" + fmtNum(s.valuePerShare, 2) : "insufficient data";
      const ass = s.namedAssumptions || {};
      const assTxt = Object.keys(ass).map(function (k) { return esc(k) + ": " + esc(ass[k]); }).join("; ");
      html += "<tr><td>" + esc(name) + "</td><td class=\"n\">" + esc(vps) + "</td><td class=\"thesis-dim\">" + (assTxt || esc(s.note || "model assumption")) + "</td></tr>";
    });
    html += "</tbody></table></div>";
    html += "<p class=\"thesis-dim\">" + esc(dcf.method || "") + (dcf.units ? " · Units: " + esc(dcf.units) : "") + " Model-implied only; not a price target.</p>";
    return html;
  }
  function knBlock(c) {
    const k = c.keyNumbers || {};
    const rows = [];
    function add(label, val) {
      if (val == null || val === "") return;
      rows.push("<tr><th>" + esc(label) + "</th><td>" + val + "</td></tr>");
    }
    const rg = k.revenueGrowth || {};
    add("Latest-quarter revenue growth", isInsuff(rg.latest_quarter_yoy_pct) ? "insufficient data" : fmtNum(rg.latest_quarter_yoy_pct) + "% YoY" + (rg.latest_quarter_frame ? " (" + esc(rg.latest_quarter_frame) + ")" : ""));
    const fg = k.forwardGrowth || {};
    add("Forward revenue / EPS growth",
      (isInsuff(fg.next_fy_revenue_growth_pct) && isInsuff(fg.next_fy_eps_growth_pct))
        ? "insufficient data"
        : "rev " + (isInsuff(fg.next_fy_revenue_growth_pct) ? "insufficient data" : fmtNum(fg.next_fy_revenue_growth_pct) + "%") +
          " · EPS " + (isInsuff(fg.next_fy_eps_growth_pct) ? "insufficient data" : fmtNum(fg.next_fy_eps_growth_pct) + "%"));
    const fcf = k.fcf || {};
    const fcfVal = fcf.fy_fcf ?? fcf.fcf_ttm ?? fcf.value ?? fcf.note;
    if ((c.ticker || "").toUpperCase() === "RGA") {
      add("FCF", "insufficient data");
    } else if (fcfVal != null) {
      add("FCF", isInsuff(fcfVal) ? "insufficient data" : esc(typeof fcfVal === "number" ? fmtNum(fcfVal) : String(fcfVal)));
    }
    const m = k.margins || {};
    if (m.fcf_margin_ttm_pct != null) add("FCF margin (TTM)", isInsuff(m.fcf_margin_ttm_pct) ? "insufficient data" : fmtNum(m.fcf_margin_ttm_pct) + "%");
    if (k.debtToEquity != null && typeof k.debtToEquity !== "object") add("D/E", isInsuff(k.debtToEquity) ? "insufficient data" : fmtNum(k.debtToEquity, 2));
    else if (k.debtToEquity && k.debtToEquity.value != null) add("D/E", isInsuff(k.debtToEquity.value) ? "insufficient data" : fmtNum(k.debtToEquity.value, 2));
    if (k.fScore != null && typeof k.fScore !== "object") add("F-Score", isInsuff(k.fScore) ? "insufficient data" : String(k.fScore));
    else if (k.fScore && (k.fScore.value != null || k.fScore.score != null)) add("F-Score", String(k.fScore.value ?? k.fScore.score));
    if (k.peg != null && typeof k.peg !== "object") add("PEG", isInsuff(k.peg) ? "insufficient data" : fmtNum(k.peg, 2));
    else if (k.peg && k.peg.value != null) add("PEG", isInsuff(k.peg.value) ? "insufficient data" : fmtNum(k.peg.value, 2));
    if (!rows.length) return "";
    return "<h3>Key numbers</h3><div class=\"thesis-tbl-wrap\"><table class=\"thesis-tbl\">" + rows.join("") + "</table></div>";
  }
  function channelBlock(c, P) {
    const pending = "<p class=\"thesis-flag\">Channel refresh: pending. " + esc(P.channelRefreshNote || "Thesis Scout has not refreshed TTF/TSM/TTG yet.") + "</p>";
    const ch = c.channelAlignment;
    if (!ch) return "<h3>Channel mentions</h3>" + pending;
    if (typeof ch === "string") return "<h3>Channel mentions</h3>" + pending + "<p>" + esc(ch) + "</p>";
    const bits = [];
    Object.keys(ch).forEach(function (k) {
      const v = ch[k];
      if (!v || typeof v !== "object") return;
      bits.push("<li><b>" + esc(k.toUpperCase()) + "</b> (as of " + esc(v.updatedAt || "date insufficient data") + ")" +
        (v.stance ? " — " + esc(v.stance) : "") +
        (v.mentionCount != null ? " · " + esc(v.mentionCount) + " mentions" : "") +
        "</li>");
    });
    return "<h3>Channel mentions</h3>" + pending + (bits.length ? "<ul class=\"thesis-list\">" + bits.join("") + "</ul>" : "<p class=\"thesis-dim\">No stored TTF/TSM/TTG mention in the current files.</p>");
  }
  function caveatsBox(c, P) {
    const items = (P.siteCaveats || []).slice();
    const t = (c.ticker || "").toUpperCase();
    // Keep all five caveats visible on every card so the site states them plainly.
    return (
      "<div class=\"thesis-caveats\" role=\"note\">" +
      "<p class=\"thesis-caveats-title\">Read these first</p>" +
      "<ul>" + items.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></div>"
    );
  }
  function htmlFor(c, P) {
    const t = (c.ticker || "").toUpperCase();
    const role = c.holdingOnly ? "Holding" : "Candidate";
    const lynch = (c.lynchCategory && (c.lynchCategory.category || c.lynchCategory)) || "insufficient data";
    const lynchStr = typeof lynch === "string" ? lynch : String(lynch);
    const comp = c.composite || {};
    const score = comp.score != null ? String(comp.score) : "—";
    const status = comp.status || "";
    const thesis = c.thesis || c.business || "";
    const change = c.whatWouldChangeTheThesis || [];
    let extra = "";
    if (t === "CRDO") {
      extra += "<p class=\"thesis-flag\"><b>CRDO:</b> this card will be rebuilt after the Dec 1 print.</p>";
    }
    if (t === "GCT") {
      extra += "<p class=\"thesis-flag\"><b>GCT:</b> quoted figures come from the company’s Q2 earnings release (8-K EX-99.1 filed Aug 6, 2026).</p>";
    }
    if (t === "RGA") {
      extra += "<p class=\"thesis-flag\"><b>RGA:</b> FCF/DCF is insufficient data.</p>";
    }
    const gaps = c.dataGaps && c.dataGaps !== "none" ? (Array.isArray(c.dataGaps) ? c.dataGaps : [c.dataGaps]) : [];
    const gapTxt = {
      earnings_confirmed: "This earnings date is an estimate, not confirmed on company IR.",
      fy_fcf: "FY free cash flow is insufficient data.",
      dcf: "DCF is insufficient data.",
      books_or_channel: "Books or channel alignment is thin or pending a channel refresh."
    };
    return (
      "<article class=\"thesis-card\">" +
      "<header class=\"thesis-head\"><p class=\"eyebrow\">Research only · not a trade call</p>" +
      "<h2>Thesis card · " + esc(t) + "</h2>" +
      "<p class=\"thesis-meta\">" + esc(role) + " · Lynch: " + esc(lynchStr) +
      " · Combined score " + esc(score) + (status ? " (" + esc(status) + ")" : "") +
      (c.timeHorizon ? " · Horizon " + esc(c.timeHorizon) : "") +
      " · As of " + esc(P.as_of || "") + "</p></header>" +
      caveatsBox(c, P) + extra +
      (gaps.length ? "<p class=\"thesis-dim\"><b>Data gaps on this card:</b> " + gaps.map(function (g) { return esc(gapTxt[g] || g); }).join(" ") + "</p>" : "") +
      (c.business ? "<h3>Business</h3><p>" + esc(c.business) + "</p>" : "") +
      (thesis ? "<h3>Thesis</h3><p>" + esc(thesis) + "</p>" : "") +
      "<h3>Growth drivers</h3>" + list(c.growthDrivers || [], driverItem) +
      "<h3>Catalysts</h3>" + list((c.catalysts || []).map(function (x) { return typeof x === "string" ? x : (x.text || x.note || ""); }).filter(Boolean), function (x) { return "<li>" + esc(x) + "</li>"; }) +
      earnBlock(c) +
      "<h3>Risks</h3>" + list(c.risks || [], riskItem) +
      "<h3>What would change the thesis</h3>" + list(change, function (x) { return "<li>" + esc(x) + "</li>"; }) +
      (c.invalidation ? "<p><b>Invalidation:</b> " + esc(c.invalidation) + "</p>" : "") +
      knBlock(c) +
      dcfBlock(c) +
      channelBlock(c, P) +
      "<p class=\"thesis-dim\">" + esc(c.disclaimer || P.disclaimer || "This is research, not a trade call.") +
      (c.convictionNote ? " " + esc(c.convictionNote) : " Conviction is not scored on these cards — Atlas decides.") +
      "</p></article>"
    );
  }
  function render(ticker) {
    const el = root();
    if (!el) return;
    const P = pack();
    const c = byTicker(ticker);
    if (!P || !c) {
      el.hidden = true;
      el.innerHTML = "";
      return;
    }
    el.hidden = false;
    el.innerHTML = htmlFor(c, P);
  }
  function clear() {
    const el = root();
    if (!el) return;
    el.hidden = true;
    el.innerHTML = "";
  }
  window.THESIS_CARD_UI = { render: render, clear: clear, byTicker: byTicker };
})();
