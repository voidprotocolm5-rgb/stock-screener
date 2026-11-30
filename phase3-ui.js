/* Phase 3 UI: public track record, PIT validation, exit-decay, dilution, Lynch, peers.
   Research only. Does not place trades. Never invents prices or returns. */
(function () {
  "use strict";

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const pct = (n, d) => {
    if (n == null || n === "" || isNaN(Number(n))) return "—";
    const x = Number(n);
    const digits = d != null ? d : 2;
    return (x > 0 ? "+" : "") + x.toFixed(digits) + "%";
  };
  const pct1 = (n) => (n == null || isNaN(Number(n)) ? "—" : (Number(n) > 0 ? "+" : "") + Number(n).toFixed(1) + "%");
  const num = (n, d) => (n == null || isNaN(Number(n)) ? "—" : Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }));
  const cls = (n) => (n == null || isNaN(Number(n)) ? "na" : (n > 0.0000001 ? "up" : n < -0.0000001 ? "down" : "flat"));
  const linkTk = (t) => `<a class="nx-tk" href="#/stock/${encodeURIComponent(t)}">${esc(t)}</a>`;

  const PACK_GROUPS = [
    ["v2.1 packs", ["lynch-fast-grower-garp", "stalwart-quality", "micro-insider-compounders", "mid-momentum-pullback", "cyclical-quality", "hidden-gem-low-institutional"]],
    ["TTF×Books", ["ttf-books-long-compounder", "ttf-books-fcf-compounder"]],
    ["Investor presets", ["inv-lynch-garp", "inv-magic-formula", "inv-canslim-sepa", "inv-ark-disruptive", "inv-quality-compounder", "inv-piotroski-value"]],
    ["Six screens", ["scr-pullback-trend", "scr-rs-leaders", "scr-sector-rotation", "scr-base-breakout", "scr-earnings-momentum", "scr-oversold-quality"]]
  ];

  function packName(id) {
    const P = window.PERFORMANCE;
    if (P && P.packs && P.packs[id] && P.packs[id].name) return P.packs[id].name;
    const data = window.WATCHLIST || {};
    const p = (data.packs || []).find((x) => x.id === id);
    if (p) return p.name || id;
    return id.replace(/-/g, " ");
  }

  /* Recompute a window from non-backfilled, priced rows only. Max drawdown is not recomputed
     (the file's figure is a path statistic we cannot rebuild from horizon returns alone). */
  function publicWindow(win) {
    if (!win) return { status: "insufficient data", reason: "No window in the file." };
    const rows = (win.rows || []).filter((r) => !r.backfilled && r.ret != null && r.spy != null);
    if (!rows.length) {
      return { status: "insufficient data", reason: win.status && win.status !== "ok" ? (win.status) : "No completed, non-backfilled cohorts yet.", tradingDaysRemaining: win.tradingDaysRemaining };
    }
    const avg = (k) => rows.reduce((s, r) => s + Number(r[k]), 0) / rows.length;
    const avgRet = avg("ret"), avgSPY = avg("spy");
    const qRows = rows.filter((r) => r.qqq != null);
    const avgQQQ = qRows.length ? qRows.reduce((s, r) => s + Number(r.qqq), 0) / qRows.length : null;
    const hit = rows.filter((r) => r.ret > r.spy).length / rows.length;
    const worst = Math.min.apply(null, rows.map((r) => r.ret));
    return {
      status: "ok",
      cohorts: rows.length,
      positions: rows.reduce((s, r) => s + (r.positions || 0), 0),
      avgReturn: avgRet,
      avgSPY, avgQQQ,
      excessVsSPY: avgRet - avgSPY,
      excessVsQQQ: avgQQQ == null ? null : avgRet - avgQQQ,
      hitRateVsSPY: hit,
      worstCohortReturn: worst,
      excludedBackfilled: (win.rows || []).filter((r) => r.backfilled && r.ret != null).length
    };
  }

  function renderTrackRecord() {
    const el = document.getElementById("perf-root");
    const P = window.PERFORMANCE;
    if (!el) return;
    if (!P || !P.packs) {
      el.innerHTML = `<p class="p3-note">Track record data is not loaded. No figures are invented to fill the gap.</p>`;
      return;
    }
    const W = [["1w", "1 week (5 trading days)"], ["4w", "4 weeks (20 trading days)"], ["12w", "12 weeks (60 trading days)"]];
    const snaps = P.snapshots || [];
    const forward = snaps.filter((s) => !s.backfilled);
    const reconstructed = snaps.filter((s) => s.backfilled);
    const pending = snaps.filter((s) => /pending/i.test(s.status || ""));
    const missing = P.missingCaptures || [];
    const nov27 = missing.find((m) => m.date === "2026-11-27");

    let tables = "";
    const order = [];
    PACK_GROUPS.forEach(([, ids]) => ids.forEach((id) => { if (P.packs[id]) order.push(id); }));
    Object.keys(P.packs).forEach((id) => { if (!order.includes(id)) order.push(id); });

    tables += `<div class="table-wrap p3-table-wrap"><table class="p3-table perf-table" aria-label="Pack track record versus SPY and QQQ, backfill excluded"><thead><tr><th>Pack</th>${W.map(([, l]) => `<th>${esc(l)}</th>`).join("")}</tr></thead><tbody>`;
    order.forEach((pid) => {
      const r = P.packs[pid];
      tables += `<tr><td class="perf-pack">${esc(r.name || packName(pid))}</td>`;
      W.forEach(([w]) => {
        const x = publicWindow((r.windows || {})[w]);
        if (x.status !== "ok") {
          const why = w === "12w" ? "12 weeks have not elapsed yet, so this column is insufficient data." : (x.reason || "insufficient data");
          tables += `<td class="perf-na"><b>insufficient data</b><small>${esc(why)}</small></td>`;
          return;
        }
        tables += `<td>
          <div class="perf-ret ${cls(x.avgReturn)}">${pct(x.avgReturn * 100)}</div>
          <div class="perf-row"><span>vs SPY</span><b class="${cls(x.excessVsSPY)}">${pct(x.excessVsSPY * 100)}</b></div>
          <div class="perf-row"><span>vs QQQ</span><b class="${cls(x.excessVsQQQ)}">${x.excessVsQQQ == null ? "—" : pct(x.excessVsQQQ * 100)}</b></div>
          <div class="perf-row"><span>Hit rate vs SPY</span><b>${(x.hitRateVsSPY * 100).toFixed(0)}%</b></div>
          <div class="perf-row"><span>Worst cohort</span><b class="${cls(x.worstCohortReturn)}">${pct(x.worstCohortReturn * 100)}</b></div>
          <small>${x.cohorts} completed cohort${x.cohorts === 1 ? "" : "s"} · ${x.positions} positions · backfill excluded</small>
        </td>`;
      });
      tables += `</tr>`;
    });
    tables += `</tbody></table></div>`;

    el.innerHTML = `
      <header class="nx-head"><p class="eyebrow">Research only · not a track record of live trades</p>
        <h2>Public track record versus SPY and QQQ</h2>
        <p class="nx-lead">Each pack is an equal-weight list, entered at that snapshot day’s close and held for 1 week, 4 weeks, or 12 weeks. The figures below use only completed, non-backfilled snapshots. Last complete close used: <b>${esc(P.lastClose)}</b>. Built ${esc(P.generatedAt)} CT.</p>
        <p class="p3-banner">The Thanksgiving Friday half-day backfill (November 27, 2026) is excluded from this history. Membership for that session was not invented.${nov27 && nov27.reason ? " " + esc(nov27.reason) : ""} Early October snapshots that were reconstructed later from saved Finviz captures are also left out of the headline averages; they are listed under Learn more.</p>
      </header>
      <div class="perf-pills">
        <span class="perf-pill is-ok">${forward.length} forward snapshots</span>
        <span class="perf-pill">${pending.length} pending (no close yet)</span>
        <span class="perf-pill">${reconstructed.length} reconstructed Oct snapshots, excluded from the averages</span>
      </div>
      ${tables}
      <details class="p2-more"><summary>Learn more — method, exclusions, and the snapshot log</summary>
        <div class="p3-learn">
          <p>${esc(P.method || "Equal-weight cohort per pack per snapshot date; entry = close on the snapshot date.")}</p>
          <p>Headline averages are the mean of completed cohort returns after dropping any row marked backfilled, and after dropping pending rows with no close. Hit rate is the share of those cohorts that beat SPY over the window. “Worst cohort” is the weakest completed horizon return in that set — it is not a path drawdown. The file also stores a max-drawdown figure that includes reconstructed snapshots; that path statistic is not recomputed here, so it is not shown in the table.</p>
          <p>Cohorts overlap (a name can sit in a pack for many days), so these are not independent samples. The sample is short — first captures in late September 2026 — and spans one market stretch. Treat early numbers as descriptive, not as proof of an edge. See also the Validation tab, which asks the same question with a deflated Sharpe test.</p>
          <p><b>Missing sessions.</b></p>
          <ul>${(missing.map((m) => `<li><b>${esc(m.date)}</b> — ${esc(m.reason)}</li>`).join("")) || "<li>None listed.</li>"}</ul>
          <p><b>Snapshot log.</b></p>
          <ul class="perf-log">${snaps.map((s) => `<li><b>${esc(s.date)}</b> <span class="perf-pill ${s.backfilled ? "is-warn" : "is-ok"}">${s.backfilled ? "reconstructed from a saved capture (excluded from averages)" : (s.status || "forward")}</span>${s.elapsedTradingDays != null ? ` · ${s.elapsedTradingDays} trading days elapsed` : ""}</li>`).join("")}</ul>
        </div>
      </details>
      <p class="nx-foot">Research only. This is not a broker statement and not a promise of future results. <a href="#/validation">Open the point-in-time validation</a>.</p>`;
  }

  function horizonCell(h) {
    if (!h || h === "insufficient data") return `<span class="p3-na">insufficient data</span>`;
    const mean = h.mean_excess_pct;
    const ci = h.ci95_block_bootstrap_pct;
    const w = h.effective_independent_windows;
    const share = h.share_of_bootstrap_means_gt_0;
    const shareTxt = share && share.value != null
      ? `${(share.value * 100).toFixed(0)}% of bootstrap means were above zero (${esc(share.label || "model estimate")})`
      : "";
    const ciTxt = Array.isArray(ci) && ci.length === 2 && ci[0] != null && ci[1] != null
      ? ` [${pct1(ci[0])}, ${pct1(ci[1])}]`
      : " [CI insufficient data]";
    return `<div class="perf-ret ${cls(mean)}">${pct1(mean)}</div><small>w=${w == null ? "—" : w}${ciTxt}${shareTxt ? ` · ${shareTxt}` : ""}</small>`;
  }

  function renderPIT() {
    const el = document.getElementById("pit-root");
    const P = window.PIT_V3;
    if (!el) return;
    if (!P) {
      el.innerHTML = `<p class="p3-note">Point-in-time validation is not loaded. No probabilities are invented.</p>`;
      return;
    }
    const site = P.site || {};
    const cal = P.calibration || {};
    const live = P.live_portfolio_and_deflated_sharpe || {};
    const fwd = P.forward_excess_by_pack || {};

    const packs = [];
    PACK_GROUPS.forEach(([, ids]) => ids.forEach((id) => { if (fwd[id] || live[id]) packs.push(id); }));
    Object.keys(fwd).concat(Object.keys(live)).forEach((id) => { if (!packs.includes(id) && !/^legacy-/.test(id)) packs.push(id); });
    const legacy = Object.keys(live).filter((id) => /^legacy-/.test(id));

    const row = (id) => {
      const f = fwd[id] || {};
      const L = live[id] || {};
      const ds = (L && L.deflated_sharpe) || {};
      const dsr = ds.DSR;
      const dsrS = ds.DSR_strict;
      return `<tr>
        <td class="perf-pack">${esc(packName(id))}</td>
        <td>${horizonCell(f.vs_SPY_1d)}</td>
        <td>${horizonCell(f.vs_SPY_5d)}</td>
        <td>${horizonCell(f.vs_SPY_10d)}</td>
        <td>${horizonCell(f.vs_SPY_20d)}</td>
        <td>${horizonCell(f.vs_SPY_40d)}</td>
        <td class="${cls(L.cum_excess_vs_spy_pct)}">${L.cum_excess_vs_spy_pct == null ? "—" : pct1(L.cum_excess_vs_spy_pct)}</td>
        <td>${L.annualised_info_ratio == null ? "—" : num(L.annualised_info_ratio, 2)}</td>
        <td>${dsr == null ? "—" : num(dsr, 3)} <small>strict ${dsrS == null ? "—" : num(dsrS, 3)} · ${esc(ds.label || "model estimate")}</small></td>
      </tr>`;
    };

    el.innerHTML = `
      <header class="nx-head"><p class="eyebrow">Research only · model estimates, not a calibrated forecast</p>
        <h2>Point-in-time validation</h2>
        <p class="nx-lead">This asks what actually happened after a name appeared in a dated capture — not the pretty backtest curve. As of <b>${esc(P.as_of)}</b>. Prices through <b>${esc(P.prices_through)}</b>. ${(P.captures && P.captures.backfilled_snapshots_excluded != null) ? `${P.captures.backfilled_snapshots_excluded} backfilled snapshots are excluded.` : "Backfilled snapshots are excluded."}</p>
        <div class="p3-banner is-key"><b>${esc(site.headline || "No statistically supported beat yet.")}</b> ${esc(site.why || "Every pack’s deflated Sharpe in this file is under 0.5.")} The highest reading is ${site.highest_dsr == null ? "—" : num(site.highest_dsr, 3)} (${esc(packName(site.highest_dsr_pack || ""))}). All probabilities on this page are <b>model estimates</b> and are not treated as calibrated until about <b>${esc(cal.earliest || site.calibrated_after || "2026-12-23")}</b>.</div>
      </header>
      <div class="table-wrap p3-table-wrap"><table class="p3-table" aria-label="Point-in-time excess versus SPY and deflated Sharpe"><thead>
        <tr><th>Pack</th><th>1 day vs SPY</th><th>5 days vs SPY</th><th>10 days vs SPY</th><th>20 days vs SPY</th><th>40 days vs SPY</th><th>Live excess vs SPY</th><th>Ann. info ratio</th><th>Deflated Sharpe</th></tr>
      </thead><tbody>${packs.map(row).join("")}</tbody></table></div>
      ${legacy.length ? `<details class="p2-more"><summary>Older legacy packs (${legacy.length})</summary><div class="table-wrap p3-table-wrap"><table class="p3-table"><thead><tr><th>Pack</th><th>Live excess vs SPY</th><th>Deflated Sharpe</th></tr></thead><tbody>${legacy.map((id) => {
        const L = live[id] || {}, ds = L.deflated_sharpe || {};
        return `<tr><td>${esc(id)}</td><td class="${cls(L.cum_excess_vs_spy_pct)}">${L.cum_excess_vs_spy_pct == null ? "—" : pct1(L.cum_excess_vs_spy_pct)}</td><td>${ds.DSR == null ? "—" : num(ds.DSR, 3)}</td></tr>`;
      }).join("")}</tbody></table></div></details>` : ""}
      <details class="p2-more"><summary>Learn more — what “deflated Sharpe” and “model estimate” mean</summary>
        <div class="p3-learn">
          <p>${esc((P.variant_count && P.variant_count.note) || "")} Deflated Sharpe (Bailey and López de Prado) adjusts a Sharpe-like ratio for the number of packs tried. In this file, a reading at or above 0.95 is called strong, and a reading under 0.5 is treated as noise. “Strict” uses a larger trial count that also includes the older quant.js variants.</p>
          <p>The percentage of bootstrap means above zero is a <b>model estimate</b>, not a calibrated probability, until about ${esc(cal.earliest || "2026-12-23")} (roughly 12 weeks of history). Confidence intervals are a moving-block bootstrap over cohort dates; they are not computed when there are fewer than two independent windows (w). w is small at the longer horizons.</p>
          <ul>${(P.caveats || []).map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
          <p>${esc(P.track_record_note || "")} ${esc(P.disclaimer || "")}</p>
        </div>
      </details>
      <p class="nx-foot">${esc(P.disclaimer || "This is research, not a trade call.")} <a href="#/performance">Back to the public track record</a> · <a href="#/exits">Exits and edge decay</a>.</p>`;
  }

  function fmtEdge(v) {
    if (v == null || v === "insufficient data") return `<span class="p3-na">insufficient data</span>`;
    if (typeof v === "number") return `<span class="${cls(v)}">${pct1(v)}</span>`;
    return esc(String(v));
  }

  function renderExits() {
    const el = document.getElementById("exits-root");
    const E = window.EXIT_DECAY;
    if (!el) return;
    if (!E) {
      el.innerHTML = `<p class="p3-note">Exit and edge-decay research is not loaded. No figures are invented.</p>`;
      return;
    }
    const T = E.turnover || {};
    const edge = E.edge || {};
    const X = E.score_crossings || {};
    const overall = T.overall || {};
    const latest = X.latest_crossings || [];
    const summary = edge.pack_summary_mean_of_date_means_excess_pct || {};
    const horizons = ["1d", "5d", "10d", "20d", "30d"];

    const packIds = [];
    PACK_GROUPS.forEach(([, ids]) => ids.forEach((id) => { if (summary[id] || (T.by_pack && T.by_pack[id])) packIds.push(id); }));
    Object.keys(summary).forEach((id) => { if (!packIds.includes(id)) packIds.push(id); });

    const ev5 = (overall["5d"] || {});
    const ev20 = (overall["20d"] || {});

    el.innerHTML = `
      <header class="nx-head"><p class="eyebrow">Research only</p>
        <h2>Screen exits and edge decay</h2>
        <p class="nx-lead">What happens after a name leaves a pack, whether a pack’s forward edge fades as the hold gets longer, and which scores just crossed the 72 enter line or the 68 exit line. As of <b>${esc(E.as_of)}</b>. Backfill excluded${E.backfill_dates_excluded && E.backfill_dates_excluded.length ? ": " + esc(E.backfill_dates_excluded.join(", ")) : ""}.</p>
      </header>
      <section class="p3-sec">
        <h3>Latest score crossings</h3>
        ${latest.length ? `<ul class="p3-cross">${latest.map((c) => `<li>${linkTk(c.ticker)}: score ${esc(c.from)} → ${esc(c.to)} — ${esc(c.event)} <span class="nx-dim">(${esc(c.prev_file)} → ${esc(c.date)})</span></li>`).join("")}</ul>` : `<p class="nx-dim">No crossings in the latest scores file.</p>`}
        <p class="nx-dim">${esc(X.note || "")}</p>
      </section>
      <section class="p3-sec">
        <h3>After a name leaves a pack</h3>
        <p>${T.totals ? `${T.totals.pack_pairs} pack-to-pack comparisons, ${T.totals.exit_observations} exits, ${T.totals.stayed_observations} stays.` : ""} After five trading days, names that left returned ${pct1(ev5.exited && ev5.exited.mean_excess_pct)} versus SPY, and names that stayed returned ${pct1(ev5.stayed && ev5.stayed.mean_excess_pct)}. After twenty days, leavers ${pct1(ev20.exited && ev20.exited.mean_excess_pct)} and stayers ${pct1(ev20.stayed && ev20.stayed.mean_excess_pct)}. These are overlapping cohorts, not independent bets.</p>
      </section>
      <section class="p3-sec">
        <h3>Does the forward edge fade?</h3>
        <p>Mean of date-means, excess versus SPY, in percent. “Insufficient data” means that horizon has no observations yet in this file (prices run through late November, so the long buckets are still thin or empty).</p>
        <div class="table-wrap p3-table-wrap"><table class="p3-table"><thead><tr><th>Pack</th>${horizons.map((h) => `<th>${esc(h)}</th>`).join("")}</tr></thead>
        <tbody>${packIds.map((id) => {
          const row = summary[id] || {};
          return `<tr><td class="perf-pack">${esc(packName(id))}</td>${horizons.map((h) => `<td>${fmtEdge(row[h])}</td>`).join("")}</tr>`;
        }).join("")}</tbody></table></div>
        <p>${(function(){ const px = edge.rs_leaders_proxy && edge.rs_leaders_proxy.top_decile_excess_vs_spy; if (!px) return ""; const m = (h) => (px[h] && px[h].mean_of_date_means != null && px[h].mean_of_date_means !== "insufficient data") ? pct1(px[h].mean_of_date_means) : "insufficient data"; return `A simple “relative-strength leaders” proxy (top decile of six-month return) is also in the file: 5-day ${m("5d")}, 10-day ${m("10d")}, 20-day ${m("20d")}, with the same overlap caveat.`; })()}</p>
      </section>
      <details class="p2-more"><summary>Learn more — method and caveats</summary>
        <div class="p3-learn">
          <p>${esc(edge.horizon_availability || "")}</p>
          <ul>${((T.caveats || []).concat(edge.caveats || [])).map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
          <p>Exit reasons are taken only from each pack’s own filters. Rank-truncated packs can show mechanical turnover at the 200-row cap. ${esc(E.disclaimer || "")}</p>
        </div>
      </details>
      <p class="nx-foot">${esc(E.disclaimer || "This is research, not a trade call.")}</p>`;
  }

  /* ---------- Ticker-page chips ---------- */
  function dilutionBlock(t) {
    const D = window.DILUTION_CHIPS;
    if (!D) return "";
    const rec = (D.chips || {})[t];
    const chips = rec && rec.chips ? rec.chips : [];
    const fp = (D.likely_false_positive_atm_mega_caps || []).includes(t);
    const items = chips.map((c) => {
      const suspect = /data suspect/i.test(c.flag || "");
      const atm = /ATM language/i.test(c.flag || "");
      return `<li class="${suspect ? "is-suspect" : ""}"><a href="${esc(c.link || "#")}" target="_blank" rel="noopener noreferrer">${esc(c.flag)}</a>${c.latest_date ? ` <span class="nx-dim">${esc(c.latest_date)}</span>` : ""}${c.form ? ` · ${esc(c.form)}` : ""}${c.count_90d ? ` · ${c.count_90d} in 90 days` : ""}${atm && fp ? ` <span class="p3-flag">likely false positive — open the filing</span>` : ""}${suspect ? ` <span class="p3-flag">data suspect</span>` : ""}</li>`;
    });
    const empty = !chips.length;
    return `<section class="p3-tk-block" aria-label="Financing and dilution chips">
      <h3>Financing and dilution chips</h3>
      ${empty ? `<p>No financing chip in the ${esc(D.window_from || "90-day")} to ${esc(D.window_to || "")} window.</p>` : `<ul class="p3-chips">${items.join("")}</ul>`}
      ${fp ? `<p class="p3-flag-note">${esc(D.likely_false_positive_note)}</p>` : ""}
      ${(D.no_cik || []).includes(t) ? `<p class="nx-dim">No SEC CIK is on file for this ticker, so EDGAR was not checked (insufficient data).</p>` : ""}
      <details class="p2-more"><summary>Learn more</summary>
        <p>As of ${esc(D.as_of)}. ${(D.caveats || []).map(esc).join(" ")} A shelf registration is capacity, not a sale. This is research, not a dilution verdict.</p>
      </details>
    </section>`;
  }

  function lynchBlock(t) {
    const L = window.LYNCH_TAGS;
    if (!L) return "";
    const rec = (L.tickers || {})[t];
    if (!rec) return `<section class="p3-tk-block"><h3>Lynch tag</h3><p>No Lynch tag in the ${esc(L.as_of || "")} board file (insufficient data for this name, or it is not on the scores board).</p></section>`;
    const warn = rec.cyclical_low_peg_warning;
    const flags = rec.flags || [];
    return `<section class="p3-tk-block" aria-label="Lynch category">
      <h3>Lynch tag</h3>
      <p><b>${esc(rec.category || "insufficient data")}</b>${rec.basis ? ` — ${esc(rec.basis)}` : ""}${rec.industry ? ` <span class="nx-dim">(${esc(rec.industry)})</span>` : ""}</p>
      ${warn ? `<p class="p3-flag-note">${esc(warn)}</p>` : ""}
      ${flags.length ? `<ul>${flags.map((f) => `<li>${esc(f)}</li>`).join("")}</ul>` : ""}
      ${rec.peg != null ? `<p class="nx-dim">PEG ${esc(rec.peg)}${rec.growth_rate_used_pct != null ? ` · growth used ${esc(rec.growth_rate_used_pct)}% (${esc(rec.growth_rate_source || "")})` : ""}</p>` : (rec.inputs_status ? `<p class="nx-dim">${esc(rec.inputs_status)}</p>` : "")}
      <details class="p2-more"><summary>Learn more</summary>
        <p>As of ${esc(L.as_of)}. Categories are a mechanical first pass, not a reading of the business. ${(L.caveats || []).map(esc).join(" ")} The cyclical low-PEG warning fires when a cyclical has a PEG between 0 and 0.5 (or PEG at or below 0): a very low PEG can reflect peak-cycle earnings. ${esc(L.disclaimer || "")}</p>
      </details>
    </section>`;
  }

  function valLine(label, v) {
    if (!v || (v.value == null && v.peer_median == null)) return `<div><dt>${esc(label)}</dt><dd>insufficient data</dd></div>`;
    const prem = v.premium_vs_median_pct;
    const side = prem == null ? "" : (prem > 0 ? `${pct1(prem)} above the board median` : `${pct1(Math.abs(prem))} below the board median`);
    return `<div><dt>${esc(label)}</dt><dd>${v.value == null ? "n/m" : num(v.value, 3)} vs median ${v.peer_median == null ? "—" : num(v.peer_median, 3)} (n=${v.peer_n == null ? "—" : v.peer_n}${v.peer_basis ? ", " + esc(v.peer_basis) : ""})${side ? " · " + side : ""}</dd></div>`;
  }

  function revLine(r) {
    if (!r || r.status === "insufficient data") return `<p>EPS revisions: insufficient data${r && r.detail ? " — " + esc(r.detail) : ""}.</p>`;
    const bit = (h, name) => {
      const x = r[h];
      if (!x) return `${name}: insufficient data`;
      const parts = ["7d", "30d", "90d"].map((w) => {
        const ww = x[w];
        if (!ww || ww === "insufficient data") return `${w} insufficient data`;
        return `${w} ${esc(ww.direction || "—")}${ww.change_pct != null ? " (" + pct1(ww.change_pct) + ")" : ""}`;
      });
      return `${name}: ${parts.join(" · ")}`;
    };
    return `<p>${bit("0y", "This fiscal year")}</p><p>${bit("+1y", "Next fiscal year")}</p>`;
  }

  function peersBlock(t) {
    const P = window.PEERS_DATA;
    if (!P) return "";
    const rec = (P.tickers || {})[t];
    if (!rec) return `<section class="p3-tk-block"><h3>Peers and EPS revisions</h3><p>No peer row in the ${esc(P.as_of || "")} board file (insufficient data for this name, or it is not on the scores board).</p></section>`;
    return `<section class="p3-tk-block" aria-label="Peer valuation and EPS revisions">
      <h3>Peers and EPS revisions</h3>
      <p>${esc(rec.industry || "Industry not given")}${rec.sector ? ` · ${esc(rec.sector)}` : ""}. Peers are other board names in the same TradingView industry, not the whole industry. Street price targets are not used.</p>
      <dl class="hc-dl">
        ${valLine("EV / sales", rec.ev_sales)}
        ${valLine("P / E", rec.pe)}
        ${valLine("PEG", rec.peg)}
      </dl>
      ${revLine(rec.eps_revisions)}
      <details class="p2-more"><summary>Learn more</summary>
        <p>As of ${esc(P.as_of)}. ${esc((P.method || "").split("\n")[0] || "")} Revision direction compares the consensus EPS level now with 7, 30 and 90 days ago (±0.25% is called flat). It is not a count of individual analyst changes. ${(P.caveats || []).map(esc).join(" ")} ${esc(P.disclaimer || "")}</p>
      </details>
    </section>`;
  }

  function renderTicker(t) {
    const root = document.getElementById("phase3-ticker-root");
    if (!root) return;
    if (!t) { root.innerHTML = ""; root.hidden = true; return; }
    root.hidden = false;
    root.innerHTML = dilutionBlock(t) + lynchBlock(t) + peersBlock(t);
  }

  function enhanceHoldings() {
    const root = document.getElementById("hold-root");
    if (!root || root.querySelector(".p3-hold-extra")) return;
    const names = ["SEZL", "MU", "CRDO", "PLTR"];
    const L = window.LYNCH_TAGS || {};
    const D = window.DILUTION_CHIPS || {};
    const P = window.PEERS_DATA || {};
    const box = document.createElement("section");
    box.className = "p3-hold-extra";
    box.innerHTML = `<h3>Board research on the four names</h3>
      <div class="hc-grid">${names.map((t) => {
        const ly = (L.tickers || {})[t] || {};
        const pe = (P.tickers || {})[t] || {};
        const dil = (D.chips || {})[t];
        const chips = (dil && dil.chips) || [];
        return `<article class="hc-card"><header class="hc-head">${linkTk(t)}</header>
          <p><b>Lynch:</b> ${esc(ly.category || "insufficient data")}${ly.cyclical_low_peg_warning ? ` — ${esc(ly.cyclical_low_peg_warning)}` : ""}</p>
          <p><b>Financing:</b> ${chips.length ? chips.map((c) => esc(c.flag) + (c.latest_date ? " (" + c.latest_date + ")" : "")).join("; ") : "No financing chip in the 90-day window."}</p>
          <p><b>Peers:</b> ${pe.industry ? esc(pe.industry) + "." : ""} EV/sales ${pe.ev_sales && pe.ev_sales.premium_vs_median_pct != null ? pct1(pe.ev_sales.premium_vs_median_pct) + " vs the board industry median" : "insufficient data"}.</p>
          <p><a href="#/stock/${encodeURIComponent(t)}">Open the full ticker page</a></p>
        </article>`;
      }).join("")}</div>
      <p class="nx-dim">Lynch tags as of ${esc(L.as_of || "—")}. Dilution chips as of ${esc(D.as_of || "—")}. Peers as of ${esc(P.as_of || "—")}. Research only.</p>`;
    root.appendChild(box);
  }

  function renderLynchBoard() {
    /* optional compact list used on the validation page? skip — ticker + holdings is enough */
  }

  function onView(view) {
    if (view === "performance") renderTrackRecord();
    if (view === "validation") renderPIT();
    if (view === "exits") renderExits();
    if (view === "holdings") enhanceHoldings();
  }

  window.PHASE3 = { onView, renderTrackRecord, renderPIT, renderExits, renderTicker, enhanceHoldings };
})();
