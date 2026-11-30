/* Phase 2 UI: Today page, holdings cockpit, gated options, research lab, feedback.
   Research only. Does not place trades. Never invents prices or contracts. */
(function () {
  "use strict";

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const money = (n, d) => {
    if (n == null || n === "" || isNaN(Number(n))) return "—";
    const x = Number(n);
    const digits = d != null ? d : (Math.abs(x) >= 100 ? 2 : 2);
    return "$" + x.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  };
  const num = (n, d) => (n == null || isNaN(Number(n)) ? "—" : Number(n).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d }));
  const pct = (n, d) => (n == null || isNaN(Number(n)) ? "—" : (n > 0 ? "+" : "") + Number(n).toFixed(d != null ? d : 1) + "%");
  const chgCls = (n) => (n == null || isNaN(Number(n)) ? "na" : (n > 0.0005 ? "up" : n < -0.0005 ? "down" : "flat"));

  function fmtCT(iso, opts) {
    if (!iso) return "—";
    const d = new Date(iso);
    if (isNaN(d)) return String(iso);
    return d.toLocaleString("en-US", Object.assign({ timeZone: "America/Chicago", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }, opts || {}));
  }
  function daysUntil(dateStr) {
    if (!dateStr) return null;
    const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return null;
    const tgt = Date.UTC(+m[1], +m[2] - 1, +m[3]);
    const now = new Date();
    const parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/Chicago", year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
    const g = Object.fromEntries(parts.map((p) => [p.type, p.value]));
    const today = Date.UTC(+g.year, +g.month - 1, +g.day);
    return Math.round((tgt - today) / 86400000);
  }
  function tickerLink(t, inner) {
    return `<a class="nx-tk" href="#/stock/${encodeURIComponent(t)}">${inner || esc(t)}</a>`;
  }
  function scoresOf(t) {
    const S = window.SCORES || {};
    const maps = [S.scores, S.combined && S.combined.scores, window.COMBINED && window.COMBINED.scores];
    for (const m of maps) if (m && m[t] && typeof m[t] === "object") return m[t];
    return null;
  }

  /* ---------- Gated options (3–5 names, 45–90 DTE swing call) ---------- */
  function gateOptions(raw) {
    if (!raw) return raw;
    const d = Object.assign({}, raw);
    const kept = [];
    const rejected = [];
    (raw.calls || []).forEach((c) => {
      const leg = (c.legs && c.legs[0]) || {};
      const plan = c.plan || {};
      const why = [];
      if (leg.dte == null) why.push("Days to expiry is missing");
      else if (leg.dte < 45 || leg.dte > 90) why.push("Expiry is not in the 45–90 day swing window (this list is not the short-dated SPY playbook)");
      if (plan.rr != null && plan.rr < 2) why.push("Reward-to-risk to the first stock target is under 2:1 (books want at least 2:1)");
      if (c.cost != null && c.cost > 400) why.push("Premium is over the $400 cap");
      if (leg.delta != null && (leg.delta < 0.5 || leg.delta > 0.7)) why.push("Delta is outside 0.50–0.70");
      if (c.structure === "outright" && c.iv && c.iv.label === "rich") why.push("Implied volatility looks rich, so the books say do not buy naked premium");
      if (why.length) rejected.push({ t: c.t, name: c.name, why: why.join("; "), pick: c });
      else {
        if (c.cost != null && c.cost < 250) {
          c = Object.assign({}, c, { flags: (c.flags || []).concat(["Premium is under the $250 floor. One contract is shown as-is; this is a reminder, not a resized ticket."]) });
        }
        kept.push(c);
      }
    });
    kept.sort((a, b) => {
      const ds = (b.score || 0) - (a.score || 0);
      if (ds) return ds;
      const fa = (a.flags || []).length, fb = (b.flags || []).length;
      if (fa !== fb) return fa - fb;
      const da = (a.legs && a.legs[0] && a.legs[0].dte) || 0;
      const db = (b.legs && b.legs[0] && b.legs[0].dte) || 0;
      return db - da;
    });
    const gated = kept.slice(0, 5);
    const overflow = kept.slice(5);
    d.calls = gated;
    d.puts = []; // short list is calls only; puts stay in the source file, not on the main cards
    d.gated = {
      count: gated.length,
      rejected,
      overflow,
      hiddenPuts: (raw.puts || []).length,
      rules: "45–90 days to expiry, delta 0.50–0.70, reward-to-risk at least 2:1, premium at most $400, and no naked long premium when implied volatility is rich. Under the $250 floor is allowed with a note. If fewer than 3 names clear, the short list is shown as-is — names are not padded."
    };
    return d;
  }

  function enhanceOptionsRoot(root, d) {
    if (!root || !d || !d.gated) return;
    const g = d.gated;
    const lead = root.querySelector(".nx-lead");
    if (lead) {
      lead.innerHTML = `A short, gated list: <b>${g.count} name${g.count === 1 ? "" : "s"}</b> that clear the swing-call filters, each with one 45–90 day call, an entry, a stop, and take-profit targets. Budget reminder: $250–400 of premium per idea, limit orders at the mid — never a market order. This is research, not a trade instruction. Short-dated SPY and QQQ setups stay on the SPY playbook tab.`;
    }
    const countEl = root.querySelector(".nx-sec-head h3");
    if (countEl) countEl.innerHTML = `Swing calls <span class="nx-count">${g.count} name${g.count === 1 ? "" : "s"}</span>`;
    const dim = root.querySelector(".nx-sec-head .nx-dim");
    if (dim) dim.textContent = "“Near the trigger” means wait for the entry. “Set an alert” means the stock is not at the entry yet — do not chase. “Wait” means stand aside.";
    const parts = [];
    if (g.overflow.length) {
      parts.push(`<li><b>Cleared the filters but not in the top ${g.count}:</b> ${esc(g.overflow.map((x) => x.t).join(", "))}</li>`);
    }
    (function () {
      const groups = {};
      g.rejected.forEach((x) => { (groups[x.why] = groups[x.why] || []).push(x.t); });
      Object.keys(groups).forEach((k) => {
        parts.push(`<li><b>${esc(k)}:</b> ${esc(groups[k].join(", "))}</li>`);
      });
    })();
    if (g.hiddenPuts) {
      parts.push(`<li>The previous put list (${g.hiddenPuts} names) is not part of this swing-call format. It remains in the snapshot file and is not shown as a recommendation.</li>`);
    }
    if (parts.length) {
      const box = document.createElement("details");
      box.className = "p2-more";
      box.innerHTML = `<summary>Names that did not make the short list (${g.rejected.length + g.overflow.length})</summary><ul class="p2-drop">${parts.join("")}</ul><p class="nx-dim">Filter rule: ${esc(g.rules)}</p>`;
      const firstSec = root.querySelector(".nx-sec");
      if (firstSec && firstSec.nextSibling) firstSec.parentNode.insertBefore(box, firstSec.nextSibling);
      else root.appendChild(box);
    }
  }

  /* ---------- Holdings decisions (derived from Scout rules, not invented tickets) ---------- */
  function decisionOf(ticker, h, bar) {
    const swap = h.swap_line || {};
    const comp = h.composite || {};
    const above = swap.status === "above line";
    const passes = h.rules_verdict === "passes all";
    const score = comp.score, enter = comp.enter, exit = comp.exit;
    const why = [];
    if (bar && Array.isArray(bar.clears) && bar.clears.length) {
      return { key: "swap", title: "Swap candidate", why: "A replacement name clears the 2× growth-and-quality bar. That is a research screen, not a trade ticket." };
    }
    if (above && passes && score != null && enter != null && score >= enter) {
      why.push("Last complete close is above the swap line (the higher of the 50-day and 200-day averages).");
      why.push("The name passes every listed gate and pack rule.");
      why.push(`Combined score ${score} is at or above the enter line (${enter}).`);
      return { key: "add", title: "Add zone", why: why.join(" ") };
    }
    if (!above) why.push(`Last complete close is ${swap.close_vs_line_pct != null ? Math.abs(swap.close_vs_line_pct) + "% " : ""}below the swap line (${money(swap.level)}, ${esc(swap.binding_average) || "the higher average"}).`);
    if (!passes) {
      const fails = [].concat(h.gates_failed || [], h.pack_rules_failed || []);
      why.push(fails.length ? ("Fails: " + fails.join(", ") + ".") : "Not every listed rule passes.");
    }
    if (score != null && exit != null && score < exit) why.push(`Combined score ${score} is below the exit line (${exit}).`);
    else if (score != null && enter != null && score < enter) why.push(`Combined score ${score} is between the exit line (${exit}) and the enter line (${enter}) — the hold band, not a new-add band.`);
    if (!why.length) why.push("The add tests are not all clear, so the honest label is wait.");
    return { key: "wait", title: "Wait", why: why.join(" ") };
  }

  function renderHoldingsCockpit(root) {
    const data = window.HOLDINGS_COCKPIT;
    if (!root) return;
    if (!data || !data.holdings) {
      root.innerHTML = `<header class="nx-head"><p class="eyebrow">Research only</p><h2>Holdings cockpit</h2><p class="nx-lead">Holdings research is not loaded. No decision is shown rather than guessed.</p></header>`;
      return;
    }
    const names = ["SEZL", "MU", "CRDO", "PLTR"].filter((t) => data.holdings[t]);
    const bars = (data.replacement_bar_2x && data.replacement_bar_2x.by_holding) || {};
    const decisions = {};
    names.forEach((t) => { decisions[t] = decisionOf(t, data.holdings[t], bars[t]); });
    const groups = { add: [], trim: [], wait: [], swap: [] };
    names.forEach((t) => { groups[decisions[t].key].push(t); });
    // Trim is reserved: no price-rule trim candidates in this file.
    const semis = data.semis_concentration || {};
    const marked = semis.marked_to_last_close || {};
    const card = (t) => {
      const h = data.holdings[t];
      const px = h.price || {};
      const live = px.live || {};
      const swap = h.swap_line || {};
      const comp = h.composite || {};
      const earn = h.earnings || {};
      const bar = bars[t] || {};
      const dec = decisions[t];
      const dte = daysUntil(earn.date);
      const earnEst = earn.confirmed === false || earn.estimate || /est/i.test(earn.note || earn.source || earn.date_source || "");
      const earnLine = earn.date
        ? `${earn.date}${earn.timing ? ", " + earn.timing : ""}${dte != null ? (dte === 0 ? " (today)" : dte > 0 ? ` (${dte} day${dte === 1 ? "" : "s"} away)` : ` (${Math.abs(dte)} day${Math.abs(dte) === 1 ? "" : "s"} ago)`) : ""}${earnEst ? " · date is an estimate" : earn.confirmed ? " · confirmed on company IR" : ""}${earn.source ? " · " + earn.source : earn.date_source ? " · " + earn.date_source : ""}`
        : "Earnings date: insufficient data";
      const ed = h.edgar_financing_90d || {};
      let edgar;
      if (Array.isArray(ed)) {
        edgar = ed.length ? ed.join("; ") : "No financing item in the last 90 days";
      } else if (ed && typeof ed === "object") {
        const sum = Array.isArray(ed.summary) ? ed.summary.join("; ") : (ed.summary || "");
        const read = (ed.filings && ed.filings[0] && ed.filings[0].thesis_scout_read) || "";
        if (ed.n_flagged) edgar = (sum || "Flagged filing") + (read ? " — " + read : "");
        else edgar = sum || "No financing item in the last 90 days";
      } else {
        edgar = "No financing item in the last 90 days";
      }
      const L = h.lynch || {};
      const lynchBits = [];
      if (L.category) lynchBits.push(L.category);
      if (L.cyclical_low_peg_warning) lynchBits.push(L.cyclical_low_peg_warning);
      (L.flags || []).forEach((f) => lynchBits.push(f));
      const lynch = lynchBits.join(" · ");
      const tr = comp.trend || {};
      const moved = (typeof tr === "string") ? tr : (tr.direction ? `${tr.direction} (${tr.first}→${tr.last}${tr.change_first_to_last != null && tr.change_first_to_last !== 0 ? ", " + (tr.change_first_to_last > 0 ? "+" : "") + tr.change_first_to_last + " over the last " + ((tr.last_10_files && tr.last_10_files.length) || 10) + " score files" : ""})` : "flat in this file");
      const nearest = (bar.nearest_misses_min_of_growth_x_and_quality_x || bar.nearest_misses || []).slice(0, 3);
      const thin = (bar.clears_growth_and_Q_but_fscore_insufficient || []).map((m) => m.ticker);
      const missLine = (Array.isArray(bar.clears) && bar.clears.length)
        ? "A name clears the 2× bar — see the swap card."
        : ("Nothing clears the 2× bar (about twice the growth and quality, with a known F-Score)." + (thin.length ? ` ${thin.join(", ")} clear growth and quality but the F-Score is insufficient data, so they do not count.` : "") + (nearest.length ? ` Nearest misses: ${nearest.map((m) => `${m.ticker} (growth ×${num(m.growth_x, 2)}, quality ×${num(m.quality_x, 2)})`).join("; ")}.` : ""));
      const sy = h.shares_yoy;
      let sharesLine = "insufficient data";
      if (typeof sy === "number") sharesLine = pct(sy, 1);
      else if (sy && typeof sy === "object") {
        const yoy = sy.yfinance && sy.yfinance.yoy_change_pct;
        sharesLine = (yoy != null && !isNaN(Number(yoy))) ? pct(Number(yoy), 1) + " (Yahoo share count)" : "insufficient data";
      }
      const sizeNote = h.size_usd_nov11 === "insufficient data" ? `<p class="nx-dim">Position size is insufficient data, so no sizing language is shown.</p>` : "";
      const vsLine = swap.close_vs_line_pct == null ? "—" : (swap.close_vs_line_pct >= 0 ? `${num(swap.close_vs_line_pct, 1)}% above the line` : `${num(Math.abs(swap.close_vs_line_pct), 1)}% below the line`);
      return `<article class="hc-card is-${esc(dec.key)}" data-ticker="${esc(t)}">
        <header class="hc-head">${tickerLink(t, `<b>${esc(t)}</b>`)}<span class="hc-books">${esc((h.books || []).join(" · ") || "")}</span><span class="hc-decision">${esc(dec.title)}</span></header>
        <div class="hc-prices"><span>Last complete close <b>${money(px.close)}</b> <span class="nx-dim">${esc(px.last_complete_close_date || data.prices_last_complete_close || "")}</span></span>
          <span>Live <b>${money(live.last_price)}</b> <span class="nx-dim">${esc(live.as_of || "intraday, delayed")}</span></span></div>
        <p class="hc-why">${esc(dec.why)}</p>
        <dl class="hc-dl">
          <div><dt>Swap line</dt><dd>${money(swap.level)} (${esc(swap.binding_average || "higher average")}) · ${esc(vsLine)}</dd></div>
          <div><dt>Score vs 72 / 68</dt><dd>${comp.score != null ? comp.score : "—"} (enter ${comp.enter ?? 72}, exit ${comp.exit ?? 68}) · ${esc(comp.status || "")}${comp.why_moved || moved ? ` · why it moved: ${esc(comp.why_moved || moved)}` : ""}</dd></div>
          <div><dt>Rules</dt><dd>${esc(h.rules_verdict || "insufficient data")}</dd></div>
          <div><dt>Earnings</dt><dd>${esc(earnLine)}</dd></div>
          <div><dt>SEC / financing</dt><dd>${esc(edgar)}</dd></div>
          <div><dt>Share count, year over year</dt><dd>${esc(sharesLine)}</dd></div>
          <div><dt>2× replacement bar</dt><dd>${esc(missLine)}</dd></div>
          ${lynch ? `<div><dt>Lynch tag</dt><dd>${esc(typeof lynch === "string" ? lynch : JSON.stringify(lynch))}</dd></div>` : ""}
        </dl>
        ${sizeNote}
      </article>`;
    };
    const stripCard = (key, title, empty, extra) => {
      const ts = groups[key];
      return `<article class="hd-strip-card is-${key}"><h3>${esc(title)}</h3>${
        ts.length ? `<ul>${ts.map((t) => `<li>${tickerLink(t)} — ${esc(decisions[t].why)}</li>`).join("")}</ul>` : `<p class="nx-dim">${esc(empty)}</p>`
      }${extra || ""}</article>`;
    };
    const trimNote = marked.semis_pct_of_known != null
      ? `<p class="nx-dim">No name is in a price-rule trim zone in this file. Semis (MU and CRDO) are ${num(marked.semis_pct_of_known, 1)}% of known-dollar holdings marked to the last complete close. SEZL size is insufficient data, so that share is incomplete. This is a concentration note, not a trim ticket.</p>`
      : `<p class="nx-dim">No name is in a price-rule trim zone in this file.</p>`;
    const swapEmpty = "Nothing clears the 2× bar (about twice the growth and quality, with a known F-Score). That swap test is a research screen, not a trade ticket.";

    root.innerHTML = `
      <header class="nx-head"><p class="eyebrow">Research only · not a trade ticket · no journal</p>
        <h2>Holdings cockpit</h2>
        <p class="nx-lead">Four names you already hold: SEZL, MU, CRDO and PLTR. Each card uses the same rules: a <b>swap line</b> (the close has to be above both the 50-day and the 200-day average), a combined score with an enter line at 72 and an exit line at 68, and a 2× replacement bar. Decisions are <b>add</b>, <b>trim</b>, <b>wait</b> or <b>swap</b>. No position-size advice is shown when the size is insufficient data.</p>
        <p class="nx-stamp">Cockpit as of ${esc(data.as_of)} · last complete close ${esc(data.prices_last_complete_close)} · ${esc(data.disclaimer || "This is research, not a trade call.")}</p></header>
      <section class="hd-strip" aria-label="Holdings decision strip">
        ${stripCard("add", "Add", "No name is in the add zone right now.")}
        ${stripCard("trim", "Trim", "No name is in a price-rule trim zone today.", trimNote)}
        ${stripCard("wait", "Wait", "No name is on a wait label right now.")}
        ${stripCard("swap", "Swap", swapEmpty)}
      </section>
      <section class="hc-grid" aria-label="Holdings cards">${names.map(card).join("")}</section>
      <p class="nx-foot">Swap line definition: ${esc((names[0] && data.holdings[names[0]].swap_line && data.holdings[names[0]].swap_line.definition) || "max(50-day average, 200-day average) on the last complete close.")} The 2× bar: ${esc((data.replacement_bar_2x && data.replacement_bar_2x.rule) || "a replacement must be about twice as strong in both growth and quality.")} Live quotes are delayed snapshots, not broker prices.</p>`;
  }

  function renderTodayStrip(el) {
    if (!el) return;
    const data = window.HOLDINGS_COCKPIT;
    if (!data || !data.holdings) {
      el.innerHTML = `<p class="nx-dim">Holdings decisions are not loaded.</p>`;
      return;
    }
    const names = ["SEZL", "MU", "CRDO", "PLTR"].filter((t) => data.holdings[t]);
    const bars = (data.replacement_bar_2x && data.replacement_bar_2x.by_holding) || {};
    const groups = { add: [], trim: [], wait: [], swap: [] };
    const why = {};
    names.forEach((t) => {
      const d = decisionOf(t, data.holdings[t], bars[t]);
      groups[d.key].push(t);
      why[t] = d;
    });
    const cell = (key, title, empty) => {
      const ts = groups[key];
      return `<article class="hd-strip-card is-${key}"><h3>${esc(title)}</h3>${
        ts.length ? `<ul>${ts.map((t) => `<li>${tickerLink(t)} <span class="nx-dim">${esc(why[t].why)}</span></li>`).join("")}</ul>` : `<p class="nx-dim">${esc(empty)}</p>`
      }</article>`;
    };
    const semis = (data.semis_concentration && data.semis_concentration.marked_to_last_close) || {};
    el.innerHTML = `
      <div class="hd-strip-head"><h2>Holdings today</h2>
        <p>Add, trim, wait or swap for SEZL, MU, CRDO and PLTR, from the cockpit rules. Research only. As of ${esc(data.as_of)}. ${semis.semis_pct_of_known != null ? `Semis are ${num(semis.semis_pct_of_known, 1)}% of known-dollar holdings. ` : ""}<a href="#/holdings">Open the full cockpit</a>.</p></div>
      <div class="hd-strip">
        ${cell("add", "Add", "None in the add zone.")}
        ${cell("trim", "Trim", "No price-rule trim candidates. Semis concentration is a note, not a ticket.")}
        ${cell("wait", "Wait", "None waiting.")}
        ${cell("swap", "Swap", "Nothing clears the 2× bar today.")}
      </div>`;
  }

  /* ---------- Today table ---------- */
  const todayState = { sort: "score-desc", q: "", pack: "all" };

  function allStocks() {
    const data = window.WATCHLIST;
    if (!data || !Array.isArray(data.stocks)) return [];
    return data.stocks.filter((s) => s && s.ticker && !["ANT", "SPCX"].includes(s.ticker));
  }
  function packName(id) {
    const data = window.WATCHLIST || {};
    const packs = data.packs || [];
    const p = packs.find((x) => x.id === id || x.name === id);
    return (p && (p.name || p.id)) || id;
  }
  function renderTodayTable() {
    const body = document.getElementById("today-table-body");
    const meta = document.getElementById("today-table-meta");
    const empty = document.getElementById("today-empty");
    if (!body) return;
    const data = window.WATCHLIST || {};
    let rows = allStocks().map((s) => {
      const sc = scoresOf(s.ticker);
      return {
        ticker: s.ticker,
        name: s.name || "",
        price: s.price,
        changePct: s.changePct,
        score: sc && sc.score != null ? sc.score : null,
        packIds: (s.packIds || []).map((p) => (typeof p === "string" ? p : p.id || p.name)).filter(Boolean),
        packLabels: (s.packs || []).map((p) => (typeof p === "string" ? p : p.name || p.id)).filter(Boolean)
      };
    });
    const q = todayState.q.trim().toLowerCase();
    if (q) rows = rows.filter((r) => r.ticker.toLowerCase().includes(q) || (r.name || "").toLowerCase().includes(q));
    if (todayState.pack !== "all") rows = rows.filter((r) => r.packIds.includes(todayState.pack));
    const [key, dir] = (todayState.sort || "score-desc").split("-");
    const mul = dir === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      if (key === "ticker") return mul * a.ticker.localeCompare(b.ticker);
      if (key === "name") return mul * a.name.localeCompare(b.name);
      const av = a[key], bv = b[key];
      if (av == null && bv == null) return a.ticker.localeCompare(b.ticker);
      if (av == null) return 1;
      if (bv == null) return -1;
      if (av === bv) return a.ticker.localeCompare(b.ticker);
      return mul * (av < bv ? -1 : 1);
    });
    body.innerHTML = rows.map((r) => `<tr data-ticker="${esc(r.ticker)}" class="is-clickable" tabindex="0">
      <td class="col-ticker">${tickerLink(r.ticker)}</td>
      <td class="col-name">${esc(r.name)}</td>
      <td class="col-price num">${r.price != null ? money(r.price) : "—"}</td>
      <td class="col-chg num"><span class="chg ${chgCls(r.changePct)}">${r.changePct == null ? "—" : pct(r.changePct, 2)}</span></td>
      <td class="col-score num">${r.score != null ? r.score : "—"}</td>
      <td class="col-packs">${(r.packLabels.length ? r.packLabels : r.packIds.map(packName)).map((p) => `<span class="ss-pill">${esc(p)}</span>`).join(" ") || "—"}</td>
    </tr>`).join("");
    body.querySelectorAll("tr[data-ticker]").forEach((tr) => {
      const go = () => { if (window.__openChart) window.__openChart(tr.dataset.ticker); };
      tr.addEventListener("click", (e) => { if (e.target.closest("a")) return; go(); });
      tr.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
    });
    if (meta) {
      const asOf = data.updatedAt ? fmtCT(data.updatedAt) : "—";
      const cap = data.capturedAt ? fmtCT(data.capturedAt) : "—";
      meta.textContent = `${rows.length} name${rows.length === 1 ? "" : "s"} · quotes ${asOf} CT · Finviz capture ${cap} CT. Scores are the combined 0–100 figure where available; a dash means insufficient data, not a zero.`;
    }
    if (empty) empty.hidden = rows.length > 0;
  }
  function bindTodayControls() {
    const search = document.getElementById("today-search");
    const sort = document.getElementById("today-sort");
    const pack = document.getElementById("today-pack");
    if (pack && !pack.dataset.bound) {
      const data = window.WATCHLIST || {};
      const packs = data.packs || [];
      pack.innerHTML = `<option value="all">All screens</option>` + packs.map((p) => `<option value="${esc(p.id)}">${esc(p.name || p.id)}${p.count != null ? ` (${p.count})` : ""}</option>`).join("");
    }
    if (search && !search.dataset.bound) {
      search.addEventListener("input", () => { todayState.q = search.value; renderTodayTable(); });
      search.dataset.bound = "1";
    }
    if (sort && !sort.dataset.bound) {
      sort.value = todayState.sort;
      sort.addEventListener("change", () => { todayState.sort = sort.value; renderTodayTable(); });
      sort.dataset.bound = "1";
    }
    if (pack && !pack.dataset.bound) {
      pack.addEventListener("change", () => { todayState.pack = pack.value; renderTodayTable(); });
      pack.dataset.bound = "1";
    }
  }

  /* ---------- Research lab (decluttered More tabs) ---------- */
  const LAB_GROUPS = [
    {
      title: "Market and record",
      items: [
        ["performance", "Track record versus SPY and QQQ", "Public pack results, with the November 27 backfill excluded."],
        ["validation", "Point-in-time validation", "What actually happened after a signal. No statistically supported beat yet."],
        ["exits", "Exits and edge decay", "Names leaving packs, scores crossing 72/68, and whether a forward edge fades."],
        ["packrecord", "Pack record", "How each Finviz pack has done since it was captured."],
        ["xsources", "X sources", "Public posts, only for names that already clear this site’s own bars."],
        ["rotation", "Sector rotation", "Which sectors are leading or lagging."],
        ["intra", "SPY 0–7 day dashboard", "Short-dated index context. This is not the 45–90 day swing-call list."]
      ]
    },
    {
      title: "Screens and ranks",
      items: [
        ["distance", "Distance to pass", "How far a name is from clearing a screen."],
        ["signals", "Signal tracker", "Saved signals and whether they are still in force."],
        ["graduated", "Graduated list", "Names that have left a screen."],
        ["valuation", "Valuation check", "Valuation versus a name’s own history, not an analyst target as the headline."]
      ]
    },
    {
      title: "Numbers lab",
      items: [
        ["qfactors", "Factors and risk rank", "Factor snapshot and a risk ranking."],
        ["qbacktest", "Backtests", "Historical tests. These are not the live track record."],
        ["qregime", "Market regime", "A read on risk-on versus risk-off."],
        ["qportfolio", "Portfolio and simulations", "Portfolio math and simulated paths."],
        ["qpead", "Earnings drift", "The typical move after earnings, when the sample exists."],
        ["qalt", "Other data", "Alternate data series, labeled when thin."],
        ["beat", "Beat-SPY probability", "A model estimate, not a promise."],
        ["mlens", "Walk-forward ensemble", "A walk-forward model. Treat it as a research lens."]
      ]
    },
    {
      title: "Options extras",
      items: [
        ["optgrades", "Option grades", "Quality grades on option names, separate from the gated list."],
        ["optbt", "Options backtest (modeled)", "A modeled history, not fills from a broker."]
      ]
    },
    {
      title: "Company research",
      items: [
        ["earnfc", "Earnings-move forecaster", "A forecast of the typical earnings move, when data exists."],
        ["tone", "News and call tone", "Tone of recent news and calls, not a score."],
        ["supply", "Supply-chain map", "Named customers and suppliers, when disclosed."],
        ["score", "Scoreboard", "How the site’s own grades are doing."],
        ["scout", "Scout analytics", "Extra scout metrics."],
        ["scen", "Scenario engine", "What-if paths, labeled as scenarios."],
        ["crowd", "Crowd radar", "Crowded-name reads."],
        ["analyst", "Analyst accuracy", "How estimates have fared, when the sample exists."],
        ["demand", "Hidden demand", "Demand clues, labeled when thin."],
        ["filings", "Filing changes", "Recent SEC filing changes."],
        ["analog", "Twin-stock analogs", "Historical look-alikes, not forecasts."]
      ]
    }
  ];

  function renderLab(root) {
    if (!root) return;
    root.innerHTML = `<header class="nx-head"><p class="eyebrow">Research only</p><h2>Research lab</h2>
      <p class="nx-lead">Deeper tools that used to sit in the More menu. Nothing here was deleted; it just is not on the first screen. Each card opens the same page as before.</p></header>
      ${LAB_GROUPS.map((g) => `<section class="lab-group"><h3>${esc(g.title)}</h3><div class="lab-grid">${
        g.items.map(([id, title, blurb]) => `<a class="lab-card" href="#/${id}" data-view="${esc(id)}"><h4>${esc(title)}</h4><p>${esc(blurb)}</p></a>`).join("")
      }</div></section>`).join("")}`;
    root.querySelectorAll("a.lab-card[data-view]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        if (window.__setView) window.__setView(a.dataset.view);
      });
    });
  }

  function bindFeedback() {
    const form = document.getElementById("feedback-form");
    if (!form || form.dataset.bound) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = (form.querySelector("[name=name]") || {}).value || "";
      const email = (form.querySelector("[name=email]") || {}).value || "";
      const msg = (form.querySelector("[name=body]") || {}).value || "";
      if (!msg.trim()) return;
      const body = `From: ${name.trim() || "anonymous"}\nEmail: ${email.trim() || "n/a"}\n\n${msg.trim()}`;
      const href = "mailto:bearishbulls@mail.grokbot.com?subject=" + encodeURIComponent("Stock screener feedback") + "&body=" + encodeURIComponent(body);
      window.location.href = href;
    });
    form.dataset.bound = "1";
  }

  function onView(view) {
    if (view === "today") {
      bindTodayControls();
      renderTodayTable();
      renderTodayStrip(document.getElementById("today-hold-strip"));
    }
    if (view === "holdings") {
      const root = document.getElementById("hold-root");
      if (root) renderHoldingsCockpit(root);
    }
    if (view === "lab") renderLab(document.getElementById("lab-root"));
    if (view === "options") {
      const root = document.getElementById("opt-root");
      if (root) enhanceOptionsRoot(root, window.__PHASE2_LAST_OPTIONS);
    }
    bindFeedback();
  }

  window.PHASE2 = {
    onView,
    gateOptions: function (d) {
      const g = gateOptions(d);
      window.__PHASE2_LAST_OPTIONS = g;
      return g;
    },
    renderHoldingsCockpit,
    renderTodayTable,
    renderLab,
    enhanceOptionsRoot
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => bindFeedback());
  } else {
    bindFeedback();
  }
})();
