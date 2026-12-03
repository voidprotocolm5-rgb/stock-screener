/* Bearish Bulls Picks — redesign v2 (R1–R4). Research only. Never invents data. */
(function () {
  "use strict";

  const ETF_TICKERS = new Set("ARKG CIBR DIA DVY EEM EWZ GDX IBB IGV ITA ITB IWM QQQ RSP SMH SPLV SPY TLT UUP VIX WEAT XBI XLF XLP XLU XLV XOP QID SQQQ TQQQ SPXU SDS SH VIXY VXX UVXY SVXY IEF SHY HYG LQD GLD SLV USO UNG XLE XLI XLK XLY XLB XLRE XLC SOXX TBT UVIX SVIX".split(" "));
  const ETF_NAME = /\b(ETF|ETN|ETV|ETP|SPDR|iShares|ProShares|VanEck|WisdomTree|Select Sector|Index Fund|Index Bullish|Trust, Series)\b/i;
  const HOLD_ORDER = ["SEZL", "MU", "CRDO", "PLTR"];
  const PACK_GROUPS = [
    ["v2.1 packs", ["lynch-fast-grower-garp", "stalwart-quality", "micro-insider-compounders", "mid-momentum-pullback", "cyclical-quality", "hidden-gem-low-institutional"]],
    ["TTF x Books", ["ttf-books-long-compounder", "ttf-books-fcf-compounder"]],
    ["Investor presets", ["inv-lynch-garp", "inv-magic-formula", "inv-canslim-sepa", "inv-ark-disruptive", "inv-quality-compounder", "inv-piotroski-value"]],
    ["Six screens", ["scr-pullback-trend", "scr-rs-leaders", "scr-sector-rotation", "scr-base-breakout", "scr-earnings-momentum", "scr-oversold-quality"]]
  ];
  const SHORT_PACK = {
    "Lynch Fast Grower GARP": "Lynch GARP",
    "Stalwart Quality": "Stalwart",
    "Micro Insider Compounders": "Micro Insider",
    "Mid Momentum Pullback": "Mid pullback",
    "Cyclical Quality": "Cyclical",
    "Hidden Gem Low-Inst": "Hidden Gem",
    "TTF×Books Long Compounder": "Long compounder",
    "TTF×Books FCF Compounder": "FCF compounder"
  };
  const STATUS_LBL = { near: "Near the trigger", alert: "Set an alert", wait: "Wait" };
  const RANGE_FILE = { "5D": "5d", "1M": "1mo", "3M": "3mo", "1Y": "1y" };

  const state = { view: "today", ticker: null, boardQ: "", boardSort: "tier-desc", boardPack: "all", boardAll: false, chartRange: "1M", boardTier: "pass-sourced", boardDecide: "all" };
  const loaded = {};
  // MOBILE-OVERHAUL: phone layout helpers (layout only; no data is dropped, it moves behind taps)
  const MQ = window.matchMedia ? window.matchMedia("(max-width: 640px)") : null;
  function isMobile() { return !!(MQ && MQ.matches); }

  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
  const money = (n, d) => {
    if (n == null || n === "" || isNaN(Number(n))) return "—";
    const x = Number(n);
    const digits = d != null ? d : 2;
    return "$" + x.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  };
  const pct = (n, d) => {
    if (n == null || n === "" || isNaN(Number(n))) return "—";
    const x = Number(n);
    return (x > 0 ? "+" : "") + x.toFixed(d != null ? d : 2) + "%";
  };
  const numCls = (n) => (n == null || isNaN(Number(n)) ? "miss" : (n > 0.0005 ? "up" : n < -0.0005 ? "dn" : "miss"));
  const assetStamp = () => {
    const s = document.querySelector('script[src*="v2-app.js"]');
    const m = s && s.src && s.src.match(/[?&]v=([^&]+)/);
    return (m && m[1]) || "202611301400";
  };
  function loadScript(src) {
    const key = src.split("?")[0];
    if (loaded[key]) return loaded[key];
    loaded[key] = new Promise((resolve, reject) => {
      if ([].some.call(document.scripts, (x) => (x.src || "").indexOf(key) !== -1)) { resolve(); return; }
      const el = document.createElement("script");
      el.src = key + "?v=" + assetStamp();
      el.onload = () => resolve();
      el.onerror = () => reject(new Error("Failed to load " + key));
      document.body.appendChild(el);
    });
    return loaded[key];
  }
  function fmtCT(iso) {
    if (iso == null || iso === "") return "—";
    if (typeof iso === "number" || /^\d{10}$/.test(String(iso))) {
      const d = new Date(Number(iso) * (String(iso).length <= 10 ? 1000 : 1));
      if (!isNaN(d)) iso = d.toISOString();
    }
    const raw = String(iso);
    if (/[A-Za-z]{3} \d/.test(raw) && /CT/.test(raw) && raw.indexOf("T") === -1) return raw;
    const d = new Date(raw);
    if (isNaN(d)) return raw;
    return d.toLocaleString("en-US", { timeZone: "America/Chicago", month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" }) + " CT";
  }
  function weekdayDate(isoDate) {
    const m = String(isoDate || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return isoDate || "—";
    const d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3], 18));
    return d.toLocaleDateString("en-US", { timeZone: "America/Chicago", weekday: "long", month: "short", day: "numeric" });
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
  function isEtfOrIndex(s) {
    const t = s.ticker || s;
    const n = (s && s.name) || "";
    if (ETF_TICKERS.has(t)) return true;
    if (t === "VIX" || t === "SPX" || t === "NDX") return true;
    return ETF_NAME.test(n);
  }
  function stocks() { return ((window.WATCHLIST || {}).stocks) || []; }
  function stockOf(t) { return stocks().find((s) => s.ticker === t) || null; }
  function scoreRec(t) {
    const S = window.SCORES || {};
    if (S.combined && S.combined.scores && S.combined.scores[t]) return S.combined.scores[t];
    if (S.scores && S.scores[t]) return S.scores[t];
    const H = window.HOLDINGS_COCKPIT && window.HOLDINGS_COCKPIT.holdings && window.HOLDINGS_COCKPIT.holdings[t];
    if (H && H.composite && H.composite.score != null) return { score: H.composite.score, fromHoldings: true };
    return null;
  }
  function scoreOf(t) {
    const r = scoreRec(t);
    return r && r.score != null ? Number(r.score) : null;
  }
  function na(v) { return v == null || v === "" ? "n/a" : v; }
  function fmtMcap(n) {
    if (n == null || isNaN(Number(n))) return null;
    const v = Number(n);
    const trim = function (x) { return x.toFixed(x >= 10 ? 0 : 1).replace(/\.0$/, ""); };
    if (v >= 1e12) return "$" + trim(v / 1e12) + "T";
    if (v >= 1e9) return "$" + trim(v / 1e9) + "B";
    if (v >= 1e6) return "$" + trim(v / 1e6) + "M";
    return "$" + Math.round(v).toLocaleString("en-US");
  }
  function fmtDe(n) {
    if (n == null || isNaN(Number(n))) return null;
    const v = Number(n);
    return v >= 10 ? String(Math.round(v)) : v.toFixed(2).replace(/\.00$/, "");
  }
  function nextEarningsOf(t) {
    const H = window.HOLDINGS_COCKPIT && window.HOLDINGS_COCKPIT.holdings && window.HOLDINGS_COCKPIT.holdings[t];
    if (H && H.earnings && H.earnings.date) {
      const e = H.earnings;
      const d = daysUntil(e.date);
      if (d != null && d < 0) return (e.vendor_cross_check && e.vendor_cross_check.date) ? Object.assign({}, e.vendor_cross_check, { confirmed: false }) : null;
      return e;
    }
    const ev = window.CRDO_PREPRINT && window.CRDO_PREPRINT.event;
    if (t === "CRDO" && ev && ev.date && daysUntil(ev.date) >= 0) return ev;
    return null;
  }
  function factsOf(s) {
    const t = s.ticker;
    const rec = scoreRec(t) || {};
    const S = window.SCORES || {};
    const hyst = (S.combined && S.combined.hysteresis) || S.hysteresis || {};
    const enter = hyst.enter != null ? hyst.enter : 72;
    const exit = hyst.exit != null ? hyst.exit : 68;
    const score = rec.score != null ? rec.score : null;
    const fscore = rec.fscore != null ? rec.fscore : null;
    const de = rec.metrics && rec.metrics.de != null ? rec.metrics.de : null;
    const rsi = rec.tech && rec.tech.rsi != null ? rec.tech.rsi : null;
    const legacy = (S.scores && S.scores[t] && S.scores[t].inputs) || {};
    const sma200 = legacy.SMA200;
    const close = rec.close != null ? rec.close : legacy.close;
    let vs200 = null;
    if (close != null && sma200) {
      const pct = Math.round((Number(close) / Number(sma200)) * 100);
      vs200 = (Number(close) >= Number(sma200) ? "above" : "below") + " 200-day (" + pct + "%)";
    } else if (rec.tech && rec.tech.aboveSma200 === true) vs200 = "above 200-day";
    else if (rec.tech && rec.tech.aboveSma200 === false) vs200 = "below 200-day";
    let vs20 = null;
    if (rec.tech && rec.tech.aboveSma20 === true) vs20 = "above 20-day";
    else if (rec.tech && rec.tech.aboveSma20 === false) vs20 = "below 20-day";
    const earn = nextEarningsOf(t);
    let earnLbl = null;
    let earnSrc = null;
    if (earn && earn.date) {
      earnLbl = weekdayDate(earn.date) + (earn.timing ? ", " + earn.timing : "");
      if (earn.source) earnSrc = earn.source;
    }
    return {
      score: score,
      enter: enter,
      exit: exit,
      fscore: fscore,
      de: de,
      rsi: rsi,
      vs200: vs200,
      vs20: vs20,
      mcap: s.marketCap != null ? s.marketCap : null,
      shares: rec.shareChangePct != null ? rec.shareChangePct : null,
      earn: earnLbl,
      earnSrc: earnSrc
    };
  }
  function factsLine(f) {
    const bits = [];
    if (f.score != null) bits.push(f.score + " (enter " + f.enter + " / exit " + f.exit + ")");
    else bits.push("score n/a (enter " + f.enter + " / exit " + f.exit + ")");
    bits.push("F " + na(f.fscore));
    bits.push("D/E " + na(fmtDe(f.de)));
    bits.push("RSI " + (f.rsi != null ? Math.round(Number(f.rsi)) : "n/a"));
    bits.push(f.vs200 || "200-day n/a");
    if (f.vs20) bits.push(f.vs20);
    bits.push(fmtMcap(f.mcap) || "mcap n/a");
    bits.push(f.shares != null ? ("shares " + (f.shares > 0 ? "+" : "") + Number(f.shares).toFixed(1).replace(/\.0$/, "") + "%") : "shares n/a");
    bits.push("earn " + na(f.earn));
    return bits.join(" · ");
  }
  function factsTipText(f) {
    const lines = [];
    lines.push("Combined score " + na(f.score) + " · enter " + f.enter + " / exit " + f.exit);
    lines.push("F-score " + na(f.fscore));
    lines.push("D/E " + na(fmtDe(f.de)));
    lines.push("RSI " + (f.rsi != null ? Math.round(Number(f.rsi)) : "n/a"));
    lines.push("Trend: " + [f.vs200 || "200-day n/a", f.vs20].filter(Boolean).join("; "));
    lines.push("Market cap " + (fmtMcap(f.mcap) || "n/a"));
    lines.push("Share change " + (f.shares != null ? ((f.shares > 0 ? "+" : "") + Number(f.shares).toFixed(1).replace(/\.0$/, "") + "%") : "n/a"));
    lines.push("Next earnings " + na(f.earn) + (f.earnSrc ? " — " + f.earnSrc : ""));
    return lines.join("\n");
  }
  function gateOf(t) {
    const g = window.GATE_SUMMARY;
    if (!g || !g.tickers) return null;
    return g.tickers.find((x) => x.ticker === t) || null;
  }
  function addPacks() {
    return ((window.ADDITIVE_PACKS && window.ADDITIVE_PACKS.packs) || (window.additivePacks && window.additivePacks.packs) || []);
  }
  function nPacks() {
    return (window.N_PACKS && window.N_PACKS.packs) || [];
  }
  function nPackOf(id) {
    return nPacks().find((p) => p.id === id) || null;
  }
  function s5LabTickers() {
    return ((window.N_PACKS && window.N_PACKS.s5Lab && window.N_PACKS.s5Lab.tickers) || []);
  }
  function screensOf(s) {
    const ids = new Set(s.packIds || []);
    addPacks().forEach((p) => { if ((p.tickers || []).indexOf(s.ticker) !== -1) ids.add(p.id); });
    nPacks().forEach((p) => { if ((p.tickers || []).indexOf(s.ticker) !== -1) ids.add(p.id); });
    return Array.from(ids);
  }
  function packChipName(id) {
    const n = nPackOf(id);
    if (n) {
      const nm = String(n.name || "").split(" / ")[0];
      return (n.code ? n.code + " " : "") + nm;
    }
    return packName(id);
  }
  function channelRefresh() {
    return (window.WATCHLIST && window.WATCHLIST.channelRefresh) || {};
  }
  function tsmWindowLabel() {
    const cr = channelRefresh();
    if (cr.tsmWindowLabel) return cr.tsmWindowLabel;
    const from = cr.tsmWindowFrom || (cr.tsmCaptionCoverage && cr.tsmCaptionCoverage.windowFrom);
    const through = cr.tsmWindowThrough || (cr.tsmCaptionCoverage && cr.tsmCaptionCoverage.windowThrough);
    if (!from && !through) return "";
    const md = function (iso) {
      if (!iso) return "";
      const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
      const p = String(iso).slice(0, 10).split("-");
      if (p.length < 3) return String(iso);
      const m = Number(p[1]); const d = Number(p[2]);
      if (!m) return String(iso);
      return months[m - 1] + " " + d;
    };
    return (md(from) + " to " + md(through)).trim();
  }
  function channelTip(id) {
    const meta = sourceAsOfMeta(id);
    if (!meta.name) return "";
    let tip = meta.name + ". Last refreshed " + (meta.sourceAsOf || "date not in the file") + ".";
    if (meta.stale) tip += " This pack is stale (more than 30 days before the board quote date) and was not refreshed with TTF/TTG.";
    if (id === "tsm") {
      const win = tsmWindowLabel();
      if (win) tip += " Covers public lives from " + win + ".";
      const cov = (channelRefresh().tsmCaptionCoverage) || {};
      if (cov.total) {
        const bits = [];
        if (cov.captions) bits.push(cov.captions + " captioned");
        if (cov.asr) bits.push(cov.asr + " transcribed locally");
        tip += " " + cov.total + " public lives" + (bits.length ? " (" + bits.join(", ") + ")" : "") + ".";
      }
      if (cov.membersOnlySkipped) tip += " " + cov.membersOnlySkipped + " members-only streams were skipped.";
    }
    if (id === "ttg") tip += ttgHasGaps()
      ? " Some TTG recaps had no captions because YouTube rate-limited transcripts; titles and descriptions were used for those videos."
      : " The 12 Oct 16–31 recaps that first had no captions were transcribed locally on Dec 2, so every TTG name now comes from spoken content.";
    return tip;
  }
  function channelFreshPhrase(id, label) {
    const meta = sourceAsOfMeta(id);
    const when = shortRefresh(meta.asOf) || "date not in the file";
    const name = label || id.toUpperCase();
    if (meta.stale) return name + " (last refreshed " + when + ", stale)";
    if (id === "tsm") {
      const win = tsmWindowLabel();
      return name + " (last refreshed " + when + (win ? "; lives from " + win : "") + ")";
    }
    if (id === "ttg" && ttgHasGaps()) return name + " (last refreshed " + when + "; some videos had no captions)";
    return name + " (last refreshed " + when + ")";
  }
  function sourceAsOfMeta(id) {
    const cr = channelRefresh();
    const names = {
      ttf: { name: "Trading Fraternity (TTF)", at: cr.ttfUpdatedAt },
      tsm: { name: "Stock Market Live (TSM)", at: cr.tsmUpdatedAt },
      ttg: { name: "Tribeca Trade Group (Christian Fromhertz) (TTG)", at: cr.ttgUpdatedAt }
    };
    const m = names[id] || { name: "", at: null };
    const quote = ((window.WATCHLIST || {}).updatedAt) || "2026-12-01T11:31:39-06:00";
    let stale = false;
    if (m.at) {
      const days = (new Date(quote) - new Date(m.at)) / 86400000;
      stale = days > 30;
    }
    // A missing refreshPending counts as not pending. Only an explicit pending flag marks TSM stale.
    if (id === "tsm") stale = cr.tsm === "pending";
    return { name: m.name, asOf: m.at, sourceAsOf: m.at ? fmtCT(m.at) : "", stale: stale, windowLabel: id === "tsm" ? tsmWindowLabel() : "" };
  }
  function provenance() {
    return window.PROVENANCE_BOARD || {};
  }
  function hardGatesOf(t) {
    const P = provenance();
    return (P.hardGateFail && P.hardGateFail[t]) || (P.hardGateOnSourced && P.hardGateOnSourced[t]) || (P.hardGateOnBoard && P.hardGateOnBoard[t]) || [];
  }
  function isHardGateFail(t) {
    const P = provenance();
    return !!(P.hardGateFail && P.hardGateFail[t]);
  }
  function thesisTickers() {
    const P = provenance();
    const skip = P.skipThesis || ["VCTR"];
    const listed = P.thesisOnBoard;
    if (listed && listed.length) {
      return listed.filter(function (t) { return skip.indexOf(t) === -1; });
    }
    const cards = (window.THESIS_CARDS && window.THESIS_CARDS.cards) || [];
    return cards.map(function (c) { return c.ticker; }).filter(function (t) { return t && skip.indexOf(t) === -1; });
  }
  function xSourceRows() {
    const X = window.X_SOURCES;
    if (!X) return [];
    return [].concat(X.cleared || [], X.skipped || []);
  }
  function xMentionsOf(t) {
    const by = {};
    xSourceRows().forEach(function (row) {
      if (row.ticker !== t) return;
      (row.posts || []).forEach(function (p) {
        const acct = p.account;
        if (!acct) return;
        if (!by[acct]) by[acct] = [];
        by[acct].push(p);
      });
    });
    return by;
  }
  function nearMissesOf(t) {
    const out = [];
    nPacks().forEach(function (p) {
      if ((p.tickers || []).indexOf(t) !== -1) return;
      const hit = (p.nearMiss || []).find(function (n) { return (n.ticker || n) === t; });
      const inFinviz = (p.finvizTickers || []).indexOf(t) !== -1;
      if (!hit && !inFinviz) return;
      const why = (hit && hit.why) ? hit.why : ("failed post-filters. A specific miss reason is not listed.");
      out.push({ id: p.id, code: p.code || "", name: p.name || p.id, why: why, hasWhy: !!(hit && hit.why) });
    });
    return out;
  }
  function sourceChipsOf(s) {
    const t = typeof s === "string" ? s : s.ticker;
    const row = typeof s === "string" ? (stockOf(t) || { ticker: t }) : s;
    const out = [];
    const seen = {};
    const add = function (chip) {
      if (seen[chip.filterId]) return;
      seen[chip.filterId] = true;
      out.push(chip);
    };
    const P = provenance();
    (row.sources || []).forEach(function (src) {
      const id = src.id;
      if (id !== "ttf" && id !== "tsm" && id !== "ttg") return;
      const meta = sourceAsOfMeta(id);
      const nMentions = src.mentionCount != null ? (src.mentionCount + " mention" + (src.mentionCount === 1 ? "" : "s") + " in the file. ") : "";
      let label = src.label || id.toUpperCase();
      let cls = "src src-" + id;
      if (meta.stale) { label += " · stale"; cls += " stale"; }
      if (id === "ttg" && ttgHasGaps()) { label += " · no captions"; cls += " gap"; }
      add({
        kind: "source",
        filterId: id,
        label: label,
        cls: cls,
        title: channelTip(id) + " " + nMentions + (src.name ? src.name + "." : "")
      });
    });
    const gapList = P.ttgCaptionGapMembership || [];
    if (gapList.indexOf(t) !== -1) {
      add({
        kind: "source",
        filterId: "ttg-caption-gap",
        label: "uncaptioned recap",
        cls: "src src-gap",
        title: "This name’s only TTG evidence is from a rate-limited recap (title and description only; no transcript). Not a stale flag."
      });
    }
    const mentions = xMentionsOf(t);
    Object.keys(mentions).sort().forEach(function (acct) {
      const posts = mentions[acct];
      const X = window.X_SOURCES || {};
      const last = posts[0] || {};
      const snip = last.quote ? " “" + String(last.quote).slice(0, 140) + (String(last.quote).length > 140 ? "…" : "") + "”" : "";
      const when = last.date ? " Post dated " + fmtCT(last.date) + "." : "";
      const asOf = X.generatedAt ? " Last refreshed " + fmtCT(X.generatedAt) + "." : "";
      add({
        kind: "source",
        filterId: "x-" + acct,
        label: "X @" + acct,
        cls: "src src-x",
        title: "X post from @" + acct + " — a lead, not an endorsement." + when + snip + asOf
      });
    });
    if (HOLD_ORDER.indexOf(t) !== -1) {
      add({
        kind: "source",
        filterId: "holding",
        label: "Holding",
        cls: "src src-hold",
        title: "Already in the holdings cockpit (SEZL, MU, CRDO, or PLTR). A position you hold, not a new-add screen."
      });
    }
    if (thesisTickers().indexOf(t) !== -1) {
      add({
        kind: "source",
        filterId: "thesis",
        label: "Thesis card",
        cls: "src src-thesis",
        title: "Has a thesis card on this site. VCTR’s card is not shown because VCTR is not on today’s board."
      });
    }
    if (s5LabTickers().indexOf(t) !== -1) {
      add({
        kind: "source",
        filterId: "s5-lab",
        label: "S5 lab (higher-risk)",
        cls: "src src-s5",
        title: "On the isolated S5 oversold-quality lab list. This is not mixed into N-pack membership or the Top 5."
      });
    }
    return out;
  }
  function boardChipsOf(s) {
    const chips = [];
    screensOf(s).forEach(function (id) {
      chips.push({ kind: "pass", filterId: id, label: packChipName(id), cls: "", title: "Clears " + packName(id) + "." });
    });
    nearMissesOf(s.ticker).forEach(function (n) {
      const code = n.code || n.name;
      const why = n.why || "failed post-filters. A specific miss reason is not listed.";
      chips.push({
        kind: "near",
        filterId: n.id,
        label: "Near-miss: " + code,
        cls: "near",
        title: "Near-miss: " + code + " — " + why
      });
    });
    hardGatesOf(s.ticker).forEach(function (g) {
      chips.push({
        kind: "hard",
        filterId: "hard-" + g.id,
        label: "Hard gate: " + g.label,
        cls: "hard",
        title: "Hard gate from the " + (provenance().asOf || "latest") + " provenance audit: " + (g.detail || g.label) + "."
      });
    });
    sourceChipsOf(s).forEach(function (c) { chips.push(c); });
    if (!chips.length) {
      chips.push({
        kind: "unknown",
        filterId: "unknown",
        label: "No screen, no source",
        cls: "unknown",
        title: "This name is on the board, but the loaded files do not say which screen or source placed it here. Membership was not invented."
      });
    }
    return chips;
  }
  function chipWrapHtml(chip) {
    const tip = chip.title || "";
    return '<span class="chip-wrap"><button type="button" class="chip ' + esc(chip.cls || "") + '"' + (tip ? ' data-tip="' + esc(tip) + '"' : "") + ' aria-label="' + esc(chip.label + (tip ? ". " + tip : "")) + '">' + esc(chip.label) + "</button></span>";
  }
  function chipsCellHtml(chips, limit) {
    // Source chips are preferred. On the board, cap visible chips so they fit
    // three lines and the +N overflow chip stays visible instead of being clipped.
    const sources = chips.filter(function (c) { return c.kind === "source"; });
    const others = chips.filter(function (c) { return c.kind !== "source"; });
    const preferred = others.slice(0, 2).concat(sources).concat(others.slice(2));
    const maxVisible = limit == null ? preferred.length : 6;
    const shown = preferred.slice(0, maxVisible);
    const rest = preferred.slice(maxVisible);
    const more = rest.length
      ? ' <span class="chip-wrap"><span class="chip more" data-tip="' + esc(rest.map(function (c) { return c.label + (c.title ? " — " + c.title : ""); }).join(" · ")) + '">+' + rest.length + "</span></span>"
      : "";
    return shown.map(chipWrapHtml).join(" ") + more;
  }
  function rowMatchesPack(s, pack) {
    if (!pack || pack === "all") return true;
    if (pack === "s5-lab") return s5LabTickers().indexOf(s.ticker) !== -1;
    if (pack === "near-all") return nearMissesOf(s.ticker).length > 0;
    if (pack === "hard-gate") return isHardGateFail(s.ticker) || hardGatesOf(s.ticker).length > 0;
    if (pack.indexOf("near:") === 0) {
      const id = pack.slice(5);
      return nearMissesOf(s.ticker).some(function (n) { return n.id === id; });
    }
    if (pack.indexOf("src:") === 0) {
      const id = pack.slice(4);
      return sourceChipsOf(s).some(function (c) { return c.filterId === id; });
    }
    return screensOf(s).indexOf(pack) !== -1;
  }
  function shortRefresh(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleString("en-US", { timeZone: "America/Chicago", month: "short", day: "numeric" });
  }
  function hasChannelOrX(s) {
    const srcs = (s.sources || []).some(function (x) { return x.id === "ttf" || x.id === "tsm" || x.id === "ttg"; });
    if (srcs) return true;
    const x = xMentionsOf(s.ticker);
    return Object.keys(x).length > 0;
  }
  function andList(items) {
    if (!items.length) return "";
    if (items.length === 1) return items[0];
    if (items.length === 2) return items[0] + " and " + items[1];
    return items.slice(0, -1).join(", ") + ", and " + items[items.length - 1];
  }
  function countedSourcesOf(s) {
    // Sources that qualify a name for SCREEN + SOURCE, or that count in the BOTH badge.
    // Counted: TTF, TSM, TTG, X @SuperLuckeee, X @itsmichaelluu, Holding, Thesis card.
    // Not counted: S5 lab, the uncaptioned-recap flag, or the TTG caption-gap flag (those are annotations).
    const t = typeof s === "string" ? s : s.ticker;
    const row = typeof s === "string" ? (stockOf(t) || { ticker: t }) : s;
    const out = [];
    const seen = {};
    const add = function (id, label) {
      if (seen[id]) return;
      seen[id] = true;
      out.push({ id: id, label: label });
    };
    (row.sources || []).forEach(function (src) {
      if (src.id === "ttf" || src.id === "tsm" || src.id === "ttg") {
        add(src.id, src.label || src.id.toUpperCase());
      }
    });
    Object.keys(xMentionsOf(t)).sort().forEach(function (acct) {
      add("x-" + acct, "X @" + acct);
    });
    if (HOLD_ORDER.indexOf(t) !== -1) add("holding", "Holding");
    if (thesisTickers().indexOf(t) !== -1) add("thesis", "a thesis card");
    return out;
  }
  function tierOf(s) {
    const nPass = screensOf(s).length;
    const srcs = countedSourcesOf(s);
    const nSrc = srcs.length;
    if (nPass && nSrc) {
      const y = andList(srcs.map(function (x) { return x.label; }));
      return {
        key: "both",
        label: "BOTH · " + nPass + " screen" + (nPass === 1 ? "" : "s") + " · " + nSrc + " source" + (nSrc === 1 ? "" : "s"),
        hint: "Passes " + nPass + " screen" + (nPass === 1 ? "" : "s") + " and is mentioned by " + y,
        cls: "tier-both",
        nPass: nPass,
        nSrc: nSrc
      };
    }
    if (nPass) return { key: "pass", label: "PASS", hint: "Passes " + nPass + " screen" + (nPass === 1 ? "" : "s"), cls: "tier-pass", nPass: nPass };
    if (hasChannelOrX(s) || nSrc) return { key: "sourced", label: "SOURCED", hint: "No screen pass; mentioned by a TTG, TTF, TSM, X, holding, or thesis source", cls: "tier-sourced", nPass: 0, nSrc: nSrc };
    if (isHardGateFail(s.ticker)) {
      const g = hardGatesOf(s.ticker).map(function (x) { return x.label; }).join("; ");
      return { key: "hard", label: "HARD-GATE FAIL", hint: g || "Fails a hard gate (dilution, negative FCF, D/E>2, F-score ≤ 3, broken chart, or volume < 200k)", cls: "tier-hard", nPass: 0 };
    }
    const nears = nearMissesOf(s.ticker);
    if (nears.length) return { key: "near", label: "NEAR MISS", hint: nears[0].why || "In a screen’s near-miss list", cls: "tier-near", nPass: 0 };
    return { key: "unscreened", label: "UNSCREENED", hint: "No screen, no source", cls: "tier-unscreened", nPass: 0 };
  }
  function tierRank(key) {
    const r = { both: 0, pass: 1, sourced: 2, near: 3, hard: 4, unscreened: 5 };
    return r[key] != null ? r[key] : 9;
  }
  function whyHereLine(s) {
    const parts = [];
    const passes = screensOf(s);
    const srcs = countedSourcesOf(s);
    if (passes.length && srcs.length) {
      parts.push("Passes " + passes.length + " screen" + (passes.length === 1 ? "" : "s") + " and is mentioned by " + andList(srcs.map(function (x) { return x.label; })) + " (" + passes.map(packChipName).join(", ") + ")");
    } else if (passes.length) {
      parts.push("Passes " + passes.map(packChipName).join(", "));
    }
    const nears = nearMissesOf(s.ticker);
    if (nears.length && !passes.length) {
      parts.push("Near-miss: " + nears.map(function (n) {
        return (n.code || n.name) + " — " + (n.why || "failed post-filters");
      }).join("; "));
    }
    hardGatesOf(s.ticker).forEach(function (g) { parts.push("hard gate: " + g.label); });
    (s.sources || []).forEach(function (src) {
      if (src.id !== "ttf" && src.id !== "tsm" && src.id !== "ttg") return;
      const name = src.label || src.id.toUpperCase();
      const phrase = channelFreshPhrase(src.id, name);
      if (passes.length && srcs.length) parts.push(phrase);
      else parts.push("mentioned by " + phrase);
    });
    const P = provenance();
    if ((P.ttgCaptionGapMembership || []).indexOf(s.ticker) !== -1) {
      parts.push("from uncaptioned recap (title/description only)");
    }
    const mentions = xMentionsOf(s.ticker);
    Object.keys(mentions).sort().forEach(function (acct) {
      if (passes.length && srcs.length) return;
      parts.push("mentioned by X @" + acct);
    });
    if (thesisTickers().indexOf(s.ticker) !== -1 && !(passes.length && srcs.length)) {
      parts.push("has a thesis card");
    }
    if (HOLD_ORDER.indexOf(s.ticker) !== -1 && !(passes.length && srcs.length)) {
      parts.push("is a holding");
    }
    if (!parts.length) return "No screen, no source.";
    let line = parts[0].charAt(0).toUpperCase() + parts[0].slice(1);
    if (parts.length > 1) line += "; " + parts.slice(1).join("; ");
    if (line.charAt(line.length - 1) !== ".") line += ".";
    return line;
  }
  function rowMatchesTier(s, mode) {
    const key = (s._tier && s._tier.key) || tierOf(s).key;
    if (!mode || mode === "all") return true;
    if (mode === "pass-sourced") return key === "both" || key === "pass" || key === "sourced";
    return key === mode;
  }
  function tierBadgeHtml(tier) {
    const count = tier.key === "pass" && tier.nPass ? '<span class="tier-n">' + tier.nPass + "</span>" : "";
    return '<span class="tier ' + esc(tier.cls) + '" title="' + esc(tier.hint || tier.label) + '">' + esc(tier.label) + count + "</span>";
  }
  function badgesOf(t) {


    const out = [];
    nPacks().forEach((p) => {
      const b = (p.badges && p.badges[t]) || [];
      b.forEach((x) => { if (out.indexOf(x) === -1) out.push(x); });
      if ((p.s1Overlay || []).indexOf(t) !== -1 && out.indexOf("SEPA / pullback setup") === -1) out.push("SEPA / pullback setup");
    });
    if (s5LabTickers().indexOf(t) !== -1) out.push("S5 lab (higher-risk)");
    return out;
  }
  function packName(id) {
    const p = ((window.WATCHLIST || {}).packs || []).find((x) => x.id === id);
    if (p) return SHORT_PACK[p.name] || p.name;
    const a = addPacks().find((x) => x.id === id);
    if (a) return SHORT_PACK[a.name] || a.name;
    const n = nPackOf(id);
    if (n) return (n.code ? n.code + " " : "") + n.name;
    if (id === "s5-lab") return "S5 lab (higher-risk)";
    return id.replace(/-/g, " ");
  }
  function humanizeRule(s) {
    return String(s)
      .replace(/price>SMA50/g, "price is not above the 50-day average")
      .replace(/price>SMA200/g, "price is not above the 200-day average")
      .replace(/close>SMA50/g, "the close is not above the 50-day average")
      .replace(/entry:\s*/g, "entry rule: ")
      .replace(/broken chart/gi, "the chart rule is marked broken");
  }
  function holdingDecisions() {
    const data = window.HOLDINGS_COCKPIT;
    const out = {};
    if (!data || !data.holdings) return out;
    const bars = (data.replacement_bar_2x && data.replacement_bar_2x.by_holding) || {};
    HOLD_ORDER.filter((t) => data.holdings[t]).forEach((t) => {
      out[t] = decisionOf(t, data.holdings[t], bars[t]);
    });
    return out;
  }
  function decisionOf(ticker, h, bar) {
    const swap = h.swap_line || {};
    const comp = h.composite || {};
    const above = swap.status === "above line";
    const passes = h.rules_verdict === "passes all";
    const score = comp.score, enter = comp.enter, exit = comp.exit;
    const why = [];
    if (bar && Array.isArray(bar.clears) && bar.clears.length) {
      return { key: "swap", title: "Swap", why: "A replacement name clears the 2x growth-and-quality bar. That is a research screen, not a trade ticket." };
    }
    if (above && passes && score != null && enter != null && score >= enter) {
      why.push("Last complete close is above the swap line (the higher of the 50-day and 200-day averages).");
      why.push("The name passes every listed gate and pack rule.");
      why.push("Combined score " + score + " is at or above the enter line (" + enter + ").");
      return { key: "add", title: "Add", why: why.join(" ") };
    }
    if (!above) why.push("Last complete close is " + (swap.close_vs_line_pct != null ? Math.abs(swap.close_vs_line_pct) + "% " : "") + "below the swap line (" + money(swap.level) + ", " + (swap.binding_average || "the higher average") + ").");
    if (!passes) {
      const fails = [].concat(h.gates_failed || [], h.pack_rules_failed || []);
      why.push(fails.length ? ("Fails: " + fails.map(humanizeRule).join("; ") + ".") : "Not every listed rule passes.");
    }
    if (score != null && exit != null && score < exit) why.push("Combined score " + score + " is below the exit line (" + exit + ").");
    else if (score != null && enter != null && score < enter) why.push("Combined score " + score + " is between the exit line (" + exit + ") and the enter line (" + enter + ") — the hold band, not a new-add band.");
    if (!why.length) why.push("The add tests are not all clear, so the honest label is wait.");
    return { key: "wait", title: "Wait", why: why.join(" ") };
  }

  function renderChrome() {
    const F = window.FRESHNESS || {};
    const S = window.SCORES || {};
    const W = window.WATCHLIST || {};
    const stamp = document.getElementById("head-stamp");
    if (stamp) {
      stamp.innerHTML = "As of <strong>" + esc(F.dataAsOfLabel || fmtCT(W.updatedAt || F.quotesAt)) + "</strong>";
    }
    const line = document.getElementById("fresh-line");
    if (line) {
      const bits = [];
      bits.push("Quotes as of " + (F.dataAsOfLabel || fmtCT(W.updatedAt)) + ".");
      if (S.generatedAt) bits.push("Combined scores baked " + fmtCT(S.generatedAt) + ".");
      if (F.unquotedTickers && F.unquotedTickers.length) bits.push(F.unquotedTickers.join(" and ") + " have no quote (not invented).");
      if (F.stale) bits.push("Some secondary research is stale and is labeled where it appears.");
      line.textContent = bits.join(" ");
    }
    const ev = document.getElementById("event-chips");
    if (ev) ev.innerHTML = state.view === "today" ? "" : eventChips();
    const moreViews = { validation: 1, exits: 1, books: 1, gate: 1, market: 1, earnings: 1, trends: 1 };
    document.querySelectorAll("nav.tabs a").forEach((a) => {
      const nav = a.getAttribute("data-nav");
      const on = (state.view === "stock") ? false : (moreViews[state.view] ? nav === "more" : nav === state.view);
      a.classList.toggle("is-on", on);
    });
  }
  function eventChips() {
    const bits = [];
    const R = window.CRDO_RESULTS;
    if (R) bits.push("<strong>CRDO</strong> reported " + esc(shortDate(R.reported)) + " — revenue $540.2M, +101.5% y/y; EPS $" + esc(R.consensus.epsRep) + " vs $" + esc(R.consensus.epsEst) + " est. <a href=\"#/stock/CRDO\">Results →</a>");
    const H = window.HOLDINGS_COCKPIT;
    const mu = H && H.holdings && H.holdings.MU && H.holdings.MU.earnings;
    const d = mu ? daysUntil(mu.date) : null;
    if (mu && mu.date && d != null && d >= 0) bits.push("<strong>MU</strong> reports " + esc(shortDate(mu.date)) + " after the close (" + d + " days" + (mu.confirmed ? ", IR-confirmed" : "") + ")");
    if (!bits.length) return "";
    return '<div class="event slim"><span class="dot" aria-hidden="true"></span><span>' + bits.join(" · ") + ' · <a href="#/earnings">Earnings calendar</a></span></div>';
  }

  // ---------- Dec 2 upgrades: setups, what changed, holdings strip, decisions, shortlist, earnings, fit, options rigor ----------
  function ttgHasGaps() {
    const cr = channelRefresh();
    return !!(cr.ttg && cr.ttg !== "ok");
  }
  function setupOf(t) {
    const S = window.SETUPS && window.SETUPS.tickers && window.SETUPS.tickers[t];
    if (!S || S.sma20 == null || S.close == null) return { entry: "n/a", invalid: "n/a", S: null };
    const entry = S.close >= S.sma20
      ? (money(S.sma20) + "–" + money(S.close) + " (20-day avg to last close)")
      : ("a daily close back above " + money(S.sma20) + " (20-day avg)");
    const invalid = S.sma50 != null && S.close >= S.sma50
      ? ("daily close below " + money(S.sma50) + " (50-day avg)")
      : (S.lo20 != null ? ("daily close below " + money(S.lo20) + " (20-day low)") : "n/a");
    return { entry: entry, invalid: invalid, S: S };
  }
  function changesOf(t) {
    const C = window.SITE_CHANGES || {};
    const hit = function (arr) { return (arr || []).find(function (x) { return x.t === t; }); };
    return { up: hit(C.crossUp), down: hit(C.crossDown), added: hit(C.added), move: hit(C.tierMoves), src: hit(C.newSources) };
  }
  function upcomingEarnOf(t) {
    const E = window.EARNINGS_CAL || {};
    return (E.upcoming || []).find(function (r) { return r.t === t; }) || null;
  }
  // Read-only export of the board as the page classifies it (used by build_trends.py via a headless page; not shown to users).
  window.__bbpRows = function () {
    return boardRows().map(function (s) {
      return { t: s.ticker, name: s.name || "", tier: s._tier.key, score: s._score, decide: decideOf(s), price: s.price, changePct: s.changePct,
        screens: (s._screens || []).map(function (id) { return { id: id, name: packChipName(id) }; }), sources: countedSourcesOf(s).map(function (x) { return x.id; }) };
    });
  };
  // ---------- Market read (trends) ----------
  function trendsDoc() { return window.TRENDS || null; }
  function tierPill(key) {
    const L = { both: "BOTH", pass: "PASS", sourced: "SOURCED", near: "NEAR" };
    return '<span class="tier tier-' + esc(key) + '">' + esc(L[key] || key) + "</span>";
  }
  function exChips(list, withScore) {
    return (list || []).map(function (e) {
      return '<a class="ex" href="#/stock/' + encodeURIComponent(e.t) + '" title="' + esc(e.name || "") + '">' + tierPill(e.tier) + " " + esc(e.t) + (withScore && e.score != null ? ' <span class="ex-s">' + esc(e.score) + "</span>" : "") + "</a>";
    }).join("");
  }
  function pctTxt(x) { return x == null ? "n/a" : (x >= 10 ? Math.round(x) : x.toFixed(1)) + "%"; }
  function flagTxt(c) {
    const f = c.flags || {}; const out = [];
    const nm = { board: "the default board", screened: "names that clear a screen", act: "the Act today tab" };
    Object.keys(f).forEach(function (k) { out.push((f[k] === "over" ? "Over-represented on " : "Leaning high on ") + nm[k]); });
    return out.length ? out : ["Large group, close to its normal share"];
  }
  function trendsTodayCard() {
    const T = trendsDoc();
    if (!T) return "";
    const head = (T.headline || []);
    const first = head.slice(0, 2).map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("");
    const rest = head.slice(2).map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("");
    const chips = (T.clusters || []).map(function (c) {
      return '<a class="mr-chip" href="#/trends"><b>' + esc(c.theme) + "</b> <span>" + c.n + " names · " + (c.ratio != null ? c.ratio + "× normal" : "") + (c.flags && c.flags.act ? " · " + c.actN + " of " + c.actN2 + " Act today" : "") + "</span></a>";
    }).join("");
    return '<section class="card mr-card" aria-label="Market read"><div class="mr-hd"><h2 class="sec-h">Market read: what the board is telling us</h2><a href="#/trends">Full read →</a></div>' +
      '<p class="why">' + esc(T.generatedLabel) + " · compares the board with all US-listed stocks above $300M" + (T.since ? "" : " · first edition") + "</p>" +
      "<ul class=\"mr-list\">" + first + "</ul>" +
      (rest ? '<details class="mr-more"><summary>' + head.slice(2).length + " more points and the top clusters</summary><ul class=\"mr-list\">" + rest + '</ul><div class="mr-chips">' + chips + "</div></details>" : '<div class="mr-chips">' + chips + "</div>") +
      "</section>";
  }
  function renderTrends() {
    const T = trendsDoc();
    if (!T) return '<a class="back" href="#/today">← Today</a><h1>Market read</h1><p class="lede">The trends file is not loaded. Nothing is shown rather than guessed.</p>';
    const link = function (u, t) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(t) + "</a>"; };
    const cards = (T.clusters || []).map(function (c) {
      const tiers = c.tiers || {};
      const stat = '<div class="mr-stat"><div class="mr-big">' + c.n + ' <small>of ' + c.boardN + " names</small></div><div>" + pctTxt(c.share) + " of the board vs " + pctTxt(c.base) + " normal (" + (c.ratio != null ? c.ratio + "×" : "n/a") + ")</div></div>" +
        (c.flags && c.flags.act ? '<div class="mr-stat"><div class="mr-big">' + c.actN + ' <small>of ' + c.actN2 + " Act today</small></div><div>" + pctTxt(c.actThemeShare) + " vs " + pctTxt(c.actBase) + " normal (" + (c.actRatio != null ? c.actRatio + "×" : "n/a") + ")</div></div>" : "") +
        '<div class="mr-stat"><div class="mr-big">' + (c.screenedN || 0) + ' <small>clear a screen</small></div><div>' + pctTxt(c.screenedShare) + " of screen-passers" + (c.screenedRatio != null ? " (" + c.screenedRatio + "×)" : "") + "</div></div>";
      const mix = ["both", "pass", "sourced"].filter(function (k) { return tiers[k]; }).map(function (k) { return tiers[k] + " " + ({ both: "Screen + source", pass: "Pass", sourced: "Sourced" })[k]; }).join(" · ");
      const drivers = [];
      if (c.screens && c.screens.length) drivers.push("<li><b>Screens:</b> " + c.screens.slice(0, 3).map(function (s) { return esc(s.name) + " (" + s.n + " of " + s.of + ")"; }).join(", ") + ".</li>");
      if (c.sources && c.sources.length) drivers.push("<li><b>Sources naming them:</b> " + c.sources.slice(0, 4).map(function (s) { return esc(s.name) + " (" + s.n + ")"; }).join(", ") + ".</li>");
      if (c.raw) drivers.push("<li><b>Before the tier rules:</b> " + c.raw.n + " of " + c.raw.of + " names in today’s raw Finviz screen output (" + pctTxt(c.raw.share) + "). Most from " + c.raw.packs.slice(0, 2).map(function (p) { return esc(p.name) + " (" + p.n + " of " + p.of + ")"; }).join(" and ") + ".</li>");
      if (c.industries && c.industries.length) drivers.push("<li><b>Sub-industries:</b> " + c.industries.slice(0, 3).map(function (i) { return esc(i.name.replace(/^Biotechnology: /, "")) + " (" + i.n + ")"; }).join(", ") + ".</li>");
      const news = (c.news || []).map(function (n) {
        const old = n.ageDays != null && n.ageDays > 14;
        return "<li>" + link(n.url, n.title) + ' <span class="why">— ' + esc(n.source) + ", " + esc(shortDate(n.date)) + (old ? " (older than 14 days)" : "") + "</span><br>" + esc(n.note || "") + "</li>";
      }).join("");
      const autoN = (c.autoNews || []).map(function (n) { return "<li><b>" + esc(n.t) + ":</b> " + link(n.url, n.title) + ' <span class="why">— ' + esc(shortDate(n.date)) + "</span></li>"; }).join("");
      const watch = (c.watch || []).map(function (w) { return "<li>" + esc(w.text) + ' <span class="why">— ' + link(w.url, w.source) + ", " + esc(shortDate(w.date)) + "</span></li>"; }).join("");
      const soon = (c.reportingSoon || []).length ? "<li>Board names in this cluster reporting in the next two weeks: " + c.reportingSoon.map(function (r) { return '<a href="#/stock/' + r.t + '">' + esc(r.t) + "</a> " + esc(shortDate(r.date)); }).join(", ") + ' (<a href="#/earnings">calendar</a>).</li>' : "";
      const pead = (c.peadRecent || []).length ? "<li>Recent big earnings beats (15%+) in this cluster: " + c.peadRecent.map(function (t) { return '<a href="#/stock/' + t + '">' + esc(t) + "</a>"; }).join(", ") + ".</li>" : "";
      const delta = c.delta ? '<p class="why">Since ' + esc(T.since ? T.since.prevLabel : "the last run") + ": " + c.delta.nFrom + " → " + c.delta.nTo + " names, share " + c.delta.from + "% → " + c.delta.to + "% (" + (c.delta.delta >= 0 ? "+" : "") + c.delta.delta + " pts).</p>" : "";
      return '<article class="card mr-cluster"><h3>' + esc(c.theme) + "</h3>" +
        '<div class="mr-flags">' + flagTxt(c).map(function (f) { return '<span class="chip ' + (/Over/.test(f) ? "add" : "wait") + '">' + esc(f) + "</span>"; }).join("") + "</div>" +
        '<div class="mr-stats">' + stat + "</div><p class=\"why\">Mix: " + esc(mix) + ".</p>" +
        '<h4 class="rigor-h">Names</h4><div class="mr-ex">' + exChips(c.examples, true) + "</div>" +
        (c.flags && c.flags.act && (c.actExamples || []).length ? '<p class="why">On the Act today tab:</p><div class="mr-ex">' + exChips(c.actExamples, true) + "</div>" : "") +
        '<h4 class="rigor-h">What puts them on the board</h4><ul>' + drivers.join("") + "</ul>" + delta +
        '<h4 class="rigor-h">News that may be carrying it</h4>' +
        (news ? "<ul>" + news + "</ul>" : '<p class="miss">No clear catalyst found.</p>') +
        (autoN ? '<details class="mr-more"><summary>Headlines on member names (last 3 days)</summary><ul>' + autoN + "</ul></details>" : "") +
        '<h4 class="rigor-h">What to watch</h4>' + ((watch || soon || pead) ? "<ul>" + watch + soon + pead + "</ul>" : '<p class="miss">Nothing scheduled in the loaded files.</p>') + "</article>";
    }).join("");
    // all themes: share of the board vs normal
    const th = (T.cuts.board && T.cuts.board.themes) || {};
    const base = (T.baseline && T.baseline.shares) || {};
    const names = Object.keys(Object.assign({}, base, th)).filter(function (k) { return k !== "Other"; });
    const maxv = Math.max.apply(null, names.map(function (k) { return Math.max((th[k] && th[k].share) || 0, base[k] || 0); }).concat([1]));
    const bars = names.sort(function (a, b) { return ((th[b] && th[b].share) || 0) - ((th[a] && th[a].share) || 0); }).map(function (k) {
      const s = (th[k] && th[k].share) || 0, b = base[k] || 0, a = T.cuts.act && T.cuts.act.themes[k];
      return '<div class="bar-row"><div class="bar-l">' + esc(k) + '</div><div class="bar-t"><span class="bar bd" style="width:' + (s / maxv * 100).toFixed(1) + '%"></span><span class="bar bs" style="width:' + (b / maxv * 100).toFixed(1) + '%"></span></div><div class="bar-v">' + pctTxt(s) + " vs " + pctTxt(b) + (a ? ' · Act ' + a.n : "") + "</div></div>";
    }).join("");
    let since = '<p class="miss">First edition: no earlier snapshot to compare with.</p>';
    if (T.since) {
      const S = T.since;
      const li = function (arr, ex) { return arr.length ? arr.slice(0, 6).map(function (x) { return esc(x[0]) + " " + x[1] + (ex && ex[x[0]] ? " (" + ex[x[0]].map(function (t) { return '<a href="#/stock/' + t + '">' + esc(t) + "</a>"; }).join(", ") + ")" : ""); }).join("; ") : "none"; };
      since = '<p class="why">Compared with ' + esc(S.prevLabel) + (S.reconstructed ? " (tiers rebuilt from the saved site; the Act today tab did not exist then)" : "") + ". Default board " + S.prevBoardN + " → " + S.boardN + " names.</p><ul>" +
        "<li><b>Biggest share moves:</b> " + S.shareShifts.slice(0, 4).map(function (x) { return esc(x.theme) + " " + (x.delta >= 0 ? "+" : "") + x.delta + " pts (" + x.from + "% → " + x.to + "%)"; }).join("; ") + ".</li>" +
        "<li><b>New on the board, by theme:</b> " + li(S.newByTheme, S.newExamples) + ".</li>" +
        "<li><b>Left the board, by theme:</b> " + li(S.goneByTheme) + ".</li>" +
        "<li><b>Moved up a tier, by theme:</b> " + li(S.tierUpByTheme, S.tierUpExamples) + ".</li>" +
        "<li><b>Moved down a tier, by theme:</b> " + li(S.tierDownByTheme) + ".</li></ul>";
    }
    return '<a class="back" href="#/today">← Today</a><p class="kicker">Research only · not investment advice</p><h1>Market read</h1>' +
      '<p class="lede">' + esc(T.generatedLabel) + ". Board data as of " + esc(fmtCT(T.boardAsOf)) + ". Counts are computed from today’s board; news is researched and linked, never invented. It reads as context, not proof of cause.</p>" +
      '<section class="card mr-head"><h2 class="sec-h">What the board is telling us</h2><ul class="mr-list">' + (T.headline || []).map(function (b) { return "<li>" + esc(b) + "</li>"; }).join("") + "</ul></section>" +
      '<h2 class="sec-h">Top clusters</h2><div class="mr-grid">' + cards + "</div>" +
      '<h2 class="sec-h">Every theme: share of the default board vs normal</h2><p class="why">Dark bar = this board, light bar = all US-listed stocks above $300M. Numbers are the share and the Act today count.</p><div class="bars">' + bars + "</div>" +
      '<h2 class="sec-h">Since the last refresh</h2>' + since +
      '<details class="mr-more"><summary>How this is measured</summary><p>' + esc(T.method) + "</p><p>Normal = " + esc(T.baseline.label) + ", " + T.baseline.n + " names, fetched " + esc(fmtCT(T.baseline.fetched)) + ".</p><p>" + esc(T.newsNote || "") + "</p></details>";
  }

  function whyNowOf(s) {
    const bits = [];
    const srcs = countedSourcesOf(s).map(function (x) { return x.label; });
    const n = s._screens.length;
    if (n) bits.push("Clears " + n + " screen" + (n === 1 ? "" : "s"));
    if (srcs.length) bits.push((n ? "and " : "") + "mentioned by " + andList(srcs.slice(0, 2)) + (srcs.length > 2 ? " and " + (srcs.length - 2) + " more" : ""));
    const ch = changesOf(s.ticker);
    const extra = [];
    if (ch.up) extra.push("crossed the 72 enter line today (" + ch.up.from + " → " + ch.up.to + ")");
    else if (ch.added) extra.push("new on the board today");
    else if (ch.move && tierRank(ch.move.toKey) < tierRank(ch.move.fromKey)) extra.push("moved up from " + ch.move.from);
    if (ch.src) extra.push("new " + ch.src.src + " mention");
    const e = upcomingEarnOf(s.ticker);
    if (e) extra.push("reports " + weekdayDate(e.date) + (e.estimate ? " (vendor date)" : ""));
    return bits.join(" ") + (extra.length ? "; " + extra.join("; ") : "") + ".";
  }
  function bestSetups() {
    const dec = holdingDecisions();
    return boardRows().filter(function (s) { return s._score != null && s.price != null && (s._tier.key === "both" || s._tier.key === "pass"); })
      .sort(function (a, b) { return tierRank(a._tier.key) - tierRank(b._tier.key) || b._score - a._score || a.ticker.localeCompare(b.ticker); })
      .slice(0, 5).map(function (s) { return Object.assign(s, { _gate: gateOf(s.ticker), _hold: dec[s.ticker] }); });
  }
  // shortlist (this device only)
  const SL_KEY = "bbp-shortlist-v1";
  function shortlist() {
    try { const v = JSON.parse(localStorage.getItem(SL_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function toggleShort(t) {
    const l = shortlist(); const i = l.indexOf(t);
    if (i === -1) l.push(t); else l.splice(i, 1);
    try { localStorage.setItem(SL_KEY, JSON.stringify(l)); } catch (e) {}
    return i === -1;
  }
  function starHtml(t) {
    const on = shortlist().indexOf(t) !== -1;
    return '<button type="button" class="star' + (on ? " is-on" : "") + '" data-star="' + esc(t) + '" aria-pressed="' + (on ? "true" : "false") + '" title="' + (on ? "Remove from my list (saved on this device)" : "Add to my list (saved on this device)") + '">' + (on ? "★" : "☆") + "</button>";
  }
  if (!window.__starBound) {
    window.__starBound = true;
    document.addEventListener("click", function (e) {
      const b = e.target.closest && e.target.closest("button[data-star]");
      if (!b) return;
      e.preventDefault(); e.stopPropagation();
      const t = b.getAttribute("data-star");
      const on = toggleShort(t);
      document.querySelectorAll('button[data-star="' + t + '"]').forEach(function (x) {
        x.classList.toggle("is-on", on); x.setAttribute("aria-pressed", on ? "true" : "false"); x.textContent = on ? "★" : "☆";
      });
      if ((state.view === "today" || state.view === "lists") && state.boardDecide === "mine") refreshTodayBoard();
    }, true);
  }
  // Act today / Watch / Ignore
  function decideOf(s) {
    const dec = holdingDecisions()[s.ticker];
    if (dec) return dec.key === "add" ? "act" : "watch";
    const k = s._tier.key;
    if (k === "hard" || k === "unscreened") return "ignore";
    const hasSrc = k === "both" || k === "sourced";
    if (!hasSrc && s._score != null && s._score < 68) return "ignore";
    if ((k === "both" || k === "pass") && hardGatesOf(s.ticker).length) return "watch"; // Dec 3: a screen pass with a hard gate (negative FCF, broken chart, ...) is never Act
    if ((k === "both" || k === "pass") && s._score != null && s._score >= 72 && s.price != null) return "act";
    return "watch";
  }
  const DECIDE_RULES = {
    act: "Act today = Screen + source or Pass, combined score at or above the 72 enter line, and a live quote. A holding goes here only when the cockpit says Add. This is a research shortlist, not a buy order.",
    watch: "Watch = everything that is not Act today or Ignore: screened names between the 68 exit and 72 enter lines, every Sourced name (a counted source keeps it in view even with a low score), near misses at 68 or above, names with no quote or score yet, and holdings in Wait or Swap.",
    ignore: "Ignore = hard-gate fails, names with no screen and no source, and Pass or near-miss names with no counted source scored below the 68 exit line.",
    mine: "My list = names you starred. It is saved in this browser on this device only (no account). Clearing site data removes it.",
    all: "All = the usual board view, filtered by the trust-tier pills below."
  };
  function holdingsStrip() {
    const H = (window.HOLDINGS_COCKPIT && window.HOLDINGS_COCKPIT.holdings) || {};
    const dec = holdingDecisions();
    const R = window.CRDO_RESULTS;
    const cells = HOLD_ORDER.map(function (t) {
      const h = H[t] || {};
      const s = stockOf(t) || {};
      const e = h.earnings || {};
      let earn;
      const d = daysUntil(e.date);
      if (e.date && d != null && d < 0) {
        const nxt = (R && R.ticker === t && R.nextEarnings && R.nextEarnings.date) || (e.vendor_cross_check && e.vendor_cross_check.date);
        earn = "Reported " + weekdayDate(e.date) + (nxt ? " · next ~" + shortDate(nxt) + " (vendor est.)" : "");
      } else if (e.date) {
        earn = "Reports " + shortDate(e.date) + " · " + (d === 0 ? "today" : d + " day" + (d === 1 ? "" : "s")) + (e.confirmed ? " (IR-confirmed)" : " (vendor est.)");
      } else earn = "Next earnings n/a";
      const sw = h.swap_line || {};
      const swTxt = sw.close_vs_line_pct != null ? ((sw.close_vs_line_pct >= 0 ? "+" : "") + sw.close_vs_line_pct + "% vs swap line " + money(sw.level)) : "Swap line n/a";
      const dk = dec[t] ? dec[t].key : null;
      return '<div class="hs-cell"><div class="hs-top"><a class="tkr" href="#/stock/' + t + '">' + t + "</a>" +
        (dec[t] ? '<span class="chip ' + (dk === "add" ? "add" : dk === "wait" ? "wait" : "") + '">' + esc(dec[t].title) + "</span>" : "") + "</div>" +
        '<div class="hs-px">' + (s.price != null ? money(s.price) + (s.changePct != null ? ' <span class="chg ' + numCls(s.changePct) + '">' + pct(s.changePct) + "</span>" : "") : '<span class="miss">Quote missing</span>') + "</div>" +
        '<div class="hs-earn' + (d != null && d >= 0 && d <= 14 ? " soon" : "") + '">' + esc(earn) + "</div>" +
        '<div class="hs-sw">' + esc(swTxt) + "</div></div>";
    }).join("");
    const whys = HOLD_ORDER.filter(function (t) { return dec[t]; }).map(function (t) { return "<li><strong>" + t + " · " + esc(dec[t].title) + ".</strong> " + esc(dec[t].why) + "</li>"; }).join("");
    const semis = (window.HOLDINGS_COCKPIT && window.HOLDINGS_COCKPIT.semis_concentration && window.HOLDINGS_COCKPIT.semis_concentration.marked_to_last_close) || {};
    return '<section class="hold-strip" aria-label="Holdings health"><div class="hs-hd"><h2>Holdings health</h2><span class="hs-links"><a href="#/earnings">Earnings calendar</a> · <a href="#/holdings">Full cockpit</a></span></div>' +
      '<div class="hs-grid">' + cells + "</div>" +
      '<details class="hs-why"><summary>Why these calls' + (semis.semis_pct_of_known != null ? " · semis are " + esc(semis.semis_pct_of_known) + "% of known dollars" : "") + "</summary><ul>" + whys + "</ul>" +
      '<p class="why">Earnings dates: MU from Micron IR (Nov 19 release); CRDO reported Dec 1 per Credo IR; SEZL, PLTR and CRDO’s next date are Yahoo Finance vendor estimates. Swap line = higher of the 50- and 200-day averages on the Dec 1 close.</p></details></section>';
  }
  function shortDate(iso) {
    const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return "n/a";
    const mo = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][+m[2] - 1];
    return mo + " " + (+m[3]) + (m[1] !== "2026" ? ", " + m[1] : "");
  }
  function setupsHero() {
    const rows = bestSetups();
    const cards = rows.map(function (s, i) {
      const su = setupOf(s.ticker);
      const holdChip = s._hold ? '<span class="chip ' + (s._hold.key === "add" ? "add" : s._hold.key === "wait" ? "wait" : "") + '">Holding · ' + esc(s._hold.title) + "</span>" : "";
      return '<article class="card setup-card"><div class="card-hd"><span class="tkr"><span class="rank">' + (i + 1) + '</span><a href="#/stock/' + encodeURIComponent(s.ticker) + '">' + esc(s.ticker) + "</a></span>" + starHtml(s.ticker) + "</div>" +
        '<div class="setup-meta">' + tierBadgeHtml(s._tier) + '<span class="score"><b>' + esc(s._score) + "</b></span>" + holdChip + "</div>" +
        '<div class="name">' + esc(s.name || "") + "</div><div>" +
        '<span class="px">' + money(s.price) + "</span>" + (s.changePct != null ? '<span class="chg ' + numCls(s.changePct) + '">' + pct(s.changePct) + "</span>" : "") + "</div>" +
        '<p class="why"><b>Why now:</b> ' + esc(whyNowOf(s)) + "</p>" +
        '<dl class="setup-dl"><dt>Entry zone</dt><dd>' + esc(su.entry) + "</dd><dt>Invalidation</dt><dd>" + esc(su.invalid) + "</dd></dl></article>";
    }).join("");
    const SU = window.SETUPS || {};
    return '<section aria-label="Today\'s 5 best setups"><h2 class="sec-h">Today’s 5 best setups</h2>' +
      '<p class="lede">Ranked by trust tier first (Screen + source, then Pass), then combined score. Names without a live quote are skipped. Entry and invalidation are a rule of thumb from daily bars through the ' + esc(shortDate(SU.lastCompleteClose)) + " close: entry near the 20-day average, invalidated by a daily close under the 50-day. Research only, not trade instructions.</p>" +
      '<div class="cards setup-cards">' + (cards || '<p class="miss">No name has both a tier and a live quote.</p>') + "</div></section>";
  }
  function whatChangedCard() {
    const C = window.SITE_CHANGES;
    if (!C) return '<section class="card changed"><h2 class="sec-h">What changed since the last refresh</h2><p class="miss">The change file is not loaded, so nothing is listed.</p></section>';
    const tl = function (arr, fn, cap) {
      if (!arr || !arr.length) return '<span class="miss">None.</span>';
      const shown = arr.slice(0, cap || 12).map(fn).join(", ");
      return shown + (arr.length > (cap || 12) ? " … and " + (arr.length - (cap || 12)) + " more" : "");
    };
    const lk = function (t) { return '<a href="#/stock/' + encodeURIComponent(t) + '">' + esc(t) + "</a>"; };
    const groupReasons = function (arr) {
      const g = {};
      (arr || []).forEach(function (x) { (g[x.reason] = g[x.reason] || []).push(x.t); });
      return Object.keys(g).map(function (r) { return "<li><b>" + g[r].length + "</b> — " + esc(r) + ": " + g[r].slice(0, 14).map(lk).join(", ") + (g[r].length > 14 ? " … +" + (g[r].length - 14) : "") + "</li>"; }).join("");
    };
    const ups = (C.tierMoves || []).filter(function (m) { return tierRank(m.toKey) < tierRank(m.fromKey); });
    const downs = (C.tierMoves || []).filter(function (m) { return tierRank(m.toKey) > tierRank(m.fromKey); });
    const sum = [
      (C.added || []).length + " new", (C.dropped || []).length + " dropped", ups.length + " moved up a tier", downs.length + " moved down",
      (C.crossUp || []).length + " crossed above 72", (C.crossDown || []).length + " fell below 68", (C.newSources || []).length + " new source mentions"
    ].join(" · ");
    return '<section class="card changed" aria-label="What changed"><h2 class="sec-h">What changed since the last refresh</h2>' +
      '<p class="why">' + esc(C.label || "") + "</p><p class=\"chg-sum\">" + esc(sum) + "</p>" +
      '<details><summary>New names (' + (C.added || []).length + ")</summary><ul>" + groupReasons(C.added) + "</ul></details>" +
      '<details><summary>Dropped names (' + (C.dropped || []).length + ")</summary><ul>" + groupReasons(C.dropped) + "</ul></details>" +
      '<details><summary>Tier moves (' + (C.tierMoves || []).length + ")</summary><p><b>Up:</b> " + tl(ups, function (m) { return lk(m.t) + " (" + esc(m.from) + " → " + esc(m.to) + ")"; }, 20) + "</p><p><b>Down:</b> " + tl(downs, function (m) { return lk(m.t) + " (" + esc(m.from) + " → " + esc(m.to) + ")"; }, 20) + "</p></details>" +
      '<details><summary>Score line crosses (' + ((C.crossUp || []).length + (C.crossDown || []).length) + ")</summary><p><b>Crossed above the 72 enter line:</b> " + tl(C.crossUp, function (m) { return lk(m.t) + " " + m.from + "→" + m.to; }, 30) + "</p><p><b>Fell below the 68 exit line:</b> " + tl(C.crossDown, function (m) { return lk(m.t) + " " + m.from + "→" + m.to; }, 30) + "</p></details>" +
      '<details><summary>New source mentions (' + (C.newSources || []).length + ")</summary><p>" + tl(C.newSources, function (m) { return lk(m.t) + " (" + esc(m.src) + ")"; }, 40) + "</p></details>" +
      '<p class="why">' + esc(C.source || "") + "</p></section>";
  }
  function renderEarnings() {
    const E = window.EARNINGS_CAL;
    if (!E) return '<a class="back" href="#/today">← Today</a><h1>Earnings, next 14 days</h1><p class="lede">The earnings file is not loaded. No dates are invented.</p>';
    const rowsByT = {}; boardRows().forEach(function (s) { rowsByT[s.ticker] = s; });
    const recentKey = {}; (E.recent || []).forEach(function (r) { recentKey[r.t + r.date] = 1; });
    const R = window.CRDO_RESULTS;
    const hold = (E.holdings || []).map(function (h) {
      const d = daysUntil(h.date);
      const last = h.lastReported ? "Reported " + shortDate(h.lastReported) + " (" + (h.lastSrc || "company IR") + "). " : "";
      return '<li class="ecal-row hold"><span class="e-t"><a href="#/stock/' + h.t + '">' + h.t + "</a></span><span class=\"e-d\">" + (h.date ? shortDate(h.date) + (d != null ? " · " + d + " days" : "") : "n/a") + "</span>" +
        '<span class="e-s">' + esc(last + (h.confirmed ? "Confirmed: " : "Vendor estimate: ") + (h.src || "source n/a")) + (h.timing ? " · " + esc(h.timing) : "") + (h.url ? ' · <a href="' + esc(h.url) + '" target="_blank" rel="noopener">source</a>' : "") + "</span></li>";
    }).join("");
    const up = (E.upcoming || []).filter(function (r) { return !recentKey[r.t + r.date]; }).map(function (r) {
      const s = rowsByT[r.t];
      return '<li class="ecal-row"><span class="e-t">' + (s ? tierBadgeHtml(s._tier) + " " : "") + '<a href="#/stock/' + encodeURIComponent(r.t) + '">' + esc(r.t) + "</a></span>" +
        '<span class="e-d">' + esc(weekdayDate(r.date)) + " · " + (r.days === 0 ? "today" : r.days + " day" + (r.days === 1 ? "" : "s")) + "</span>" +
        '<span class="e-s">' + (s && s._score != null ? "Score " + s._score + " · " : "") + (r.estimate ? "vendor estimate" : "Yahoo Finance calendar") + (r.holding ? " · holding" : "") + "</span></li>";
    }).join("");
    const rec = (E.recent || []).map(function (r) {
      const s = rowsByT[r.t];
      return '<li class="ecal-row' + (r.pead ? " pead" : "") + '"><span class="e-t">' + (s ? tierBadgeHtml(s._tier) + " " : "") + '<a href="#/stock/' + encodeURIComponent(r.t) + '">' + esc(r.t) + "</a>" + (r.pead ? ' <span class="chip add">PEAD flag</span>' : "") + "</span>" +
        '<span class="e-d">' + esc(shortDate(r.date)) + (r.timing ? " · " + esc(r.timing) : "") + "</span>" +
        '<span class="e-s">EPS ' + (r.rep != null ? r.rep : "n/a") + " vs " + (r.est != null ? r.est : "n/a") + " est" + (r.surprise != null ? " (" + (r.surprise >= 0 ? "+" : "") + Number(r.surprise).toFixed(1) + "% surprise)" : " (surprise n/a)") +
        " · next-day move " + (r.move1d != null ? pct(r.move1d) : "n/a") + "</span></li>";
    }).join("");
    return '<a class="back" href="#/today">← Today</a><p class="kicker">Research only · not investment advice</p><h1>Earnings, next 14 days</h1>' +
      '<p class="lede">' + esc(shortDate(E.from)) + " to " + esc(shortDate(E.to)) + ". Holdings first, then every board name with a date in the window. Dates come from company IR where confirmed and otherwise from the Yahoo Finance earnings calendar (" + esc(E.coverage) + " of " + esc(E.boardCount) + " board names have a date). A missing date shows as n/a, never a guess.</p>" +
      "<h2 class=\"sec-h\">Holdings</h2><ul class=\"ecal\">" + hold + "</ul>" +
      (R ? '<section class="verdict-box"><p><strong>CRDO reported Dec 1 after the close.</strong> ' + esc(R.results[0]) + ". Non-GAAP EPS $" + esc(R.consensus.epsRep) + " vs $" + esc(R.consensus.epsEst) + " consensus. Guide: " + esc(R.guide[0]) + '. <a href="' + esc(R.url) + '" target="_blank" rel="noopener">Credo IR release</a> · <a href="#/stock/CRDO">CRDO page</a></p></section>' : "") +
      "<h2 class=\"sec-h\">Board names reporting soon (" + (E.upcoming || []).filter(function (r) { return !recentKey[r.t + r.date]; }).length + ")</h2><ul class=\"ecal\">" + (up || '<li class="miss">No board name has a date in the window.</li>') + "</ul>" +
      "<h2 class=\"sec-h\">Reported in the last 14 days (" + (E.recent || []).length + ")</h2><p class=\"why\">" + esc(E.peadRule) + " Source: Yahoo Finance earnings dates (EPS estimate vs reported) and daily closes for the next-day move.</p><ul class=\"ecal\">" + (rec || '<li class="miss">None in the file.</li>') + "</ul>";
  }
  function gateDist(t, rec) {
    const F = window.FIT_DATA && window.FIT_DATA.tickers && window.FIT_DATA.tickers[t];
    const v = (F && F.books && F.books.values) || {};
    const S = window.SETUPS && window.SETUPS.tickers && window.SETUPS.tickers[t];
    const fs = v.fscore != null ? v.fscore : (rec && rec.fscore);
    const de = v.de != null ? v.de : (rec && rec.metrics && rec.metrics.de);
    const dil = v.shareChangePct != null ? v.shareChangePct : (rec && rec.shareChangePct);
    const fcf = v.fcfYield;
    const row = function (name, val, line, ok, room) {
      return "<tr><td>" + esc(name) + "</td><td>" + (val == null ? "n/a" : esc(val)) + "</td><td>" + esc(line) + "</td><td class=\"" + (ok == null ? "" : ok ? "ok" : "bad") + "\">" + (ok == null ? "n/a" : (ok ? "Pass" : "Fail") + (room ? " · " + esc(room) : "")) + "</td></tr>";
    };
    const r2 = function (x) { return Math.round(x * 100) / 100; };
    return '<table class="gate-tbl"><thead><tr><th>Hard gate</th><th>Value</th><th>Line</th><th>Status · distance</th></tr></thead><tbody>' +
      row("Piotroski F-score", fs, "above 3", fs == null ? null : fs > 3, fs == null ? "" : (fs > 3 ? (fs - 3) + " pt room" : "needs " + (4 - fs) + " pt")) +
      row("Debt / equity", de == null ? null : Number(de).toFixed(2), "2.0 or less", de == null ? null : de <= 2, de == null ? "" : (de <= 2 ? r2(2 - de) + " room" : r2(de - 2) + " over")) +
      row("Free cash flow yield", fcf == null ? null : r2(fcf) + "%", "positive", fcf == null ? null : fcf > 0, fcf == null ? "" : (fcf > 0 ? r2(fcf) + " pts above 0" : r2(-fcf) + " pts below 0")) +
      row("Share count change (1 yr)", dil == null ? null : r2(dil) + "%", "under 10%", dil == null ? null : dil < 10, dil == null ? "" : (dil < 10 ? r2(10 - dil) + " pts room" : r2(dil - 10) + " pts over")) +
      row("20-day avg volume", S && S.vol20 != null ? (S.vol20 >= 1e6 ? (S.vol20 / 1e6).toFixed(1) + "M" : Math.round(S.vol20 / 1000) + "k") : null, "200k or more", S && S.vol20 != null ? S.vol20 >= 200000 : null, S && S.vol20 != null ? (S.vol20 >= 400000 ? (S.vol20 / 200000).toFixed(0) + "× the line" : S.vol20 >= 200000 ? Math.round((S.vol20 / 200000 - 1) * 100) + "% above" : Math.round((1 - S.vol20 / 200000) * 100) + "% short") : "") +
      (function () {
        if (!(S && S.sma200)) return row("Close vs 200-day avg", null, "70% or more", null, "");
        const pc = Math.round(S.close / S.sma200 * 100);
        return row("Close vs 200-day avg", pc + "% (" + money(S.close) + " vs " + money(S.sma200) + ")", "70% or more", pc >= 70, pc >= 70 ? (pc - 70) + " pts above the line" : (70 - pc) + " pts below the line (needs " + money(S.sma200 * 0.7) + ")");
      })() +
      "</tbody></table>";
  }
  function fitBlockHtml(t, rec, L, score) {
    const F = window.FIT_DATA || {};
    const f = F.tickers && F.tickers[t];
    const B = f && f.books;
    const rules = {}; (F.rules || []).forEach(function (r) { rules[r.id] = r; });
    const cat = L && (L.category || (typeof L === "string" ? L : null));
    const peg = L && L.peg != null ? L.peg : (f && f.peg);
    const cyc = L && L.cyclical_low_peg_warning;
    let lyn = cat ? "<p><b>Lynch category:</b> " + esc(cat) + (L.basis ? " — " + esc(L.basis) : "") + ".</p>" : "<p><b>Lynch category:</b> n/a (not in the Lynch file for this name).</p>";
    lyn += "<p><b>PEG:</b> " + (peg != null ? Number(peg).toFixed(2) + (L && L.growth_rate_source ? " (growth: " + esc(L.growth_rate_source) + ")" : f && f.pegSrc ? " (" + esc(f.pegSrc) + ")" : "") + (peg < 1 ? " — under 1, Lynch’s cheap-for-growth line." : " — at or above 1.") : "n/a") + "</p>";
    if (cyc) lyn += '<p class="warn-line">⚠ ' + esc(cyc) + "</p>";
    ((L && L.flags) || []).slice(0, 2).forEach(function (x) { lyn += '<p class="warn-line">⚠ ' + esc(x) + "</p>"; });
    let books = "<p><b>Books checklist:</b> n/a (not in the loaded books file).</p>";
    if (B && B.of) {
      const fails = Object.keys(B.rules || {}).filter(function (k) { return B.rules[k] === "fail"; });
      books = "<p><b>Books checklist:</b> passes " + B.passes + " of " + B.of + (B.na ? " (" + B.na + " n/a)" : "") + ".</p>" +
        (fails.length ? '<details class="fit-fails"><summary>' + fails.length + " rule" + (fails.length === 1 ? "" : "s") + " missed</summary><ul>" + fails.map(function (k) {
          const r = rules[k] || {}; const val = r.metric && B.values ? B.values[r.metric] : null;
          return "<li>Misses <b>" + esc(r.rule || k) + "</b>" + (val != null ? " — value " + esc(Math.round(val * 100) / 100) : "") + (r.book ? " (" + esc(r.book) + ")" : "") + "</li>";
        }).join("") + "</ul></details>" : "<p>No checklist rule fails.</p>");
    }
    const sc = score != null ? "<p><b>Score lines:</b> " + score + " vs enter 72 (" + (score >= 72 ? "+" + (score - 72) + " above" : (72 - score) + " to go") + ") and exit 68 (" + (score >= 68 ? (score - 68) + " pts of room" : (68 - score) + " below") + ").</p>" : "<p><b>Score lines:</b> n/a (no combined score).</p>";
    return '<article class="card panel fit-block"><h2>Lynch and books fit</h2><div class="fit-cols"><div>' + lyn + sc + "</div><div>" + books + "</div></div>" +
      "<h3>Distance to each hard gate</h3>" + gateDist(t, rec) +
      '<p class="why">Sources: Lynch tags file (' + esc((window.LYNCH_TAGS && window.LYNCH_TAGS.as_of) || "date n/a") + "), books checklist from the Dec 2 upgrades build, daily bars through the Dec 1 close. A failed hard gate drops a name from the screens unless a counted source keeps it as Sourced.</p></article>";
  }
  function optRigor(c) {
    const legs = c.legs || [];
    const L0 = legs.find(function (l) { return l.action === "buy"; }) || legs[0] || {};
    const sh = legs.find(function (l) { return l.action === "sell"; });
    const px = c.price != null ? c.price : (c.tech && c.tech.close);
    const debit = c.cost != null ? c.cost / 100 : (L0.mid != null ? L0.mid - ((sh && sh.mid) || 0) : null);
    const put = c.side === "put";
    const be = L0.strike != null && debit != null ? (put ? L0.strike - debit : L0.strike + debit) : null;
    const iv = L0.iv != null ? L0.iv : (c.iv && c.iv.iv30);
    const em = px != null && iv != null && L0.dte != null ? px * (iv / 100) * Math.sqrt(L0.dte / 365) : null;
    const need = be != null && px ? (be / px - 1) * 100 : null;
    const spr = L0.sprPct != null ? L0.sprPct : (L0.bid != null && L0.ask != null && L0.mid ? (L0.ask - L0.bid) / L0.mid * 100 : null);
    const tick = function (ok) { return ok == null ? "" : ok ? '<span class="ok">✓</span> ' : '<span class="bad">⚠</span> '; };
    const oiTxt = L0.oi != null ? (tick(L0.oi >= 100) + Number(L0.oi).toLocaleString() + (sh && sh.oi != null ? " (short leg " + Number(sh.oi).toLocaleString() + ")" : "") + (L0.oi < 100 ? " — thin; fills may be poor" : "")) : "n/a";
    const sprTxt = spr != null ? (tick(spr <= 10) + Number(spr).toFixed(1) + "% of mid" + (L0.bid != null ? " ($" + L0.bid + " / $" + L0.ask + ")" : "") + (spr > 10 ? " — wide; use a patient limit" : "")) : "n/a";
    const ivh = c.iv && c.iv.iv30 != null && c.iv.hv30 != null
      ? (tick(c.iv.ratio != null ? c.iv.ratio <= 1.2 : null) + "30-day IV " + c.iv.iv30 + "% vs 30-day realized " + c.iv.hv30 + "% (ratio " + (c.iv.ratio != null ? c.iv.ratio : "n/a") + ", " + esc(c.iv.label || "n/a") + ")" + (L0.iv != null ? "; this contract " + L0.iv + "%" : ""))
      : (L0.iv != null ? "Contract IV " + L0.iv + "%; realized vol n/a" : "n/a");
    const beTxt = be != null && em != null && px != null
      ? (tick(Math.abs(need) <= em / px * 100) + "Breakeven " + money(be) + " at expiry (" + (need >= 0 ? "+" : "") + need.toFixed(1) + "% from " + money(px) + ") vs an expected move of ±" + money(em) + " (±" + (em / px * 100).toFixed(1) + "%) by expiry from IV" + (Math.abs(need) <= em / px * 100 ? " — inside one expected move." : " — needs more than one expected move."))
      : "n/a";
    return '<dl class="rigor"><dt>Open interest</dt><dd>' + oiTxt + "</dd><dt>Bid/ask spread</dt><dd>" + sprTxt + "</dd><dt>IV vs HV</dt><dd>" + ivh + "</dd><dt>Breakeven vs move</dt><dd>" + beTxt + "</dd></dl>" +
      '<p class="why">From the ' + esc(c.quoteSource || "options snapshot") + (c.quoteTime ? " at " + esc(fmtCT(c.quoteTime)) : "") + ". Expected move = price × IV × √(days/365). Checks: OI 100+, spread 10% or less, IV/HV 1.2 or less. Nothing is filled in when the chain lacks a field.</p>";
  }
  function crdoResultsHtml() {
    const R = window.CRDO_RESULTS;
    if (!R) return "";
    const c = R.consensus || {};
    return '<section class="verdict-box crdo-res"><p><strong>Reported ' + esc(weekdayDate(R.reported)) + ", " + esc(R.timing) + " — " + esc(R.quarter) + ".</strong></p><ul>" +
      R.results.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") +
      (c.epsEst != null ? "<li>Versus consensus: non-GAAP EPS $" + esc(c.epsRep) + " vs $" + esc(c.epsEst) + " estimate (" + (c.surprisePct >= 0 ? "+" : "") + esc(c.surprisePct) + "%; " + esc(c.src) + ")</li>" : "") +
      "</ul><p><strong>Guide for next quarter:</strong> " + R.guide.map(esc).join("; ") + ".</p>" +
      "<p>" + esc(R.reaction) + ' <a href="' + esc(R.reactionUrl) + '" target="_blank" rel="noopener">IBD</a></p>' +
      '<p class="why">Source: <a href="' + esc(R.url) + '" target="_blank" rel="noopener">' + esc(R.source) + "</a>. Next report " + (R.nextEarnings && R.nextEarnings.date ? "~" + esc(shortDate(R.nextEarnings.date)) + " (" + esc(R.nextEarnings.src) + ")" : "n/a") + ". The combined score and swap line still use the Dec 1 close and do not yet reflect the reaction.</p></section>";
  }

  function boardRows() {
    return stocks().filter((s) => !isEtfOrIndex(s)).map((s) => Object.assign({}, s, { _score: scoreOf(s.ticker), _screens: screensOf(s), _tier: tierOf(s), _whyHere: whyHereLine(s) }));
  }
  function top5() {
    const dec = holdingDecisions();
    return boardRows().filter((s) => s._score != null).sort((a, b) => b._score - a._score || a.ticker.localeCompare(b.ticker)).slice(0, 5).map((s) => {
      return Object.assign(s, { _gate: gateOf(s.ticker), _hold: dec[s.ticker] });
    });
  }

  // MOBILE-OVERHAUL: compact list row for phones. Line 1: ticker, holding dot, star, 5d spark, price and day chip.
  // Line 2: name, tier badge, score pill, at most one status chip. Tap the row: why-line, every fact, every chip.
  function scoreCls(v) { return v == null ? "na" : (v >= 72 ? "hi" : (v >= 68 ? "mid" : "lo")); }
  function statusChipOf(s) {
    if (s._tier && s._tier.key === "hard") return '<span class="bc-st st-gate" title="Failed a hard gate">! Gate</span>';
    const e = nextEarningsOf(s.ticker);
    const d = e && e.date ? daysUntil(e.date) : null;
    if (d != null && d >= 0 && d <= 7) return '<span class="bc-st st-earn" title="Earnings ' + esc(weekdayDate(e.date)) + '">Earnings ' + (d === 0 ? "today" : d + "d") + "</span>";
    const C = window.SITE_CHANGES || {};
    if ((C.added || []).some(function (x) { return x.t === s.ticker; })) return '<span class="bc-st st-new" title="New since the last refresh">New</span>';
    return "";
  }
  function boardCardHtml(s) {
    const allChips = boardChipsOf(s);
    const dim = s._tier.key === "near" || s._tier.key === "hard" || s._tier.key === "unscreened";
    const scoreLbl = s._tier.key === "near" ? "near miss" : (s._tier.key === "hard" ? "hard gate" : (s._tier.key === "unscreened" ? "no screen" : ""));
    const facts = factsOf(s);
    const fLine = factsLine(facts);
    const fTip = factsTipText(facts);
    const held = HOLD_ORDER.indexOf(s.ticker) !== -1;
    const nScreens = allChips.filter(function (c) { return c.kind !== "source"; }).length;
    const nSrc = allChips.filter(function (c) { return c.kind === "source"; }).length;
    const chgPill = s.price != null && s.changePct != null ? '<span class="chg chg-pill ' + numCls(s.changePct) + '">' + pct(s.changePct) + "</span>" : '<span class="chg chg-pill">\u2014</span>';
    return '<article class="board-card ' + esc(s._tier.cls) + '" tabindex="0" data-ticker="' + esc(s.ticker) + '" data-why="' + esc(s._whyHere) + '" data-facts="' + esc(fTip) + '">' +
      '<div class="board-card-hd bc-row"><div class="bc-id"><div class="bc-t"><a class="tkr" href="#/stock/' + encodeURIComponent(s.ticker) + '">' + esc(s.ticker) + "</a>" +
        (held ? '<span class="hold-dot" title="Holding (Book 1 or 2)" aria-label="Holding"></span>' : "") + starHtml(s.ticker) + "</div>" +
        '<div class="name-cell">' + esc(s.name || "") + "</div></div>" +
        '<span class="spark-slot" data-spark="' + esc(s.ticker) + '">n/a</span>' +
        '<div class="px bc-px">' + (s.price != null ? money(s.price) : '<span class="miss">Quote missing</span>') + chgPill + "</div></div>" +
      '<div class="board-card-meta bc-meta">' + tierBadgeHtml(s._tier) +
        '<span class="score sc-' + scoreCls(s._score) + (dim ? " score-dim" : "") + '" title="Combined score (enter 72 / exit 68)">' + (s._score != null ? s._score : "\u2014") +
        (scoreLbl ? ' <span class="near-lbl">' + scoreLbl + "</span>" : "") + "</span>" + statusChipOf(s) +
        '<span class="bc-cnt">' + nScreens + " screen" + (nScreens === 1 ? "" : "s") + " \u00b7 " + nSrc + " source" + (nSrc === 1 ? "" : "s") + "</span>" +
        '<button type="button" class="bc-exp" aria-expanded="false" aria-label="Details for ' + esc(s.ticker) + '">\u25be</button></div>' +
      '<div class="bc-more">' +
        '<div class="why-here">' + esc(s._whyHere) + "</div>" +
        '<div class="facts-line">' + esc(fLine) + "</div>" +
        '<div class="bc-stats">' + fTip.split("\n").map(function (l) { return '<span class="stat-chip">' + esc(l) + "</span>"; }).join("") + "</div>" +
        '<div class="screens">' + chipsCellHtml(allChips) + "</div>" +
        '<a class="bc-open" href="#/stock/' + encodeURIComponent(s.ticker) + '">Open ' + esc(s.ticker) + " page \u2192</a></div></article>";
  }
  function boardTeaserHtml() {
    // Phone Today: the first Act today rows plus one-tap links into every list. The full board lives on #/lists.
    let rows = boardRows();
    const mine = shortlist();
    rows.forEach(function (s) { s._decide = decideOf(s); });
    const cnt = { act: 0, watch: 0, ignore: 0, mine: 0, all: rows.length };
    rows.forEach(function (s) { cnt[s._decide]++; if (mine.indexOf(s.ticker) !== -1) cnt.mine++; });
    const act = rows.filter(function (s) { return s._decide === "act"; }).sort(function (a, b) {
      const tr = tierRank(a._tier.key) - tierRank(b._tier.key); if (tr) return tr;
      const as = a._score == null ? -1 : a._score, bs = b._score == null ? -1 : b._score; if (as !== bs) return bs - as;
      return a.ticker.localeCompare(b.ticker);
    });
    const links = [["act", "Act today"], ["watch", "Watch"], ["ignore", "Ignore"], ["mine", "\u2605 My list"], ["all", "All tiers"]].map(function (p) {
      return '<a class="m-seg-link d-' + p[0] + '" href="#/lists/' + p[0] + '">' + p[1] + ' <span class="n">' + cnt[p[0]] + "</span></a>";
    }).join("");
    return '<section class="m-teaser" aria-label="Act today, top rows"><div class="hd"><h2 class="sec-h">Act today</h2><a href="#/lists/act">All ' + cnt.act + " \u2192</a></div>" +
      '<p class="decide-rule">' + esc(DECIDE_RULES.act) + "</p>" +
      '<div class="board-cards">' + (act.slice(0, 5).map(boardCardHtml).join("") || '<p class="miss">No name meets the Act today rule right now.</p>') + "</div>" +
      '<nav class="m-seg-links" aria-label="Open a list">' + links + "</nav>" +
      '<p class="tbl-note">The full board (search, sort, screen filter, trust tiers, near misses, legend) is on the Lists tab.</p></section>';
  }
  function renderLists() {
    return '<p class="kicker" style="margin-top:18px">Research and education only \u00b7 not investment advice</p><h1>Lists</h1>' + renderBoard();
  }
  function renderToday() {
    return '<p class="kicker" style="margin-top:18px">Research and education only · not investment advice</p>' +
      "<h1>Today</h1>" + holdingsStrip() + setupsHero() + trendsTodayCard() + whatChangedCard() + (isMobile() ? boardTeaserHtml() : renderBoard());
  }
  function renderBoard() {
    let rows = boardRows();
    const q = state.boardQ.trim().toLowerCase();
    if (q) rows = rows.filter((s) => (s.ticker || "").toLowerCase().indexOf(q) !== -1 || (s.name || "").toLowerCase().indexOf(q) !== -1);
    if (state.boardPack !== "all") rows = rows.filter((s) => rowMatchesPack(s, state.boardPack));
    const lowCount = rows.filter((s) => { const k = s._tier.key; return k === "near" || k === "hard" || k === "unscreened"; }).length;
    const nearCount = rows.filter((s) => s._tier.key === "near").length;
    const hardCount = rows.filter((s) => s._tier.key === "hard").length;
    const unscreenedCount = rows.filter((s) => s._tier.key === "unscreened").length;
    const bothCount = rows.filter((s) => s._tier.key === "both").length;
    const passCount = rows.filter((s) => s._tier.key === "pass").length;
    const sourcedCount = rows.filter((s) => s._tier.key === "sourced").length;
    const mine = shortlist();
    rows.forEach(function (s) { s._decide = decideOf(s); });
    const dCount = { act: 0, watch: 0, ignore: 0, mine: 0, all: rows.length };
    rows.forEach(function (s) { dCount[s._decide]++; if (mine.indexOf(s.ticker) !== -1) dCount.mine++; });
    const dk = state.boardDecide || "all";
    if (dk === "all") rows = rows.filter((s) => rowMatchesTier(s, state.boardTier));
    else if (dk === "mine") rows = rows.filter((s) => mine.indexOf(s.ticker) !== -1);
    else rows = rows.filter((s) => s._decide === dk);
    const decideTabs = '<div class="decide-tabs" id="decide-tabs" role="tablist" aria-label="Decision">' +
      [["act", "Act today"], ["watch", "Watch"], ["ignore", "Ignore"], ["mine", "★ My list"], ["all", "All tiers"]].map(function (p) {
        return '<button type="button" role="tab" class="decide-tab d-' + p[0] + (dk === p[0] ? " is-on" : "") + '" aria-selected="' + (dk === p[0]) + '" data-decide="' + p[0] + '">' + p[1] + ' <span class="n">' + dCount[p[0]] + "</span></button>";
      }).join("") + "</div>" + '<p class="decide-rule">' + esc(DECIDE_RULES[dk]) + "</p>";
    const parts = (state.boardSort || "tier-desc").split("-");
    const key = parts[0];
    const mul = parts[1] === "asc" ? 1 : -1;
    rows.sort((a, b) => {
      if (key === "ticker") return mul * a.ticker.localeCompare(b.ticker);
      if (key === "price") return mul * ((a.price || -1) - (b.price || -1));
      if (key === "changePct") return mul * ((a.changePct || 0) - (b.changePct || 0));
      if (key === "tier") {
        const tr = tierRank(a._tier.key) - tierRank(b._tier.key);
        if (tr) return tr;
        const as = a._score == null ? -1 : a._score, bs = b._score == null ? -1 : b._score;
        if (as !== bs) return bs - as;
        return a.ticker.localeCompare(b.ticker);
      }
      const as = a._score == null ? -1 : a._score, bs = b._score == null ? -1 : b._score;
      if (as !== bs) return mul * (as - bs);
      return a.ticker.localeCompare(b.ticker);
    });
    const total = rows.length;
    const shown = state.boardAll ? rows : rows.slice(0, 40);
    const packs = (window.WATCHLIST && window.WATCHLIST.packs) || [];
    const add = addPacks();
    const sel = function (val) { return state.boardPack === val ? " selected" : ""; };
    const X = window.X_SOURCES || {};
    const xAccts = (X.accounts && X.accounts.length) ? X.accounts : ["SuperLuckeee", "itsmichaelluu"];
    const srcOpts = '<option disabled>--- sources ---</option>' +
      '<option value="src:ttf"' + sel("src:ttf") + ">TTF · Trading Fraternity</option>" +
      '<option value="src:tsm"' + sel("src:tsm") + ">TSM · Stock Market Live" + (tsmWindowLabel() ? " (" + tsmWindowLabel() + ")" : "") + "</option>" +
      '<option value="src:ttg"' + sel("src:ttg") + ">TTG · Tribeca Trade Group</option>" +
      xAccts.map(function (a) { return '<option value="src:x-' + esc(a) + '"' + sel("src:x-" + a) + ">X @" + esc(a) + "</option>"; }).join("") +
      '<option value="src:holding"' + sel("src:holding") + ">Holding</option>" +
      '<option value="src:thesis"' + sel("src:thesis") + ">Thesis card</option>";
    const nearOpts = '<option disabled>--- near misses ---</option>' +
      '<option value="near-all"' + sel("near-all") + ">Near misses (all)</option>" +
      '<option value="hard-gate"' + sel("hard-gate") + ">Hard-gate fails</option>" +
      nPacks().map(function (p) {
        const label = (p.code ? p.code + " " : "") + String(p.name || "").split(" / ")[0] + " · near misses";
        return '<option value="near:' + esc(p.id) + '"' + sel("near:" + p.id) + ">" + esc(label) + "</option>";
      }).join("");
    const nopts = nPacks().map((p) => '<option value="' + esc(p.id) + '"' + sel(p.id) + ">" + esc((p.code ? p.code + " " : "") + p.name) + "</option>").join("");
    const packOpts = srcOpts + nearOpts + '<option disabled>--- N packs (passing) ---</option>' + nopts +
      '<option disabled>--- frozen v2.1 ---</option>' + packs.concat(add).map((p) => '<option value="' + esc(p.id) + '"' + sel(p.id) + ">" + esc(p.name) + "</option>").join("") +
      '<option disabled>--- isolated lab ---</option><option value="s5-lab"' + sel("s5-lab") + ">S5 lab (higher-risk)</option>";
    const body = shown.map((s) => {
      const allChips = boardChipsOf(s);
      const dim = s._tier.key === "near" || s._tier.key === "hard" || s._tier.key === "unscreened";
      const scoreLbl = s._tier.key === "near" ? "near miss" : (s._tier.key === "hard" ? "hard gate" : (s._tier.key === "unscreened" ? "no screen" : ""));
      const facts = factsOf(s);
      const fLine = factsLine(facts);
      const fTip = factsTipText(facts);
      const scoreTd = '<td class="num' + (dim ? " score-dim" : "") + '">' +
        (s._score != null ? s._score : "\u2014") +
        (scoreLbl ? ' <span class="near-lbl">' + scoreLbl + "</span>" : "") + "</td>";
      return "<tr class=\"tier-row " + esc(s._tier.cls) + "\" tabindex=\"0\" data-ticker=\"" + esc(s.ticker) + "\" data-why=\"" + esc(s._whyHere) + "\" data-facts=\"" + esc(fTip) + "\">" +
        "<td class=\"col-tkr\"><div class=\"tkr-cell\">" + starHtml(s.ticker) + tierBadgeHtml(s._tier) +
        ' <a href="#/stock/' + encodeURIComponent(s.ticker) + '">' + esc(s.ticker) + "</a></div>" +
        '<div class="name-cell">' + esc(s.name || "") + "</div>" +
        '<div class="why-here">' + esc(s._whyHere) + "</div>" +
        '<div class="facts-line">' + esc(fLine) + "</div></td>" +
        '<td class="num">' + (s.price != null ? money(s.price) : '<span class="miss">Quote missing</span>') + "</td>" +
        '<td class="num ' + numCls(s.changePct) + '">' + (s.price != null && s.changePct != null ? pct(s.changePct) : "\u2014") + "</td>" +
        scoreTd +
        '<td class="spark-td"><span class="spark-slot" data-spark="' + esc(s.ticker) + '">n/a</span></td>' +
        '<td class="screens">' + chipsCellHtml(allChips, 3) + "</td></tr>";
    }).join("");
    const cards = shown.map(boardCardHtml).join("");
    const opt = function (val, label) {
      return '<option value="' + val + '"' + (state.boardSort === val ? " selected" : "") + ">" + label + "</option>";
    };
    return '<h2 style="font-size:20px;letter-spacing:-0.02em;margin:0 0 6px">Board</h2>' +
      '<p class="lede">Stocks only. Index and sector tickets are off this table. Combined score is the headline number (enter 72 / exit 68). N1–N8 run in parallel with frozen v2.1 and TTF×Books packs. S1 and S6 are no longer membership packs. Quotes missing are labeled, not invented.</p>' +
      '<div class="controls">' +
        '<label class="sr-only" for="board-q">Search</label><input id="board-q" type="search" placeholder="Search ticker or name" value="' + esc(state.boardQ) + '">' +
        '<label class="sr-only" for="board-sort">Sort</label><select id="board-sort">' +
          opt("tier-desc", "Tier, then score") + opt("score-desc", "Score down") + opt("score-asc", "Score up") + opt("changePct-desc", "% Change down") + opt("changePct-asc", "% Change up") + opt("ticker-asc", "Ticker A-Z") + opt("price-desc", "Price down") +
        "</select>" +
        '<label class="sr-only" for="board-pack">Screen</label><select id="board-pack"><option value="all">All screens</option>' + packOpts + "</select></div>" +
      decideTabs + (dk !== "all" ? '<div class="tier-bar" id="tier-bar" hidden>' : '<div class="tier-bar" id="tier-bar">') +
        '<div class="tier-pills" role="tablist" aria-label="Trust tier">' +
          (function () {
            const pill = function (val, label) {
              return '<button type="button" class="tier-pill' + (state.boardTier === val ? " is-on" : "") + '" data-tier="' + val + '">' + label + "</button>";
            };
            const defaultOn = state.boardTier === "pass-sourced";
            return '<button type="button" class="tier-pill' + (state.boardTier === "all" ? " is-on" : "") + '" data-tier="all">All</button>' +
              '<button type="button" class="tier-pill' + (state.boardTier === "both" || defaultOn ? " is-on" : "") + '" data-tier="both">Screen + source' + (bothCount ? " (" + bothCount + ")" : "") + "</button>" +
              '<button type="button" class="tier-pill' + (state.boardTier === "pass" || defaultOn ? " is-on" : "") + '" data-tier="pass">Pass' + (passCount ? " (" + passCount + ")" : "") + "</button>" +
              '<button type="button" class="tier-pill' + (state.boardTier === "sourced" || defaultOn ? " is-on" : "") + '" data-tier="sourced">Sourced' + (sourcedCount ? " (" + sourcedCount + ")" : "") + "</button>" +
              pill("near", "Near miss" + (nearCount ? " (" + nearCount + ")" : "")) +
              pill("hard", "Hard-gate fail" + (hardCount ? " (" + hardCount + ")" : ""));
          })() +
        "</div>" +
        '<label class="tier-toggle"><input type="checkbox" id="board-low-toggle"' + (state.boardTier === "all" ? " checked" : "") + "> Show " + lowCount + " near misses / hard-gate fails</label>" +
      "</div>" +
      '<details class="chip-legend"><summary>What do these mean?</summary>' +
        '<div class="chip-legend-body">' +
          "<p><strong>SCREEN + SOURCE (BOTH)</strong> — Clears at least one screen and also has a counted source (TTF, TSM, TTG, X @SuperLuckeee, X @itsmichaelluu, a holding, or a thesis card).</p>" +
          "<p><strong>PASS</strong> — Clears at least one screen, with no counted source.</p>" +
          "<p><strong>SOURCED</strong> — Mentioned by a counted source, but does not clear a screen. A near-miss or hard-gate name with a source stays here, and the source chip stays visible.</p>" +
          "<p><strong>NEAR MISS</strong> — In a screen’s near-miss list, missed only a soft post-filter, and has no counted source.</p>" +
          "<p><strong>HARD-GATE FAIL</strong> — Failed a hard gate (dilution, negative FCF, D/E&gt;2, F-score ≤ 3, broken chart, or volume &lt; 200k) and has no counted source.</p>" +
          "<p><strong>Chip colors.</strong> Solid gray = cleared a screen. Outlined gray = near-miss. Red outline = hard gate. Amber = TTF. Cyan = TSM. Green = TTG. Blue = X. Purple = holding or thesis card. Yellow = S5 lab or an uncaptioned TTG recap. A source more than 30 days older than the board quotes, or explicitly pending a refresh, can show a stale mark.</p>" +
          "<p>Combined scores are provisional. The enter line is 72 and the exit line is 68. Missing facts are shown as n/a, never invented. Hover a row or chip for the full why-line and facts; it does not change row height. Click a row to open the ticker page. The 5-day sparkline uses the existing charts/*_5d.json file when it is present.</p>" +
        "</div></details>" +
      '<div class="tbl-wrap"><table class="board" aria-label="Today\'s stock board">' +
        '<colgroup>' +
          '<col class="col-tkr">' +
          '<col class="col-price">' +
          '<col class="col-day">' +
          '<col class="col-score">' +
          '<col class="col-spark">' +
          '<col class="col-screens">' +
        "</colgroup>" +
        '<thead><tr><th>Ticker</th><th class="num">Price</th><th class="num">Day</th><th class="num">Score</th><th class="spark-th">5d</th><th class="screens-th">Screens</th></tr></thead><tbody>' +
      (body || '<tr><td colspan="6">No tickers match.</td></tr>') + "</tbody></table></div>" +
      '<div class="board-cards" aria-label="Today\'s stock board">' + (cards || '<p class="miss">No tickers match.</p>') + "</div>" +
      '<p class="tbl-note">Showing ' + shown.length + " of " + total + " stocks." + (total > 40 && !state.boardAll ? ' <button type="button" class="show-all" id="board-more">Show all ' + total + "</button>" : "") + " Default view is SCREEN + SOURCE, PASS, and SOURCED, sorted by trust tier then score. Scores are provisional equal-weight combined scores.</p>";
  }

  function renderHoldings() {
    const data = window.HOLDINGS_COCKPIT;
    if (!data || !data.holdings) {
      return '<p class="kicker" style="margin-top:18px">Research only · not a trade ticket</p><h1>Holdings cockpit</h1><p class="lede">Holdings research is not loaded. No decision is shown rather than guessed.</p>';
    }
    const dec = holdingDecisions();
    const semis = (data.semis_concentration && data.semis_concentration.marked_to_last_close) || {};
    const groups = { add: [], trim: [], wait: [], swap: [] };
    HOLD_ORDER.filter((t) => data.holdings[t]).forEach((t) => groups[dec[t].key].push(t));
    const strip = (title, items, empty, tone) => {
      const names = items.length ? items.map((t) => '<a href="#/stock/' + encodeURIComponent(t) + '">' + esc(t) + "</a>").join(" · ") : "None";
      return '<div class="hold ' + tone + '"><h3>' + esc(title) + "</h3><div class=\"tkr\">" + names + "</div><p>" +
        (items.length ? esc(items.map((t) => t + ": " + dec[t].why).join(" ")) : esc(empty)) + "</p></div>";
    };
    const cards = HOLD_ORDER.filter((t) => data.holdings[t]).map((t) => {
      const h = data.holdings[t];
      const px = h.price || {};
      const live = px.live || {};
      const swap = h.swap_line || {};
      const comp = h.composite || {};
      const earn = h.earnings || {};
      const d = dec[t];
      const books = (h.books || []).length ? "On " + h.books.join(" and ") + "." : "";
      const dte = daysUntil(earn.date);
      const earnEst = earn.confirmed === false || /est/i.test(earn.note || earn.source || earn.date_source || "");
      const earnLine = earn.date
        ? (earn.date + (earn.timing ? ", " + earn.timing : "") + (dte != null ? (dte === 0 ? " (today)" : dte > 0 ? " (" + dte + " days away)" : "") : "") + (earnEst ? " · date is an estimate" : earn.confirmed ? " · confirmed on company IR" : ""))
        : "Earnings date: insufficient data";
      const L = h.lynch || {};
      const clsfn = h.classification || {};
      let lynch = "";
      if (L.category) lynch = "Lynch category: " + L.category + (L.basis ? " (" + L.basis + ")" : "") + ".";
      if (clsfn.yfinance_industry && clsfn.tv_industry && clsfn.yfinance_industry !== clsfn.tv_industry) {
        lynch += " Yahoo lists the industry as " + clsfn.yfinance_industry + ". TradingView lists " + clsfn.tv_industry + ". The Lynch tag uses the TradingView industry; the two vendors disagree, so do not treat the category as a confirmed business line.";
      }
      const sizeNote = (t === "SEZL" && (h.size_usd_nov11 === "insufficient data" || h.size_usd_nov11 == null))
        ? "<p>Position size is insufficient data, so this page does not size a share count.</p>" : "";
      return '<article class="card hold-card">' +
        '<div class="hd"><span class="tkr"><a href="#/stock/' + encodeURIComponent(t) + '">' + esc(t) + "</a></span><span class=\"verdict " + d.key + "\">" + esc(d.title) + "</span></div>" +
        '<div class="meta-row"><div><span class="lbl">Live</span><span class="v">' + money(live.last_price) + "</span><div class=\"name\">" + esc(live.as_of || "intraday") + "</div></div>" +
        "<div><span class=\"lbl\">Last complete close</span><span class=\"v\">" + money(px.close) + "</span><div class=\"name\">" + esc(px.last_complete_close_date || "") + "</div></div>" +
        "<div><span class=\"lbl\">Score</span><span class=\"v\">" + (comp.score != null ? esc(comp.score) : "—") + "</span><div class=\"name\">enter " + esc(comp.enter) + " / exit " + esc(comp.exit) + "</div></div>" +
        "<div><span class=\"lbl\">Swap line</span><span class=\"v\">" + money(swap.level) + "</span><div class=\"name\">" + esc(swap.binding_average || "") + (swap.close_vs_line_pct != null ? " · " + (swap.close_vs_line_pct >= 0 ? "+" : "") + swap.close_vs_line_pct + "% vs close" : "") + "</div></div></div>" +
        "<p><strong>Why.</strong> " + esc(d.why) + "</p>" +
        "<p>" + esc(earnLine) + (books ? " " + esc(books) : "") + "</p>" +
        (lynch ? "<p>" + esc(lynch) + "</p>" : "") + sizeNote + "</article>";
    }).join("");
    return '<p class="kicker" style="margin-top:18px">Research only · not a trade ticket · no journal</p>' +
      "<h1>Holdings cockpit</h1>" +
      '<p class="lede">Four names you already hold: SEZL, MU, CRDO and PLTR. A swap line is the higher of the 50-day and 200-day averages (the last complete close must clear both). Combined score enter 72 / exit 68. The 2x replacement bar needs a known F-score and both growth and quality. As of ' + esc(data.as_of) + "; last complete close " + esc(data.prices_last_complete_close) + ". " +
      (semis.semis_pct_of_known != null ? "Semis are " + esc(semis.semis_pct_of_known) + "% of known-dollar holdings (SEZL size excluded as insufficient data)." : "") + "</p>" +
      '<div class="hold-grid">' +
        strip("Add", groups.add, "No name clears the add tests today.", groups.add.length ? "add" : "") +
        strip("Trim", groups.trim, "No name is in a price-rule trim zone today.", "") +
        strip("Wait", groups.wait, "No name is in wait.", groups.wait.length ? "wait" : "") +
        strip("Swap", groups.swap, "Nothing clears the 2x replacement bar today.", "") +
      "</div><div class=\"hold-detail\">" + cards + "</div>" +
      '<p class="foot-note">Rules are taken from the holdings cockpit file. This is research, not a trade call.</p>';
  }

  function gateOptions(raw) {
    if (!raw) return raw;
    const d = Object.assign({}, raw);
    const kept = [], rejected = [];
    (raw.calls || []).forEach((c) => {
      const leg = (c.legs && c.legs[0]) || {};
      const plan = c.plan || {};
      const why = [];
      if (leg.dte == null) why.push("Days to expiry is missing");
      else if (leg.dte < 45 || leg.dte > 90) why.push("Expiry is not in the 45-90 day swing window (this list is not the short-dated SPY playbook)");
      if (plan.rr != null && plan.rr < 2) why.push("Reward-to-risk to the first stock target is under 2:1 (books want at least 2:1)");
      if (c.cost != null && c.cost > 400) why.push("Premium is over the $400 cap");
      if (leg.delta != null && (leg.delta < 0.5 || leg.delta > 0.7)) why.push("Delta is outside 0.50-0.70");
      if (c.structure === "outright" && c.iv && c.iv.label === "rich") why.push("Implied volatility looks rich, so the books say do not buy naked premium");
      if (why.length) rejected.push({ t: c.t, name: c.name, why: why.join("; "), c: c });
      else {
        if (c.cost != null && c.cost < 250) c = Object.assign({}, c, { flags: (c.flags || []).concat(["Premium is under the $250 floor. One contract is shown as-is; this is a reminder, not a resized ticket."]) });
        kept.push(c);
      }
    });
    kept.sort((a, b) => {
      const ds = (b.score || 0) - (a.score || 0); if (ds) return ds;
      const fa = (a.flags || []).length, fb = (b.flags || []).length; if (fa !== fb) return fa - fb;
      return ((b.legs && b.legs[0] && b.legs[0].dte) || 0) - ((a.legs && a.legs[0] && a.legs[0].dte) || 0);
    });
    d.calls = kept.slice(0, 5);
    d.gated = { count: d.calls.length, rejected: rejected, overflow: kept.slice(5) };
    return d;
  }
  function renderOptions() {
    const raw = window.OPTION_PICKS;
    if (!raw) return '<p class="kicker" style="margin-top:18px">Research only</p><h1>Options</h1><p class="lede">The options snapshot is not loaded. No contracts are invented to fill the gap.</p>';
    const d = gateOptions(raw);
    const g = d.gated;
    const cards = (d.calls || []).map((c, i) => {
      const leg = (c.legs && c.legs[0]) || {};
      const plan = c.plan || {};
      const pr = c.premium || {};
      const st = STATUS_LBL[c.status] || c.status || "";
      const flags = (c.flags || []).map((f) => '<p class="why">' + esc(f) + "</p>").join("");
      const iv = c.iv && c.iv.label ? "IV vs realized: " + c.iv.label + (c.iv.method ? " (proxy; no one-year IV-rank history yet)" : "") : "IV rank not ready.";
      const tp = pr.tp1Pct != null
        ? ("TP1 at +" + pr.tp1Pct + "% (worth ~" + money(pr.tp1Value, 0) + "): sell 1/3 to 1/2 and move the stop to breakeven. TP2 at +" + pr.tp2Pct + "% (~" + money(pr.tp2Value, 0) + "): sell the rest.")
        : (plan.target != null ? "Stock target " + money(plan.target) + (plan.targetWhy ? " — " + plan.targetWhy : "") + (plan.rr != null ? ". Reward-to-risk " + plan.rr + ":1." : "") : "—");
      const title = c.structure === "debit spread" ? "Buy the " + (c.contract || "call spread") : "Buy the " + (c.contract || "call");
      return '<article class="card opt-card"><div class="card-hd"><span class="tkr"><a href="#/stock/' + encodeURIComponent(c.t) + '">' + (i + 1) + ". " + esc(c.t) + "</a></span><span class=\"chip " + (c.status === "near" ? "add" : "wait") + "\">" + esc(st) + "</span></div>" +
        '<div class="name">' + esc(c.name || "") + (c.score != null ? " · score " + esc(c.score) : "") + (c.price != null ? " · " + money(c.price) : "") + "</div>" +
        '<div class="contract">' + esc(title) + "</div>" +
        "<div>" + (c.cost != null ? "<strong>" + money(c.cost, 0) + "</strong> limit" : "") + (leg.mid != null ? " at " + money(leg.mid) + " mid" : "") + "</div>" +
        "<dl><dt>Entry</dt><dd>" + esc(plan.entry || "—") + "</dd><dt>Stop</dt><dd>" + esc(plan.stop || "—") + "</dd>" +
        "<dt>Take profit</dt><dd>" + esc(tp) + "</dd>" +
        "<dt>Contract</dt><dd>" + (leg.dte != null ? leg.dte + " days to expiry" : "") + (leg.delta != null ? " · delta " + Number(leg.delta).toFixed(2) : "") + (c.structure ? " · " + c.structure : "") + "</dd></dl>" +
        "<p class=\"why\">" + esc(iv) + "</p>" + '<h4 class="rigor-h">Contract quality</h4>' + optRigor(c) + flags + "</article>";
    }).join("");
    const dropped = [];
    if (g.overflow.length) dropped.push("<li><b>Cleared the filters but not in the top " + g.count + ":</b> " + esc(g.overflow.map((x) => x.t).join(", ")) + "</li>");
    const groups = {};
    g.rejected.forEach((x) => { (groups[x.why] = groups[x.why] || []).push(x.t); });
    Object.keys(groups).forEach((k) => dropped.push("<li><b>" + esc(k) + ":</b> " + esc(groups[k].join(", ")) + "</li>"));
    return '<p class="kicker" style="margin-top:18px">Research only · not a trade instruction</p>' +
      "<h1>Options watchlist</h1>" +
      '<p class="lede">A short, gated list: <b>' + g.count + " name" + (g.count === 1 ? "" : "s") + "</b> that clear the swing-call filters, each with one 45-90 day call, an entry, a stop, and take-profit targets. Budget reminder: $250-400 of premium per idea, limit orders at the mid — never a market order. Short-dated SPY and QQQ setups stay on the SPY playbook under More.</p>" +
      '<p class="note">Delayed snapshot, ' + esc(fmtCT(d.quotesFrom)) + (d.quotesTo ? " to " + esc(fmtCT(d.quotesTo)) : "") + ". " + esc(d.source || "Delayed quotes.") + " Check the price in your broker and use a limit order.</p>" +
      '<div class="rules"><div class="card rule"><h3>Budget</h3><p>$250-400 per idea. If one contract costs more, the card uses a spread that fits.</p></div><div class="card rule"><h3>Contract</h3><p>Delta 0.50-0.70, 45-90 days to expiry, avoiding earnings where possible.</p></div><div class="card rule"><h3>Exits</h3><p>Stop at about -35% of premium or the stop level. At +1R, sell 1/3 to 1/2 and move the stop to breakeven.</p></div></div>' +
      '<div class="opt-grid">' + (cards || "<p>No name cleared the swing-call filters today. The short list is shown as-is — names are not padded.</p>") + "</div>" +
      (dropped.length ? '<details class="more"><summary>Names that did not make the short list</summary><ul>' + dropped.join("") + "</ul></details>" : "") +
      (g.rejected.length ? '<h2 class="sec-h">Contract quality for every name in the snapshot (' + g.rejected.length + ' missed a filter)</h2><p class="lede">Shown so the chain data can be checked, not as picks. Each card says which filter it missed.</p><div class="opt-grid">' +
        g.rejected.map(function (x) {
          const c = x.c || {};
          return '<article class="card opt-card missed"><div class="card-hd"><span class="tkr"><a href="#/stock/' + encodeURIComponent(x.t) + '">' + esc(x.t) + '</a></span><span class="chip fail">Missed a filter</span></div>' +
            '<div class="name">' + esc(c.contract || "") + (c.cost != null ? " · " + money(c.cost, 0) : "") + "</div>" +
            '<p class="why"><b>Missed:</b> ' + esc(x.why) + "</p>" + optRigor(c) + "</article>";
        }).join("") + "</div>" : "") +
      '<p class="foot-note">' + esc(d.disclaimer || "Research only.") + "</p>";
  }

  function publicWindow(win) {
    if (!win) return { status: "insufficient data", reason: "No window in the file." };
    const rows = (win.rows || []).filter((r) => !r.backfilled && r.ret != null && r.spy != null);
    if (!rows.length) {
      return { status: "insufficient data", reason: win.status && win.status !== "ok" ? win.status : "No completed, non-backfilled cohorts yet." };
    }
    const avg = (k) => rows.reduce((s, r) => s + Number(r[k]), 0) / rows.length;
    const avgRet = avg("ret"), avgSPY = avg("spy");
    const qRows = rows.filter((r) => r.qqq != null);
    const avgQQQ = qRows.length ? qRows.reduce((s, r) => s + Number(r.qqq), 0) / qRows.length : null;
    return {
      status: "ok", cohorts: rows.length, positions: rows.reduce((s, r) => s + (r.positions || 0), 0),
      avgReturn: avgRet, excessVsSPY: avgRet - avgSPY, excessVsQQQ: avgQQQ == null ? null : avgRet - avgQQQ,
      hitRateVsSPY: rows.filter((r) => r.ret > r.spy).length / rows.length,
      worstCohortReturn: Math.min.apply(null, rows.map((r) => r.ret))
    };
  }
  function renderTrackRecord() {
    const P = window.PERFORMANCE;
    const PIT = window.PIT_V3;
    if (!P || !P.packs) return '<p class="kicker" style="margin-top:18px">Research only</p><h1>Track record</h1><p class="lede">Track record data is not loaded. No figures are invented to fill the gap.</p>';
    const W = [["1w", "1 week (5 trading days)"], ["4w", "4 weeks (20 trading days)"], ["12w", "12 weeks (60 trading days)"]];
    const snaps = P.snapshots || [];
    const missing = P.missingCaptures || [];
    const nov27 = missing.find((m) => m.date === "2026-11-27");
    const order = [];
    PACK_GROUPS.forEach(function (g) { g[1].forEach(function (id) { if (P.packs[id]) order.push(id); }); });
    Object.keys(P.packs).forEach(function (id) { if (order.indexOf(id) === -1) order.push(id); });
    let body = "";
    order.forEach(function (pid) {
      const r = P.packs[pid];
      body += "<tr><td class=\"pack\">" + esc(r.name || pid) + "</td>";
      W.forEach(function (pair) {
        const w = pair[0];
        const x = publicWindow((r.windows || {})[w]);
        if (x.status !== "ok") {
          const why = w === "12w" ? "12 weeks have not elapsed yet, so this column is insufficient data." : (x.reason || "insufficient data");
          body += "<td><b>insufficient data</b><small>" + esc(why) + "</small></td>";
          return;
        }
        body += "<td><div class=\"" + numCls(x.avgReturn * 100) + "\" style=\"font-size:18px;font-weight:700\">" + pct(x.avgReturn * 100) + "</div>" +
          "<div>vs SPY <b class=\"" + numCls(x.excessVsSPY * 100) + "\">" + pct(x.excessVsSPY * 100) + "</b></div>" +
          "<div>vs QQQ <b class=\"" + numCls((x.excessVsQQQ || 0) * 100) + "\">" + (x.excessVsQQQ == null ? "—" : pct(x.excessVsQQQ * 100)) + "</b></div>" +
          "<div>Hit rate vs SPY <b>" + (x.hitRateVsSPY * 100).toFixed(0) + "%</b></div>" +
          "<div>Worst cohort <b class=\"" + numCls(x.worstCohortReturn * 100) + "\">" + pct(x.worstCohortReturn * 100) + "</b></div>" +
          "<small>" + x.cohorts + " completed cohort" + (x.cohorts === 1 ? "" : "s") + " · " + x.positions + " positions · backfill excluded</small></td>";
      });
      body += "</tr>";
    });
    const site = (PIT && PIT.site) || {};
    const pitBox = site.headline ? '<div class="headline"><strong>' + esc(site.headline) + ".</strong> " + esc(site.why || "") + (site.highest_dsr != null ? " Highest deflated Sharpe in the file is " + esc(site.highest_dsr) + " (" + esc((PIT && PIT.site && P.packs[site.highest_dsr_pack] && P.packs[site.highest_dsr_pack].name) || packName(site.highest_dsr_pack) || site.highest_dsr_pack) + "). " : "") + (site.probabilities_label ? "Probabilities are a " + esc(site.probabilities_label) + (site.calibrated_after ? " until about " + esc(site.calibrated_after) : "") + "." : "") + ' <a href="#/validation">Full validation</a></div>' : "";
    const novNote = "The Thanksgiving Friday half-day (November 27, 2026) is excluded from this history. Membership for that session was not invented. Early October snapshots that were reconstructed later from saved Finviz captures are also left out of the headline averages.";
    return '<p class="kicker" style="margin-top:18px">Research only · not a track record of live trades</p>' +
      "<h1>Public track record versus SPY and QQQ</h1>" +
      '<p class="lede">Each pack is an equal-weight list, entered at that snapshot day’s close and held for 1 week, 4 weeks, or 12 weeks. Headline averages use only completed, non-backfilled snapshots. Last complete close used: <b>' + esc(P.lastClose || "—") + "</b>. Built " + esc(fmtCT(P.generatedAt)) + ".</p>" +
      pitBox +
      '<p class="note">' + esc(novNote) + "</p>" +
      '<div class="perf-pills"><span class="chip">' + snaps.filter(function (s) { return !s.backfilled; }).length + " forward snapshots</span>" +
      '<span class="chip">' + snaps.filter(function (s) { return s.backfilled; }).length + " reconstructed Oct snapshots, excluded from the averages</span></div>" +
      '<div class="tbl-wrap"><table class="board perf-table" aria-label="Pack track record versus SPY and QQQ, backfill excluded"><thead><tr><th>Pack</th>' + W.map(function (p) { return "<th>" + esc(p[1]) + "</th>"; }).join("") + "</tr></thead><tbody>" + body + "</tbody></table></div>" +
      '<p class="tbl-note">Hit rate is the share of completed, non-backfilled cohorts that beat SPY. “Worst cohort” is the weakest completed horizon return in that set — it is not a path drawdown. Approved v2.1 pack definitions were not changed in this rebuild.</p>' +
      renderNSeriesNote();
  }
  function renderNSeriesNote() {
    const N = window.N_PACKS;
    const start = (N && N.seriesStart) || "2026-11-30";
    const ready = N && N.official;
    return '<article class="card panel" style="margin-top:22px"><h2>N1–N8 series (separate history)</h2>' +
      "<p>The new screens start on " + esc(start) + ". They are <strong>not</strong> spliced onto the v2.1 or TTF×Books averages above, and no backfilled membership was invented for earlier dates. " +
      (ready
        ? "The first official post-close capture is on file. One-week, four-week, and twelve-week windows will stay insufficient data until those horizons actually elapse."
        : "The first official capture is still pending the post-close Finviz run, so N-pack track-record windows are Not ready.") +
      ' See <a href="#/screens">N1–N8 screens</a>.</p></article>';
  }

  function renderValidation() {
    const P = window.PIT_V3;
    if (!P) return "<h1>Validation</h1><p class=\"lede\">Point-in-time data is not loaded. No result is invented.</p>";
    const site = P.site || {};
    return '<p class="kicker" style="margin-top:18px">Research only</p><h1>Point-in-time validation</h1>' +
      '<div class="headline"><strong>' + esc(site.headline || "No statistically supported beat yet") + ".</strong> " + esc(site.why || "") + "</div>" +
      '<p class="lede">As of ' + esc(P.as_of || "") + ". Prices through " + esc(P.prices_through || "") + ". Deflated Sharpe at or above 0.95 would be a strong result; under 0.5 is treated as noise in this file. Highest in the file: " + esc(site.highest_dsr) + " (" + esc(site.highest_dsr_pack || "") + "). Probabilities are a " + esc(site.probabilities_label || "model estimate") + " until about " + esc(site.calibrated_after || "2026-12-23") + ".</p>" +
      '<details class="more"><summary>Learn more</summary><p>' + esc(((P.caveats || []).join(" ")) || (P.disclaimer || "Method notes are in the PIT file.")) + " November 27 backfill is excluded. The N1–N8 series starts 2026-11-30 and is not spliced onto this v2.1 history.</p></details>";
  }

  function renderExits() {
    const E = window.EXIT_DECAY;
    if (!E) return "<h1>Exits and edge decay</h1><p class=\"lede\">Exit-decay data is not loaded. No result is invented.</p>";
    const em = E.exited && E.exited.mean_excess_pct;
    const sm = E.stayed && E.stayed.mean_excess_pct;
    return '<p class="kicker" style="margin-top:18px">Research only</p><h1>Exits and edge decay</h1>' +
      '<p class="lede">What happened after names left a pack or crossed the 72 / 68 score lines, as recorded in the file. As of ' + esc(E.as_of || "") + ".</p>" +
      '<div class="cols-3"><article class="card"><h2 style="margin:0 0 6px;font-size:15px">Exited</h2><div class="px ' + numCls(em) + '">' + (em != null ? pct(em) : "insufficient data") + "</div><p class=\"why\">Mean excess vs SPY for names that left, when the file has it.</p></article>" +
      '<article class="card"><h2 style="margin:0 0 6px;font-size:15px">Stayed</h2><div class="px ' + numCls(sm) + '">' + (sm != null ? pct(sm) : "insufficient data") + "</div><p class=\"why\">Mean excess vs SPY for names that stayed.</p></article>" +
      '<article class="card"><h2 style="margin:0 0 6px;font-size:15px">Note</h2><p class="why">' + esc(E.disclaimer || "This is a research comparison, not a trade instruction.") + "</p></article></div>";
  }

  function renderBooks() {
    const B = window.BOOKS_R3;
    const rules = (B && B.rules) || [];
    const by = {};
    rules.forEach(function (r) {
      const k = r.bookId || r.book;
      if (!by[k]) by[k] = { title: r.book, rows: [] };
      by[k].rows.push(r);
    });
    const books = Object.keys(by).map(function (k) {
      const b = by[k];
      const lis = b.rows.map(function (r) {
        return "<li><strong>" + esc(r.id) + ".</strong> " + esc(r.rule) + " — " + esc(r.test) +
          " <span class=\"muted\">(" + esc(r.kind) + (r.usedIn && r.usedIn.length ? "; " + r.usedIn.join(", ") : "") + ")</span><br><span class=\"cite\">" + esc(r.source) + "</span></li>";
      }).join("");
      return "<article class=\"card panel book-card\"><h2>" + esc(b.title) + "</h2><ul>" + lis + "</ul></article>";
    }).join("");
    return '<p class="kicker" style="margin-top:18px">Research only · legal sources only</p><h1>Book rules</h1>' +
      '<p class="lede">The 18 scoring rules already on this site stay in force, and v2.1 pack definitions were not changed. Below are the R3 extracts from 12 works, written only from author, publisher, company, foundation, or faculty sources already allowed in the library policy. Full texts still under copyright that are not on this box were not downloaded. Missing page numbers and missing filing inputs are labeled, not invented.</p>' +
      (books || "<p>Book-rule file is not loaded.</p>") +
      '<p class="tbl-note">Citations and the full write-up live in library/BOOKS-RULES-R3.md. Options rules remain in BOOKS-RULES-OPTIONS.md. Atlas can later upload purchased PDFs to add page citations.</p>' +
      '<div class="more-list"><a href="legacy.html#/books"><h3>Older books-alignment page</h3><p>The previous alignment view, kept as a legacy tool.</p></a></div>';
  }
  function renderScreens() {
    const N = window.N_PACKS;
    if (!N) return '<p class="kicker" style="margin-top:18px">Research only</p><h1>Screens</h1><p class="lede">The N-pack file is not loaded. No membership is invented.</p>';
    const status = N.official ? ("First official capture " + (N.asOf ? fmtCT(N.asOf) : "on file") + ".") :
      (N.firstCaptureStatus === "pending-post-close" ? "First official capture is the post-close Finviz run today. Membership is Not ready until that capture lands. No backfill was invented." :
        "A capture is on file but is not yet the official post-close stamp.");
    const cards = (N.packs || []).map(function (p) {
      const members = (p.tickers || []).map(function (t) {
        return '<a href="#/stock/' + encodeURIComponent(t) + '">' + esc(t) + "</a>";
      }).join(", ");
      const near = (p.nearMiss || []).slice(0, 8).map(function (n) {
        return "<li><a href=\"#/stock/" + encodeURIComponent(n.ticker) + "\">" + esc(n.ticker) + "</a> — " + esc(n.why) + "</li>";
      }).join("");
      const dropped = (p.filtersDroppedByFinviz || []).length ? "<p class=\"note\">Finviz dropped filters: " + esc(p.filtersDroppedByFinviz.join(", ")) + ".</p>" : "";
      return '<article class="card panel"><div class="hd"><h2 style="margin:0">' + esc(p.code + " · " + p.name) + "</h2><span class=\"chip\">" +
        (p.status === "captured" ? (p.count + " names") : "Not ready") + "</span></div>" +
        "<p>" + esc(p.purpose || "") + "</p>" +
        (p.status === "captured" ? ("<p>" + (members || "<span class=\"miss\">No name cleared the post-filters.</span>") + "</p>" +
          (p.finvizCount != null ? "<p class=\"muted\">Finviz pre-filter: " + p.finvizCount + " names (capped at 200). Post-filters then applied.</p>" : "") +
          (near ? "<details class=\"more\"><summary>Near misses (" + p.nearMiss.length + ")</summary><ul>" + near + "</ul></details>" : ""))
          : "<p class=\"miss\">Membership is Not ready until the first official capture.</p>") +
        dropped +
        '<details class="more"><summary>Filters and sources</summary><p>' + esc((p.mapsTo || []).join(" · ")) + "</p>" +
        (p.publicUrl ? "<p><a href=\"" + esc(p.publicUrl) + "\" target=\"_blank\" rel=\"noopener\">Finviz public URL</a></p>" : "") +
        ((p.postFilters || []).map(function (f) { return "<p>" + esc(f.rule || f) + "</p>"; }).join("")) + "</details></article>";
    }).join("");
    const plan = N.s1s6 || {};
    const s5 = N.s5Lab || {};
    const s6 = N.s6Context || {};
    const s5list = (s5.tickers || []).slice(0, 36).map(function (t) { return '<a href="#/stock/' + encodeURIComponent(t) + '">' + esc(t) + "</a>"; }).join(", ");
    return '<p class="kicker" style="margin-top:18px">Research only · new series, not spliced onto v2.1 history</p><h1>N1–N8 screens</h1>' +
      '<p class="lede">' + esc(N.note || "") + " " + esc(status) + ' Frozen v2.1 and TTF×Books packs still run in parallel and still feed the public track record.</p>' +
      cards +
      '<h2 style="font-size:18px;margin-top:28px">S1–S6 in the interface</h2>' +
      "<ul class=\"plan-list\">" +
        "<li><strong>S1 Pullback to trend</strong> — " + esc(plan.s1 || "Retired as a pack; setup overlay only.") + "</li>" +
        "<li><strong>S2 Earnings momentum</strong> — " + esc(plan.s2 || "Promoted to N6.") + "</li>" +
        "<li><strong>S3 RS leaders</strong> — " + esc(plan.s3 || "Merged into N5 as a badge.") + "</li>" +
        "<li><strong>S4 Base breakout</strong> — " + esc(plan.s4 || "Merged into N5 as a badge.") + "</li>" +
        "<li><strong>S5 Oversold quality</strong> — " + esc(plan.s5 || "Isolated higher-risk lab.") + " " +
          (s5.count ? (s5.count + " names today (not mixed into the Top 5): " + s5list) : "List is Not ready.") + "</li>" +
        "<li><strong>S6 Sector rotation</strong> — " + esc(plan.s6 || "Retired as a pack; market context only.") +
          (s6.count ? " (" + s6.count + " names kept as context, not as a membership pack)." : "") + "</li>" +
      "</ul>" +
      '<p class="tbl-note">The underlying S1–S6 capture files are still saved. They are just not shown as peer packs on this page or in the Top 5.</p>';
  }
  function renderGate() {
    const G = window.GATE_SUMMARY;
    if (!G) return "<h1>Quality gate</h1><p class=\"lede\">The quality-gate sample is not loaded.</p>";
    const n = (G.tickers || []).length;
    const pass = (G.tickers || []).filter(function (t) { return t.status === "pass"; }).length;
    return '<p class="kicker" style="margin-top:18px">Research only</p><h1>Quality gate</h1>' +
      '<p class="lede">' + esc(G.disclaimer || "Mechanical FCF and PEG pass on a pack sample. Not a second score for every name.") + " Generated " + esc(fmtCT(G.generatedAt)) + ". " + pass + " of " + n + " names in today’s sample passed.</p>" +
      '<p class="tbl-note">Names not in the sample are labeled “Gate not in today’s sample” on Today — that is not a fail, and not a pass.</p>';
  }
  function renderMarket() {
    const M = window.MARKET;
    if (!M) return "<h1>Market news</h1><p class=\"lede\">Market headlines are not loaded. None are invented.</p>";
    const items = (function () {
      if (M.headlines) return M.headlines;
      if (M.items) return M.items;
      if (M.stories) return M.stories;
      const sec = M.sections;
      const out = [];
      const pushSec = function (v) {
        if (!v) return;
        if (Array.isArray(v)) v.forEach(pushSec);
        else if (Array.isArray(v.items)) v.items.forEach(function (it) { out.push(it); });
        else if (v.title || v.headline) out.push(v);
      };
      pushSec(sec);
      return out;
    })();
    const lis = items.slice(0, 20).map(function (h) {
      const t = h.title || h.headline || "";
      const src = h.source || h.publisher || "";
      const href = h.url || h.link || "";
      return "<li>" + (href ? '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + esc(t) + "</a>" : esc(t)) + '<span class="src">' + esc(src) + (h.publishedAt || h.time ? " · " + esc(fmtCT(h.publishedAt || h.time)) : "") + "</span></li>";
    }).join("");
    return '<p class="kicker" style="margin-top:18px">Research only</p><h1>Market news</h1>' +
      '<p class="lede">' + esc(M.disclaimer || "Headlines are cited from live sources at fetch time; never fabricated.") + " As of " + esc(fmtCT(M.updatedAt)) + ".</p>" +
      (lis ? "<ul class=\"mkt-list\">" + lis + "</ul>" : "<p>No headlines in the file.</p>");
  }
  function renderMore() {
    return '<p class="kicker" style="margin-top:18px">Research only</p><h1>More</h1>' +
      '<p class="lede">The short list. Older lab tools are still reachable, just not on the home screen.</p>' +
      '<div class="more-list">' +
        '<a class="m-only" href="#/holdings"><h3>Holdings cockpit</h3><p>SEZL, MU, CRDO and PLTR: add, trim or wait rules, swap lines, gates and earnings.</p></a>' +
        '<a class="m-only" href="#/options"><h3>Options watchlist</h3><p>Ranked research contracts with liquidity, delta and days to expiry. Not orders.</p></a>' +
        '<a class="m-only" href="#/performance"><h3>Track record</h3><p>Each pack versus SPY and QQQ at 1, 4 and 12 weeks, backfill excluded.</p></a>' +
        '<a href="#/trends"><h3>Market read</h3><p>Which sectors and themes crowd the board versus the whole market, what drives them, and the news that may be carrying them. Rebuilt on each refresh.</p></a>' +
        '<a href="#/earnings"><h3>Earnings calendar</h3><p>Holdings and board names reporting in the next 14 days, plus recent reports with a PEAD flag. Dates are sourced or n/a.</p></a>' +
        '<a href="#/validation"><h3>Validation</h3><p>Point-in-time results. No statistically supported beat is claimed until the file says so.</p></a>' +
        '<a href="#/exits"><h3>Exits and decay</h3><p>What the file shows after names leave a pack or cross 72 / 68.</p></a>' +
        '<a href="#/screens"><h3>N1–N8 screens</h3><p>The new lineup, running in parallel with frozen v2.1 packs. S1–S6 are retired, merged, or isolated here — their files are kept.</p></a>' +
        '<a href="#/books"><h3>Books</h3><p>R3 rule extracts from 12 works, with legal citations. The 18 existing scoring rules stay in force.</p></a>' +
        '<a href="legacy.html#/spy"><h3>SPY playbook</h3><p>Short-dated index context. This is not the 45-90 day swing-call list.</p></a>' +
        '<a href="#/gate"><h3>Quality gate</h3><p>Today’s mechanical sample — pass, fail, or not in the sample.</p></a>' +
        '<a href="#/market"><h3>Market news</h3><p>Cited headlines, when the market file is present.</p></a>' +
      "</div>" +
      "<h2 style=\"font-size:18px\">Send feedback</h2><form class=\"fb\" id=\"fb-form\">" +
        '<label>Your name (optional)<input name="name" autocomplete="name"></label>' +
        '<label>Your email (optional)<input name="email" type="email" autocomplete="email"></label>' +
        '<label>Message<textarea name="message" rows="4" required placeholder="What should we fix or add?"></textarea></label>' +
        '<button type="submit">Open email draft</button></form>' +
      '<details class="more" style="margin-top:28px"><summary>Older research tools</summary>' +
      '<p>These are the previous lab views, kept for reference. They are not the daily brief.</p>' +
      '<div class="more-list">' +
        '<a href="legacy.html#/lab"><h3>Research lab (legacy)</h3><p>The old tool grid, unchanged.</p></a>' +
        '<a href="legacy.html#/watchlist"><h3>Old watchlist page</h3><p>The previous full list view, now folded into Today’s board.</p></a>' +
        '<a href="legacy.html#/table"><h3>Table / compare</h3><p>Legacy compare table.</p></a>' +
        '<a href="legacy.html#/screens"><h3>Six screens and investor presets (legacy files)</h3><p>S1–S6 and A–F files are still captured. The main site now uses N1–N8, with S1–S6 retired, merged, or isolated.</p></a>' +
      "</div></details>";
  }

  function thesisOf(t) {
    const T = window.THESIS_CARDS;
    const cards = (T && T.cards) || [];
    return cards.find(function (c) { return c.ticker === t; }) || null;
  }
  function crdoNotes() {
    const C = window.CRDO_PREPRINT;
    if (!C || !C.event) return "";
    const ev = C.event;
    const th = C.thesis_checks || {};
    const item = function (x) { return typeof x === "string" ? x : (x.text || x.label || ""); };
    const weaken = (th.weakens || []).map(function (x) { return "<li>" + esc(item(x)) + "</li>"; }).join("");
    const strengthen = (th.strengthens || []).map(function (x) { return "<li>" + esc(item(x)) + "</li>"; }).join("");
    const px = C.price || {};
    const sc = C.score || {};
    return '<section class="verdict-box"><p><strong>Pre-print notes.</strong> ' + esc(ev.quarter || "Earnings") + " after the close on " + esc(weekdayDate(ev.date)) + ". " +
      (ev.call ? "Call " + esc(ev.call) + ". " : "") +
      (px.last_official_close != null || px.last != null ? "Last official close in the pre-print file: " + money(px.last_official_close || px.last) + ". " : "") +
      (sc.score != null ? "The pre-print still cites combined score " + esc(sc.score) + " from the prior scores file (" + esc(sc.status || "") + "); that file is not today’s refresh." : "") +
      "</p>" +
      (weaken ? "<p><strong>What would weaken the read</strong></p><ul>" + weaken + "</ul>" : "") +
      (strengthen ? "<p><strong>What would strengthen the read</strong></p><ul>" + strengthen + "</ul>" : "") +
      "<p class=\"why\">Research only. Internal script paths are kept off this page. Wired from the Nov 30 pre-print card, " + esc(C.generated || "") + ".</p></section>";
  }
  function renderTicker(t) {
    const s = stockOf(t);
    const rec = scoreRec(t);
    const H = window.HOLDINGS_COCKPIT && window.HOLDINGS_COCKPIT.holdings && window.HOLDINGS_COCKPIT.holdings[t];
    const bar = H && window.HOLDINGS_COCKPIT.replacement_bar_2x && window.HOLDINGS_COCKPIT.replacement_bar_2x.by_holding && window.HOLDINGS_COCKPIT.replacement_bar_2x.by_holding[t];
    const dec = H ? decisionOf(t, H, bar) : null;
    const card = thesisOf(t);
    const L = (window.LYNCH_TAGS && window.LYNCH_TAGS.tickers && window.LYNCH_TAGS.tickers[t]) || (H && H.lynch) || (card && card.lynchCategory) || null;
    const peers = window.PEERS_DATA && window.PEERS_DATA.tickers && window.PEERS_DATA.tickers[t];
    const name = (s && s.name) || (rec && rec.name) || t;
    const livePx = H && H.price && H.price.live && H.price.live.last_price != null ? H.price.live.last_price : (s && s.price);
    const liveAs = H && H.price && H.price.live && H.price.live.as_of ? H.price.live.as_of : (window.FRESHNESS && window.FRESHNESS.dataAsOfLabel);
    const closePx = H && H.price ? H.price.close : null;
    const closeAs = H && H.price ? H.price.last_complete_close_date : (window.SCORES && window.SCORES.lastCompleteClose);
    const score = (H && H.composite && H.composite.score != null) ? H.composite.score : scoreOf(t);
    const enter = (H && H.composite && H.composite.enter) || ((window.SCORES && window.SCORES.hysteresis && window.SCORES.hysteresis.enter) || 72);
    const exit = (H && H.composite && H.composite.exit) || ((window.SCORES && window.SCORES.hysteresis && window.SCORES.hysteresis.exit) || 68);
    const chg = s && s.changePct;
    const verdictKey = dec ? dec.key : "watch";
    const verdictTitle = dec ? dec.title : "Watch";
    const why = [];
    if (dec) why.push(dec.why);
    else {
      if (score != null) why.push("Combined score is " + score + " (enter " + enter + ", exit " + exit + ").");
      const scn = s ? screensOf(s) : [];
      const nears = nearMissesOf(t);
      const srcChips = sourceChipsOf(s || { ticker: t });
      if (scn.length) why.push("Clears " + scn.length + " screen" + (scn.length === 1 ? "" : "s") + ": " + scn.map(packName).join(", ") + ".");
      if (nears.length) why.push("Near miss" + (nears.length === 1 ? "" : "es") + ": " + nears.map(function (n) { return (n.code || n.name) + " — " + n.why; }).join("; ") + ".");
      if (srcChips.length) why.push("Also listed from: " + srcChips.map(function (c) { return c.label; }).join(", ") + ".");
      if (!scn.length && !nears.length && !srcChips.length) why.push("This name is on the board, but the loaded files do not say which screen or source placed it here. Membership was not invented.");
    }
    const nHits = nPacks().filter(function (p) { return (p.tickers || []).indexOf(t) !== -1; });
    if (nHits.length) why.push("In the new series: " + nHits.map(function (p) { return p.code + " " + p.name; }).join(", ") + ".");
    const bdg = badgesOf(t);
    if (bdg.length) why.push("Setup badges: " + bdg.join("; ") + ".");
    if (card && card.thesis) why.push(String(card.thesis).split("|")[0].trim());
    const risks = [];
    if (H && H.swap_line && H.swap_line.status === "above line" && livePx != null && H.price && livePx < H.price.close) {
      risks.push("The live print (" + money(livePx) + ") is already below the last complete close (" + money(H.price.close) + "). A complete close back under the swap line would change the call.");
    }
    const semis = window.HOLDINGS_COCKPIT && window.HOLDINGS_COCKPIT.semis_concentration && window.HOLDINGS_COCKPIT.semis_concentration.marked_to_last_close;
    if (H && semis && semis.semis_pct_of_known != null) {
      risks.push("Semis are " + semis.semis_pct_of_known + "% of known-dollar holdings — a concentration note, not a trim ticket.");
    }
    if (t === "SEZL" && H && (H.size_usd_nov11 === "insufficient data" || H.size_usd_nov11 == null)) {
      risks.push("Position size is insufficient data, so this page does not size a share count.");
    }
    (card && card.risks || []).slice(0, 3).forEach(function (r) { risks.push(r); });
    risks.push("A Beneish M-score is Not ready — the eight filing ratios are not computed in the current file, so no manipulation flag is shown.");
    if (!risks.length) risks.push("Inputs that would change the call are listed below when the file has them. Missing inputs are not filled in.");
    const change = ((card && (card.whatWouldChangeTheThesis || card.invalidation)) || []).slice();
    if (score != null) change.unshift("A combined score drop below " + exit + " would hit the exit line.");
    if (H && H.swap_line && H.swap_line.level != null) change.unshift("A complete session close below " + money(H.swap_line.level) + " (the swap line) would move a holding to Wait.");

    const kn = (card && card.keyNumbers) || {};
    const fam = rec && rec.families;
    const fac = rec && rec.factors;
    const valPeer = kn.peerValuation || (peers && { ev_sales: peers.ev_sales, pe: peers.pe, peg: peers.peg });
    const valText = valPeer && valPeer.pe && valPeer.pe.value != null
      ? ("P/E " + Number(valPeer.pe.value).toFixed(1) + " vs peer median " + Number(valPeer.pe.peer_median).toFixed(1) + (valPeer.pe.premium_vs_median_pct != null ? " (" + (valPeer.pe.premium_vs_median_pct > 0 ? "+" : "") + valPeer.pe.premium_vs_median_pct + "%)" : ""))
      : "Not ready";
    const valSub = "Versus its own history: Not ready — this file does not keep a history of this name’s valuation multiples, so no percentile is invented. " +
      (valPeer && valPeer.pe && valPeer.pe.value != null
        ? "Versus peers: other board names in the same TradingView industry."
        : "Versus peers: Not ready — peer multiples were not in the loaded files for this name.");
    const fscoreVal = (kn.fScore && kn.fScore.value != null) ? kn.fScore.value : (rec && rec.fscore);
    const qFam = fam && fam.quality != null ? fam.quality : (fac && fac.quality);
    const qVal = fscoreVal != null && qFam != null ? ("F " + fscoreVal + " · quality " + qFam) : (fscoreVal != null ? ("F-score " + fscoreVal) : (qFam != null ? String(qFam) : "Not ready"));
    const gpa = rec && rec.metrics && rec.metrics.gpa;
    const qSub = (fscoreVal != null ? "Piotroski F-score from the combined file. " : "A numeric F-score is Not ready for this name. ") +
      (qFam != null ? "Quality family score " + qFam + " is a provisional combined-file reading. " : "") +
      (gpa != null ? "Gross profits/assets " + Number(gpa).toFixed(2) + " (Novy-Marx; books cut is 0.33)." : "Gross profitability is Not ready.");
    const gVal = (kn.forwardGrowth && kn.forwardGrowth.next_fy_eps_growth_pct != null) ? (Number(kn.forwardGrowth.next_fy_eps_growth_pct).toFixed(1) + "% fwd EPS") : (fam && fam.growth != null ? String(fam.growth) : (fac && fac.growth != null ? String(fac.growth) : "Not ready"));
    const gSub = (kn.revenueGrowth && kn.revenueGrowth.latest_quarter_yoy_pct != null) ? ("Latest quarter revenue +" + kn.revenueGrowth.latest_quarter_yoy_pct + "% YoY" + (kn.revenueGrowth.latest_quarter_frame ? " (" + kn.revenueGrowth.latest_quarter_frame + ")" : "") + ".") : (fam || fac ? "Growth family or factor score from the combined file." : "A standalone growth score was not in the file.");
    const tech = rec && rec.tech;
    const tt = rec && rec.trendTemplate;
    const swap = H && H.swap_line;
    const setupVal = swap && swap.status ? (swap.status === "above line" ? "Above swap" : "Below swap") : (tech && tech.aboveSma200 ? "Above 200-day" : (tech ? "See file" : "Not ready"));
    const setupSub = swap && swap.close_vs_line_pct != null
      ? ("Last complete close " + (swap.close_vs_line_pct >= 0 ? "+" : "") + swap.close_vs_line_pct + "% vs " + money(swap.level) + " (" + (swap.binding_average || "swap line") + ")." + (tt != null ? " SEPA / trend-template bits in the combined file: " + tt + " of 7." : " A full SEPA checklist is not scored as a verdict here."))
      : (tt != null ? ("Trend-template bits in the combined file: " + tt + " of 7.") : "A SEPA / trend-template checklist is not in the file for this name.");

    const clsfn = (H && H.classification) || {};
    let lynchHtml = "<p>Lynch category is not in the file for this name.</p>";
    if (L && (L.category || typeof L === "string")) {
      const cat = L.category || L;
      lynchHtml = "<p>Lynch category: <strong>" + esc(cat) + "</strong>" + (L.basis ? " — " + esc(L.basis) : "") + ".</p>";
    }
    if (clsfn.yfinance_industry && clsfn.tv_industry && clsfn.yfinance_industry !== clsfn.tv_industry) {
      lynchHtml += "<p>Yahoo lists the industry as " + esc(clsfn.yfinance_industry) + ". TradingView lists " + esc(clsfn.tv_industry) + (clsfn.tv_sector ? " (" + esc(clsfn.tv_sector) + ")" : "") + ". The Lynch tag uses the TradingView industry. The two vendors disagree, so do not treat the category as a confirmed business line.</p>";
    } else if (peers && peers.industry) {
      lynchHtml += "<p>Industry in the peers file: " + esc(peers.industry) + (peers.sector ? " · " + esc(peers.sector) : "") + ".</p>";
    }

    let dilHtml = "<p>Dilution and financing chips were not loaded or not flagged.</p>";
    const DIL = window.DILUTION_CHIPS || {};
    const drec = (DIL.chips && DIL.chips[t]) || (DIL.holdings && DIL.holdings[t]) || (DIL.tickers && DIL.tickers[t]);
    const flags = drec && (Array.isArray(drec) ? drec : (drec.chips || drec.flags || drec.items));
    const shares = H && H.shares_yoy;
    const sharesInsuff = shares === "insufficient data" || (shares && shares.yfinance === "insufficient data") || (shares && shares.yfinance && shares.yfinance.yoy_change_pct == null && shares.yfinance.status === "insufficient data");
    if (flags && flags.length) {
      dilHtml = "<ul>" + flags.slice(0, 6).map(function (f) { return "<li>" + esc(typeof f === "string" ? f : (f.flag || f.label || "")) + "</li>"; }).join("") + "</ul>";
    } else if (window.DILUTION_CHIPS) {
      dilHtml = "<p>No financing chip in the " + esc(window.DILUTION_CHIPS.window_from || "90-day") + " to " + esc(window.DILUTION_CHIPS.window_to || "") + " window.</p>";
    }
    if (t === "SEZL" && H && (H.size_usd_nov11 === "insufficient data" || H.size_usd_nov11 == null)) {
      dilHtml += "<p>Position size is insufficient data, so this page does not size a share count.</p>";
    }

    const optPick = window.OPTION_PICKS && (window.OPTION_PICKS.calls || []).find(function (c) { return c.t === t; });
    const optGated = optPick && (gateOptions(window.OPTION_PICKS).calls || []).some(function (c) { return c.t === t; });
    const optEligible = !!optPick;
    const optHtml = optEligible
      ? "<p><b>" + esc(optPick.contract || "Contract n/a") + "</b> — " + (optGated ? "on today’s gated short list." : "in the snapshot but not on the gated short list (see the Options page for why).") + "</p>" + optRigor(optPick) + "<p><a href=\"#/options\">Options list</a> · research, not a trade instruction.</p>"
      : "<p>Not on today’s gated 45-90 day swing-call list. Options stay off this name unless those filters clear and IV inputs exist.</p>";

    const peerHtml = peers
      ? ("<p>EV/sales " + (peers.ev_sales && peers.ev_sales.value != null ? Number(peers.ev_sales.value).toFixed(2) + " vs median " + Number(peers.ev_sales.peer_median).toFixed(2) : "—") +
        ". P/E " + (peers.pe && peers.pe.value != null ? Number(peers.pe.value).toFixed(1) + " vs median " + Number(peers.pe.peer_median).toFixed(1) : "—") +
        ". PEG " + (peers.peg && peers.peg.value != null ? Number(peers.peg.value).toFixed(2) + " vs median " + Number(peers.peg.peer_median).toFixed(2) : "—") + ".</p>" +
        (peers.eps_revisions && peers.eps_revisions.status === "ok" && peers.eps_revisions["0y"]
          ? "<p>This-year EPS revisions: 7-day " + esc(peers.eps_revisions["0y"]["7d"] && peers.eps_revisions["0y"]["7d"].direction) + ", 30-day " + esc(peers.eps_revisions["0y"]["30d"] && peers.eps_revisions["0y"]["30d"].direction) + ". Street price targets are not used.</p>"
          : "<p>EPS revisions were not ready in the file.</p>"))
      : "<p>Peer valuation is not in the file for this name.</p>";

    const verdictLead = dec
      ? (dec.title + ", as a research ticket — not a trade instruction. " + dec.why + (t === "SEZL" && H && H.size_usd_nov11 === "insufficient data" ? " Position size is insufficient data, so this page does not size a share count." : ""))
      : ("Watch — research only, not a trade instruction. " + why.slice(0, 2).join(" "));

    const valShort = valPeer && valPeer.pe && valPeer.pe.value != null ? ("P/E " + Number(valPeer.pe.value).toFixed(0) + " vs " + Number(valPeer.pe.peer_median).toFixed(0)) : valText;

    return '<a class="back" href="#/today">← Today</a>' +
      '<div class="ticker-hd"><h1>' + esc(t) + "</h1><span style=\"color:var(--muted);margin-bottom:6px\">" + esc(name) + "</span>" + starHtml(t) +
      '<span class="verdict ' + (verdictKey === "add" ? "add" : "wait") + '">' + esc(verdictTitle) + "</span></div>" +
      '<div class="px-row"><div><div class="big">' + (livePx != null ? money(livePx) : "Quote missing") + (chg != null && livePx != null ? ' <span class="chg ' + numCls(chg) + '">' + pct(chg) + "</span>" : "") + '</div><div class="meta">Live / board quote · ' + esc(liveAs || "intraday") + " · delayed</div></div>" +
      (closePx != null ? "<div><div class=\"big\">" + money(closePx) + "</div><div class=\"meta\">Last complete close, " + esc(closeAs || "") + " · used for add/trim/wait rules</div></div>" : "") +
      "<div><div class=\"big\">" + (score != null ? esc(score) : "—") + "</div><div class=\"meta\">Combined score · enter " + esc(enter) + " / exit " + esc(exit) + "</div></div></div>" +
      '<section class="verdict-box"><p><strong>Verdict.</strong> ' + esc(verdictLead) + "</p></section>" + (t === "CRDO" ? crdoResultsHtml() : "") +
      (function () {
        const chipSrc = s || { ticker: t };
        const all = boardChipsOf(chipSrc);
        const nears = nearMissesOf(t);
        const nearList = nears.length
          ? "<ul>" + nears.map(function (n) { return "<li><strong>" + esc((n.code ? n.code + " " : "") + n.name) + ".</strong> " + esc(n.why) + "</li>"; }).join("") + "</ul>"
          : "";
        return '<section class="verdict-box screens-detail"><p><strong>Screens and sources.</strong></p><div class="chips">' + chipsCellHtml(all) + "</div>" + nearList + "</section>";
      })() +
      '<div class="cols-3"><article class="card panel"><h2>Why</h2><ul>' + why.slice(0, 3).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></article>" +
      '<article class="card panel"><h2>Risks</h2><ul>' + risks.slice(0, 4).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ul></article>" +
      '<article class="card panel"><h2>What would change the call</h2><ul>' + (change.slice(0, 5).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") || "<li>No change triggers were in the file.</li>") + "</ul></article></div>" +
      '<div class="cols-4"><article class="card stat"><div class="label">Valuation</div><div class="val">' + esc(valShort) + "</div><p>" + esc(valSub) + "</p></article>" +
      '<article class="card stat"><div class="label">Quality</div><div class="val">' + esc(qVal) + "</div><p>" + esc(qSub) + "</p></article>" +
      '<article class="card stat"><div class="label">Growth</div><div class="val">' + esc(gVal) + "</div><p>" + esc(gSub) + "</p></article>" +
      '<article class="card stat"><div class="label">Setup</div><div class="val">' + esc(setupVal) + "</div><p>" + esc(setupSub) + "</p></article></div>" +
      '<div class="chart-box" id="chart-box"><div class="ranges" id="chart-ranges">' +
        ["5D", "1M", "3M", "1Y"].map(function (r) { return '<button type="button" data-range="' + r + '"' + (state.chartRange === r ? ' class="is-on"' : "") + ">" + r + "</button>"; }).join("") +
      '</div><div id="chart-stage" class="chart-msg">Loading chart…</div><div class="chart-meta" id="chart-meta"></div></div>' +
      fitBlockHtml(t, rec, L, score) +
      '<div class="cols-3"><article class="card panel"><h2>Industry</h2>' + lynchHtml + "</article>" +
      '<article class="card panel"><h2>Dilution</h2>' + dilHtml + "</article>" +
      '<article class="card panel"><h2>Options</h2>' + optHtml + "</article></div>" +
      '<article class="card panel" style="margin-bottom:16px"><h2>Peers and EPS revisions</h2>' + peerHtml + "</article>" +
      '<p class="foot-note">Research only. Missing research slots are labeled, not filled in. Combined scores are provisional.</p>';
  }

  function drawChart(t) {
    const stage = document.getElementById("chart-stage");
    const meta = document.getElementById("chart-meta");
    if (!stage) return;
    const file = RANGE_FILE[state.chartRange] || "1mo";
    const url = "charts/" + encodeURIComponent(t) + "_" + file + ".json";
    stage.className = "chart-msg";
    stage.textContent = "Loading chart…";
    if (meta) meta.textContent = "";
    fetch(url, { cache: "no-cache" }).then(function (r) { return r.json(); }).then(function (j) {
      if (state.ticker !== t) return;
      if (!j || j.error || !(j.bars && j.bars.length)) {
        stage.textContent = "Chart unavailable" + (j && (j.detail || j.error) ? " (" + (j.detail || j.error) + ")" : " (no baked bars)") + ". No bars were invented.";
        return;
      }
      const bars = j.bars;
      const w = 1000, h = 220, pad = 16;
      const highs = bars.map(function (b) { return b.h; });
      const lows = bars.map(function (b) { return b.l; });
      const min = Math.min.apply(null, lows), max = Math.max.apply(null, highs);
      const span = (max - min) || 1;
      const x = function (i) { return pad + (i * (w - pad * 2)) / Math.max(bars.length - 1, 1); };
      const y = function (v) { return pad + (1 - (v - min) / span) * (h - pad * 2); };
      const d = bars.map(function (b, i) { return (i ? "L" : "M") + x(i).toFixed(1) + " " + y(b.c).toFixed(1); }).join(" ");
      const last = bars[bars.length - 1];
      stage.className = "";
      stage.innerHTML = '<svg class="chart-svg" viewBox="0 0 ' + w + " " + h + '" role="img" aria-label="Price chart"><path d="' + d + '" fill="none" stroke="#1e4fd7" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"/></svg>';
      if (meta) meta.textContent = (j.range || state.chartRange) + " · last " + money(last.c) + " · high " + money(Math.max.apply(null, highs)) + " · low " + money(Math.min.apply(null, lows)) + " · baked " + (j.asOf ? fmtCT(j.asOf) : "from the charts file") + (j.source ? " · " + j.source : "") + (j.stale ? " · labeled stale" : "");
    }).catch(function () {
      if (state.ticker !== t) return;
      stage.textContent = "Chart could not be loaded. No bars were invented.";
    });
  }

  function parseHash() {
    const h = (location.hash || "#/today").replace(/^#\/?/, "");
    const parts = h.split("/").filter(Boolean);
    let view = parts[0] || "today";
    let ticker = null;
    if (view === "stock" && parts[1]) { ticker = decodeURIComponent(parts[1]).toUpperCase(); view = "stock"; }
    if (view === "watchlist") view = "today";
    if (view === "lists" && parts[1] && ["act", "watch", "ignore", "mine", "all"].indexOf(parts[1]) !== -1) { state.boardDecide = parts[1]; state.boardAll = false; }
    if (view === "lab") view = "more";
    if (view === "record") view = "performance";
    return { view: view, ticker: ticker };
  }
  async function route() {
    const parsed = parseHash();
    const view = parsed.view;
    const ticker = parsed.ticker;
    state.view = view;
    state.ticker = ticker;
    const app = document.getElementById("app");
    try {
      if (view === "options") await loadScript("options-picks.js");
      if (view === "performance") { await loadScript("performance.js"); await loadScript("pit-v3.js"); }
      if (view === "validation") await loadScript("pit-v3.js");
      if (view === "exits") await loadScript("exit-decay.js");
      if (view === "market") await loadScript("market.js");
      if (view === "stock") {
        await Promise.all(["thesis-cards.js", "lynch-tags.js", "dilution-chips.js", "peers-data.js", "options-picks.js", "fit-data.js"].map(function (f) { return loadScript(f).catch(function () {}); }));
      }
    } catch (e) {}
    renderChrome();
    if (!app) return;
    if (view === "today") app.innerHTML = renderToday();
    else if (view === "holdings") app.innerHTML = renderHoldings();
    else if (view === "earnings") app.innerHTML = renderEarnings();
    else if (view === "trends") app.innerHTML = renderTrends();
    else if (view === "lists") app.innerHTML = renderLists();
    else if (view === "options") app.innerHTML = renderOptions();
    else if (view === "performance") app.innerHTML = renderTrackRecord();
    else if (view === "validation") app.innerHTML = renderValidation();
    else if (view === "exits") app.innerHTML = renderExits();
    else if (view === "books") app.innerHTML = renderBooks();
    else if (view === "screens") app.innerHTML = renderScreens();
    else if (view === "gate") app.innerHTML = renderGate();
    else if (view === "market") app.innerHTML = renderMarket();
    else if (view === "more") app.innerHTML = renderMore();
    else if (view === "stock" && ticker) { app.innerHTML = renderTicker(ticker); drawChart(ticker); }
    else app.innerHTML = renderToday();
    bindView();
    window.scrollTo(0, 0);
  }
  function goToTicker(t) {
    if (!t) return;
    location.hash = "#/stock/" + encodeURIComponent(t);
  }
  function floatEl() {
    let tip = document.getElementById("board-float");
    if (!tip) {
      tip = document.createElement("div");
      tip.id = "board-float";
      tip.className = "board-float";
      tip.setAttribute("role", "tooltip");
      tip.hidden = true;
      document.body.appendChild(tip);
    }
    return tip;
  }
  function placeFloat(tip, x, y) {
    const pad = 8;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    let left = x + 18;
    let top = y + 22;
    if (left + w > window.innerWidth - pad) left = Math.max(pad, x - w - 14);
    if (top + h > window.innerHeight - pad) top = Math.max(pad, y - h - 14);
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }
  function rowFloatHtml(row) {
    const why = row.getAttribute("data-why") || "";
    const facts = row.getAttribute("data-facts") || "";
    let html = "";
    if (why) html += '<p class="float-why">' + esc(why) + "</p>";
    if (facts) {
      html += '<ul class="float-facts">' + facts.split("\n").map(function (line) {
        return "<li>" + esc(line) + "</li>";
      }).join("") + "</ul>";
    }
    return html;
  }
  function bindBoardUi() {
    const root = document.getElementById("app");
    if (!root || root.dataset.boardUiBound) return;
    root.dataset.boardUiBound = "1";
    const tip = floatEl();
    let srcEl = null;
    let hideT = null;
    const cancelHide = function () { if (hideT) { clearTimeout(hideT); hideT = null; } };
    const hide = function () {
      tip.hidden = true;
      tip.innerHTML = "";
      srcEl = null;
    };
    const showFor = function (el, html, x, y) {
      cancelHide();
      if (srcEl !== el) {
        tip.innerHTML = html;
        srcEl = el;
      }
      tip.hidden = false;
      placeFloat(tip, x, y);
    };
    const tipTarget = function (e) {
      const chip = e.target.closest("[data-tip]");
      if (chip && root.contains(chip) && chip.getAttribute("data-tip")) return { el: chip, html: "<p>" + esc(chip.getAttribute("data-tip")) + "</p>" };
      const row = e.target.closest("tr.tier-row, article.board-card");
      if (row && root.contains(row) && (row.getAttribute("data-why") || row.getAttribute("data-facts"))) {
        return { el: row, html: rowFloatHtml(row) };
      }
      return null;
    };
    root.addEventListener("pointerover", function (e) {
      if (e.pointerType === "touch" || isMobile()) return;
      const hit = tipTarget(e);
      if (!hit) return;
      showFor(hit.el, hit.html, e.clientX, e.clientY);
    });
    root.addEventListener("pointermove", function (e) {
      if (!srcEl || tip.hidden) return;
      const hit = tipTarget(e);
      if (hit) {
        if (hit.el !== srcEl) showFor(hit.el, hit.html, e.clientX, e.clientY);
        else placeFloat(tip, e.clientX, e.clientY);
      }
    });
    root.addEventListener("pointerout", function (e) {
      if (!srcEl) return;
      const to = e.relatedTarget;
      if (to && srcEl.contains(to)) return;
      const hit = to && root.contains(to) ? tipTarget({ target: to, clientX: 0, clientY: 0 }) : null;
      if (hit && hit.el === srcEl) return;
      cancelHide();
      hideT = setTimeout(hide, 60);
    });
    root.addEventListener("click", function (e) {
      const exp = e.target.closest("article.board-card .bc-exp");
      const card = e.target.closest("article.board-card");
      if (card && (exp || (isMobile() && !e.target.closest("a, button, select, input, label, summary, .bc-more")))) {
        const open = !card.classList.contains("is-open");
        card.classList.toggle("is-open", open);
        const b = card.querySelector(".bc-exp"); if (b) b.setAttribute("aria-expanded", open ? "true" : "false");
        return;
      }
      if (e.target.closest("a, button, select, input, label, summary, .chip-wrap, .chip, .tier-pill, .tier-toggle, #board-more")) return;
      const row = e.target.closest("tr.tier-row, article.board-card");
      if (!row) return;
      const t = row.getAttribute("data-ticker");
      if (t) goToTicker(t);
    });
    root.addEventListener("keydown", function (e) {
      const row = e.target.closest("tr.tier-row, article.board-card");
      if (!row || (e.key !== "Enter" && e.key !== " ")) return;
      if (e.target.closest("a, button, input, select, summary")) return;
      e.preventDefault();
      const t = row.getAttribute("data-ticker");
      if (t) goToTicker(t);
    });
  }
  function sparkSvg(closes) {
    const w = 80, h = 24, p = 1;
    const min = Math.min.apply(null, closes);
    const max = Math.max.apply(null, closes);
    const span = max - min || 1;
    const n = closes.length;
    const pts = closes.map(function (c, i) {
      const x = p + (i / Math.max(1, n - 1)) * (w - 2 * p);
      const y = h - p - ((c - min) / span) * (h - 2 * p);
      return x.toFixed(1) + "," + y.toFixed(1);
    }).join(" ");
    const up = closes[closes.length - 1] >= closes[0];
    const color = up ? "#0b7a45" : "#b42318";
    return '<svg width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '" class="spark" aria-hidden="true"><polyline fill="none" stroke="' + color + '" stroke-width="1.5" points="' + pts + '"/></svg>';
  }
  function bindSparklines(root) {
    if (!root || !window.IntersectionObserver) return;
    const slots = root.querySelectorAll(".spark-slot[data-spark]:not([data-spark-load])");
    if (!slots.length) return;
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        loadSpark(en.target);
      });
    }, { rootMargin: "80px" });
    slots.forEach(function (el, i) {
      el.setAttribute("data-spark-load", "1");
      io.observe(el);
      const r = el.getBoundingClientRect();
      const onScreen = r.bottom > -80 && r.top < (window.innerHeight || 0) + 80;
      // First page of rows always starts loading even if the table is still
      // below the fold when bindView runs (route then scrollTo(0,0)).
      if (onScreen || i < 40) loadSpark(el);
    });
  }
  function loadSpark(el) {
    if (el.getAttribute("data-spark-done")) return;
    el.setAttribute("data-spark-done", "1");
    const t = el.getAttribute("data-spark");
    if (!t) { el.textContent = "n/a"; return; }
    fetch("charts/" + encodeURIComponent(t) + "_5d.json").then(function (r) {
      if (!r.ok) { el.textContent = "n/a"; return null; }
      return r.json();
    }).then(function (j) {
      if (!j) return;
      const closes = (j.bars || []).map(function (b) { return b && b.c; }).filter(function (n) { return n != null && !isNaN(Number(n)); }).map(Number);
      if (closes.length < 2) { el.textContent = "n/a"; return; }
      el.innerHTML = sparkSvg(closes);
    }).catch(function () { el.textContent = "n/a"; });
  }

  function fitBoardChips(root) {
    const cells = (root || document).querySelectorAll("table.board td.screens");
    cells.forEach(function (cell) {
      const wraps = Array.from(cell.querySelectorAll(":scope > .chip-wrap"));
      if (!wraps.length) return;
      wraps.forEach(function (w) { w.style.display = ""; });
      const maxH = 72;
      let moreWrap = wraps.find(function (w) { return w.querySelector(".chip.more"); });
      let moreChip = moreWrap ? moreWrap.querySelector(".chip.more") : null;
      function stackOverflow() {
        const vis = wraps.filter(function (w) { return w.style.display !== "none" && w.getClientRects().length; });
        if (moreWrap && moreWrap.style.display !== "none" && vis.indexOf(moreWrap) < 0) vis.push(moreWrap);
        if (!vis.length) return false;
        const top = vis[0].getBoundingClientRect().top;
        const bot = vis[vis.length - 1].getBoundingClientRect().bottom;
        return bot - top > maxH + 1;
      }
      if (!stackOverflow()) return;
      const hidTips = [];
      if (moreChip && moreChip.getAttribute("data-tip")) hidTips.push(moreChip.getAttribute("data-tip"));
      let extra = moreChip ? (parseInt(moreChip.textContent.replace(/\D/g, ""), 10) || 0) : 0;
      const hideable = wraps.filter(function (w) { return w !== moreWrap; });
      function hideOne(w) {
        const chip = w.querySelector(".chip");
        const label = ((chip && (chip.getAttribute("aria-label") || chip.textContent)) || "").trim();
        if (label) hidTips.unshift(label);
        w.style.display = "none";
        extra++;
        if (!moreWrap) {
          moreWrap = document.createElement("span");
          moreWrap.className = "chip-wrap";
          moreChip = document.createElement("span");
          moreChip.className = "chip more";
          moreWrap.appendChild(moreChip);
          cell.appendChild(moreWrap);
        }
        moreChip.textContent = "+" + extra;
        if (hidTips.length) moreChip.setAttribute("data-tip", hidTips.join(" · "));
      }
      for (let i = hideable.length - 1; i >= 1; i--) {
        if (!stackOverflow()) break;
        hideOne(hideable[i]);
      }
      for (let i = hideable.length - 1; i >= 1; i--) {
        if (!stackOverflow()) break;
        if (hideable[i].style.display === "none") continue;
        hideOne(hideable[i]);
      }
    });
  }
  function bindView() {
    bindBoardUi();
    bindSparklines(document.getElementById("app"));
    fitBoardChips(document.getElementById("app"));
    const q = document.getElementById("board-q");
    if (q) q.addEventListener("input", function () {
      state.boardQ = q.value;
      refreshTodayBoard();
      const el = document.getElementById("board-q");
      if (el) { el.focus(); el.selectionStart = el.selectionEnd = el.value.length; }
    });
    const sort = document.getElementById("board-sort");
    if (sort) sort.addEventListener("change", function () { state.boardSort = sort.value; refreshTodayBoard(); });
    const pack = document.getElementById("board-pack");
    if (pack) pack.addEventListener("change", function () { state.boardPack = pack.value; refreshTodayBoard(); });
    const more = document.getElementById("board-more");
    if (more) more.addEventListener("click", function () { state.boardAll = true; refreshTodayBoard(); });
    const low = document.getElementById("board-low-toggle");
    if (low) low.addEventListener("change", function () {
      state.boardTier = low.checked ? "all" : "pass-sourced";
      refreshTodayBoard();
    });
    const dtabs = document.getElementById("decide-tabs");
    if (dtabs) dtabs.addEventListener("click", function (e) {
      const b = e.target.closest("button[data-decide]");
      if (!b) return;
      state.boardDecide = b.getAttribute("data-decide");
      state.boardAll = false;
      refreshTodayBoard();
      const el = document.getElementById("decide-tabs");
      if (el) el.scrollIntoView({ block: "nearest" });
    });
    const bar = document.getElementById("tier-bar");
    if (bar) bar.addEventListener("click", function (e) {
      const b = e.target.closest("button[data-tier]");
      if (!b) return;
      state.boardTier = b.getAttribute("data-tier");
      refreshTodayBoard();
    });
    const ranges = document.getElementById("chart-ranges");
    if (ranges) ranges.addEventListener("click", function (e) {
      const b = e.target.closest("button[data-range]");
      if (!b) return;
      state.chartRange = b.getAttribute("data-range");
      ranges.querySelectorAll("button").forEach(function (x) { x.classList.toggle("is-on", x === b); });
      drawChart(state.ticker);
    });
    const fb = document.getElementById("fb-form");
    if (fb) fb.addEventListener("submit", function (e) {
      e.preventDefault();
      const fd = new FormData(fb);
      const body = "Name: " + (fd.get("name") || "") + "\nEmail: " + (fd.get("email") || "") + "\n\n" + (fd.get("message") || "");
      window.location.href = "mailto:bearishbulls@mail.grokbot.com?subject=" + encodeURIComponent("Bearish Bulls Picks feedback") + "&body=" + encodeURIComponent(body);
    });
  }
  function refreshTodayBoard() {
    const app = document.getElementById("app");
    if (!app || (state.view !== "today" && state.view !== "lists")) return;
    app.innerHTML = state.view === "lists" ? renderLists() : renderToday();
    bindView();
  }

  if (!window.__chipFitBound) {
    window.__chipFitBound = true;
    window.addEventListener("resize", function () {
      fitBoardChips(document.getElementById("app"));
    });
  }
  window.__bbpMobile = { state: state, refresh: refreshTodayBoard, isMobile: isMobile };
  if (MQ && MQ.addEventListener) MQ.addEventListener("change", function () { route(); });
  window.addEventListener("hashchange", route);
  if (!location.hash) location.hash = "#/today";
  else route();
})();
