/* Freshness banner + as-of stamps. Reads window.FRESHNESS and baked module dates. Research only. */
(function () {
  "use strict";
  const TZ = "America/Chicago";

  function fmtCT(iso) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso);
    return new Intl.DateTimeFormat("en-US", {
      timeZone: TZ, weekday: "short", month: "short", day: "numeric", year: "numeric",
      hour: "numeric", minute: "2-digit", hour12: true,
    }).format(d) + " CT";
  }

  function todayCT() {
    return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  }

  function datePart(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return String(iso).slice(0, 10);
    return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
  }

  function moduleStamp(obj) {
    if (!obj || typeof obj !== "object") return null;
    return obj.generatedAt || obj.updatedAt || obj.dataAsOfLabel || obj.asOfTime || obj.dataAsOf || null;
  }

  function render() {
    const F = window.FRESHNESS || {};
    const data = window.DATA || {};
    const market = window.MARKET || {};
    const quotesAt = F.quotesAt || data.updatedAt;
    const capturedAt = F.capturedAt || data.capturedAt;
    const marketDate = F.marketContentDate || market.contentDate;
    const today = todayCT();
    const qDay = datePart(quotesAt);
    const coreStale = F.stale === true || (qDay && qDay < today) || (marketDate && marketDate < today) || market.stale === true;
    const mods = F.modules || {};
    const staleMods = Object.keys(mods).filter((k) => mods[k] && mods[k] !== "ok");

    const banner = document.getElementById("freshness-banner");
    if (banner) {
      banner.hidden = false;
      banner.className = "freshness-banner " + (coreStale ? "is-stale" : (staleMods.length ? "is-warn" : "is-ok"));
      const label = F.dataAsOfLabel || (quotesAt ? fmtCT(quotesAt) : "as-of unavailable");
      let msg;
      if (coreStale) {
        msg = "STALE — quotes or market briefing are not from today's session. Showing data as of " + label + ". Do not treat this as a live tape.";
      } else if (staleMods.length) {
        msg = "As of " + label + " (intraday refresh). Some research modules are stale or failed: " + staleMods.join(", ") + ". Those tabs are labeled; figures there are not today's.";
      } else {
        msg = "As of " + label + " · Finviz capture " + (capturedAt ? fmtCT(capturedAt) : "—") + " · Market briefing " + (marketDate || "—") + " · research only, not investment advice.";
      }
      if ((F.missingCaptures || []).length) {
        msg += " Missing pack captures (membership not invented): " + F.missingCaptures.join(", ") + ".";
      }
      banner.textContent = msg;
    }

    const elU = document.getElementById("updated-at");
    const elC = document.getElementById("captured-at");
    if (elU && quotesAt) elU.textContent = fmtCT(quotesAt);
    if (elC && capturedAt) elC.textContent = fmtCT(capturedAt);

    const gateMeta = document.getElementById("gate-card-meta");
    const gate = window.GATE_SUMMARY;
    if (gateMeta && gate && gate.sample) {
      const gDay = datePart(gate.generatedAt || gate.sample.gateRunAt);
      const mech = gate.sample.mechanical ? " · mechanical FCF/PEG; EPS not re-reviewed" : "";
      const staleNote = gDay && gDay < today ? " · STALE sample" : "";
      if (!gateMeta.textContent.includes("As of") && (gate.generatedAt || staleNote || mech)) {
        gateMeta.textContent = (gateMeta.textContent || "") + " · As of " + fmtCT(gate.generatedAt || gate.sample.gateRunAt) + mech + staleNote;
      }
    }

    // Stamp visible research roots that advertise a generatedAt
    document.querySelectorAll("[data-freshness-mod]").forEach((el) => {
      const name = el.getAttribute("data-freshness-mod");
      const obj = window[name];
      const st = moduleStamp(obj);
      const state = (mods[name.toLowerCase()] || (obj && obj.stale ? "stale" : "ok"));
      const tag = document.createElement("p");
      tag.className = "freshness-mod-stamp" + (state !== "ok" || (obj && obj.stale) ? " is-stale" : "");
      tag.textContent = (obj && obj.stale ? "STALE — " : "As of ") + (obj && obj.dataAsOfLabel ? obj.dataAsOfLabel : fmtCT(st)) + (obj && obj.staleReason ? " (" + obj.staleReason + ")" : "");
      if (!el.querySelector(".freshness-mod-stamp")) el.prepend(tag);
    });
  }

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function renderCrdo() {
    const root = document.getElementById("crdo-preprint-root");
    const C = window.CRDO_PREPRINT;
    if (!root) return;
    if (!C) { root.hidden = true; return; }
    const ev = C.event || {};
    const px = C.price || {};
    const im = C.implied_move || C.impliedMove || {};
    const pead = C.pead || {};
    const dil = C.dilution || {};
    const cons = C.consensus || {};
    const q2 = cons.current_quarter_Q2FY27 || {};
    const score = C.score || {};
    const checks = C.thesis_checks || {};
    const last = px.price != null ? Number(px.price).toFixed(2) : (px.last != null ? Number(px.last).toFixed(2) : "insufficient data");
    const closeObj = px.last_complete_close;
    const close = (closeObj && typeof closeObj === "object" && closeObj.close != null)
      ? Number(closeObj.close).toFixed(2)
      : (closeObj != null ? Number(closeObj).toFixed(2) : "—");
    const closeDay = (closeObj && closeObj.date) || px.last_complete_close_date || "2026-11-27";
    const sma50 = px.sma50 != null ? Number(px.sma50).toFixed(2) : "—";
    const sma200 = px.sma200 != null ? Number(px.sma200).toFixed(2) : "—";
    const vs50 = px.pct_vs_sma50 != null ? Number(px.pct_vs_sma50).toFixed(1) + "%" : "—";
    const vs200 = px.pct_vs_sma200 != null ? Number(px.pct_vs_sma200).toFixed(1) + "%" : "—";
    const move = im.implied_move_pct != null ? ("±" + Number(im.implied_move_pct).toFixed(1) + "%") : ((im.status === "insufficient_data") ? "insufficient data" : "insufficient data");
    const range = im.implied_range ? (Array.isArray(im.implied_range) ? im.implied_range.map((x) => "$" + Number(x).toFixed(2)).join("–") : esc(im.implied_range)) : "";
    const eps = q2.eps_avg != null ? Number(q2.eps_avg).toFixed(2) : (q2.eps != null ? q2.eps : q2.non_gaap_eps);
    const revNum = q2.rev_avg != null ? q2.rev_avg : (q2.revenue != null ? q2.revenue : q2.revenue_musd);
    const rev = revNum == null ? null : (revNum >= 1e6 ? "$" + (revNum/1e6).toFixed(1) + "M" : String(revNum));
    const strengthens = (checks.strengthens || []).slice(0, 3).map((x) => "<li>" + esc(typeof x === "string" ? x : (x.text || x.note || JSON.stringify(x))) + "</li>").join("");
    const weakens = (checks.weakens || []).slice(0, 3).map((x) => "<li>" + esc(typeof x === "string" ? x : (x.text || x.note || JSON.stringify(x))) + "</li>").join("");
    const dilText = dil.plain_english || (dil.status ? "Dilution: " + dil.status : "");
    const peadText = pead.how_it_applies_dec1 || pead.rule || "PEAD is scored only after the print, and only on a 15%+ EPS beat.";
    const corr = C.closeCorrections || {};
    root.hidden = false;
    root.innerHTML = '<p class="eyebrow">Holdings · Thesis Scout pre-print card · research only</p>'
      + "<h2>CRDO reports Tuesday, Dec 1, after the close</h2>"
      + '<p class="crdo-meta">Official IR (Nov 11, confirmed ' + esc(ev.checked_at || C.generated) + "): results after the U.S. close, call 2:00 p.m. Pacific (4:00 p.m. CT). "
      + "Price $" + last + " as of " + esc(px.price_stamp || C.generated) + ". Last official close $" + close + " on " + esc(String(closeDay).slice(0, 10)) + ". Not a trade ticket.</p>"
      + "<ul>"
      + "<li>Below the mid-November $128–131 light-starter zone and both moving averages (50-day $" + sma50 + ", " + vs50 + "; 200-day $" + sma200 + ", " + vs200 + "). Above the $111 retest level.</li>"
      + "<li>Options-implied move (Yahoo/Nasdaq 2026-12-04 straddle, delayed): <b>" + esc(move) + (range ? " (" + range + ")" : "") + "</b>. Historical median absolute reaction on the last 8 reports: 14.4%.</li>"
      + (eps || rev ? ("<li>Yahoo consensus (context only, not a target): EPS " + esc(eps) + ", revenue " + esc(rev) + ". Company Q2 guide (Sep 1 8-K): revenue $525–$535M, non-GAAP GM 67–69%.</li>") : "")
      + "<li>Latest combined score still <b>" + esc(score.score) + "</b> from the Nov 25 file (entry 72 / exit 68) — " + esc(score.status || "below the exit line") + ". That file used an intraday $105.31; the official Nov 25 close was $106.79. Score will be rebuilt in this refresh.</li>"
      + (dilText ? ("<li>" + esc(dilText) + "</li>") : "")
      + "<li>" + esc(peadText) + "</li>"
      + "</ul>"
      + (weakens ? ("<p><b>What would weaken the read</b></p><ul>" + weakens + "</ul>") : "")
      + (strengthens ? ("<p><b>What would strengthen the read</b></p><ul>" + strengthens + "</ul>") : "")
      + '<p class="crdo-caveat">Research only. Post-print re-score is <code>research-v3/crdo/crdo_preprint.py --post</code>, to be run Dec 1 evening on request. Wired from Thesis Scout\'s Nov 30 11:30 CT card.</p>';
  }
  function boot() { render(); renderCrdo(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();

