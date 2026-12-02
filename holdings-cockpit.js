/* holdings cockpit — research only; generated from research-v3/holdings/holdings.json */
window.HOLDINGS_COCKPIT = {
 "as_of": "2026-12-02 10:28 CT",
 "script": "research-v3/holdings/holdings_cockpit.py",
 "scores_file": "2026-12-02",
 "prices_last_complete_close": "2026-12-01",
 "tradingview_snapshot": "tv_fund_v3_2026-12-02.json",
 "holdings_input": {
  "holdings": [
   "SEZL",
   "MU",
   "CRDO",
   "PLTR"
  ],
  "books": {
   "Book 1": [
    "SEZL",
    "MU",
    "CRDO"
   ],
   "Book 2": [
    "PLTR",
    "MU",
    "CRDO"
   ]
  },
  "sizes_usd_nov11": {
   "PLTR": 23000.0,
   "MU": 18000.0,
   "CRDO": 14000.0,
   "SEZL": "insufficient data"
  },
  "source": "relayed by Grok Bot from Atlas; not confirmed by Atlas directly in this thread"
 },
 "holdings": {
  "SEZL": {
   "books": [
    "Book 1"
   ],
   "size_usd_nov11": "insufficient data",
   "price": {
    "last_complete_close_date": "2026-12-01",
    "close": 149.92,
    "sma50": 132.4,
    "sma200": 117.17,
    "rsi14_wilder": 55.4,
    "avg_volume_20d_shares": 660450.0,
    "live": {
     "last_price": 154.54,
     "as_of": "2026-12-02 10:28 CT",
     "source": "yfinance fast_info lastPrice (intraday while the session is open)"
    },
    "source": "research-v3/_px (yfinance 2y daily, fetched today; incomplete today bar dropped), own SMA/RSI"
   },
   "swap_line": {
    "definition": "max(SMA50, SMA200) on last complete close - the close must clear BOTH averages",
    "level": 132.4,
    "binding_average": "SMA50",
    "close_vs_line_pct": 13.2,
    "pct_rise_needed_from_close": 0.0,
    "live_vs_line_pct": 16.7,
    "status": "above line"
   },
   "hard_gates": {
    "F-Score<=3": {
     "value": 8,
     "fails": false,
     "src": "scores 2026-12-02"
    },
    "negative FCF": {
     "value": 65.5,
     "fails": false,
     "src": "TradingView FCF margin TTM, today"
    },
    "D/E>2": {
     "value": 0.37,
     "fails": false,
     "src": "scores 2026-12-02"
    },
    "avg volume<200k": {
     "value": 660450.0,
     "fails": false,
     "src": "own 20d avg"
    },
    "dilution>=10%/yr": {
     "value": -0.41,
     "fails": false,
     "src": "scores 2026-12-02 shareChangePct"
    },
    "broken chart": {
     "value": false,
     "fails": false,
     "src": "own: close < 70% of SMA200 (52w-low leg not recomputed)"
    },
    "valuation (value>=30 or growth>=85)": {
     "value": {
      "value": 61,
      "growth": 76
     },
     "fails": false,
     "src": "scores 2026-12-02 families"
    }
   },
   "pack_rules": {
    "price>SMA50": {
     "pass": true,
     "value": "149.92 vs 132.4"
    },
    "price>SMA200": {
     "pass": true,
     "value": "149.92 vs 117.17"
    },
    "RSI14<60": {
     "pass": true,
     "value": 55.4
    },
    "D/E<1": {
     "pass": true,
     "value": 0.37
    },
    "PEG<2 (>0)": {
     "pass": true,
     "value": 0.462,
     "src": "TradingView PEG TTM today",
     "scores_file_peg": 0.455
    },
    "entry: close>SMA50": {
     "pass": true
    }
   },
   "gates_failed": [],
   "gates_insufficient": [],
   "pack_rules_failed": [],
   "rules_verdict": "passes all",
   "composite": {
    "scores_file": "2026-12-02",
    "score": 79,
    "enter": 72,
    "exit": 68,
    "status": "at/above enter 72",
    "scores_file_gates": [],
    "trend": {
     "last_10_files": [
      {
       "file": "2026-11-12",
       "score": 77,
       "topTier": true
      },
      {
       "file": "2026-11-13",
       "score": 77,
       "topTier": true
      },
      {
       "file": "2026-11-17",
       "score": 78,
       "topTier": true
      },
      {
       "file": "2026-11-18",
       "score": 78,
       "topTier": true
      },
      {
       "file": "2026-11-19",
       "score": 77,
       "topTier": true
      },
      {
       "file": "2026-11-20",
       "score": 78,
       "topTier": true
      },
      {
       "file": "2026-11-25",
       "score": 77,
       "topTier": true
      },
      {
       "file": "2026-11-30",
       "score": 78,
       "topTier": true
      },
      {
       "file": "2026-12-01",
       "score": 78,
       "topTier": true
      },
      {
       "file": "2026-12-02",
       "score": 79,
       "topTier": true
      }
     ],
     "first": 77,
     "last": 79,
     "min": 77,
     "max": 79,
     "change_first_to_last": 2,
     "ols_slope_pts_per_file": 0.14,
     "direction": "flat",
     "files_at_or_above_72": 10,
     "files_below_68": 0
    },
    "scores_file_data_as_of": "Dec 2, 2026 8:59 AM CT (intraday)",
    "scores_file_last_complete_close": "2026-12-01"
   },
   "earnings": {
    "confirmed": false,
    "note": "not confirmed on company IR; vendor estimate",
    "yfinance_calendar_next": [
     "2027-02-24"
    ],
    "yfinance_calendar_raw": [
     "2027-02-24"
    ],
    "tradingview_next_release": "2027-03-01 06:00 CT",
    "tradingview_last_release": "2026-11-04",
    "date": "2027-02-24",
    "date_source": "yfinance calendar"
   },
   "edgar_financing_90d": {
    "window_from": "2026-09-03",
    "status": "ok",
    "n_flagged": 1,
    "summary": [
     "8-K creation of direct financial obligation (debt)"
    ],
    "filings": [
     {
      "date": "2026-11-24",
      "form": "8-K",
      "items": "1.01,2.03,5.05,5.07,9.01",
      "category": "8-K creation of direct financial obligation (debt)",
      "basis": "8-K item 2.03",
      "url": "https://www.sec.gov/Archives/edgar/data/1662991/000166299126000194/sezl-20261118.htm",
      "accession": "0001662991-26-000194",
      "description": "8-K",
      "text_flags": {
       "common stock offering": "common stock, par value"
      },
      "text_flags_note": "phrases found in the first ~400KB of the document text; absence is not proof",
      "thesis_scout_read": "SEZL 8-K (filed Nov 24, event Nov 18): amendments to the WebBank bank-partnership agreements - raises the SezzleCash/Sezzle Send loan amount WebBank retains on its balance sheet from $30M to $150M (cap $150M -> $500M). Item 2.03 is incorporated by reference to that program; it is NOT a stock sale, convertible or notes offering. The 'common stock, par value' text hit is the cover-page boilerplate."
     }
    ],
    "all_form_counts_90d": {
     "8-K": 4,
     "4": 11,
     "144": 3,
     "ARS": 1,
     "DEFA14A": 1,
     "10-Q": 1,
     "DEF 14A": 1,
     "SCHEDULE 13D/A": 1
    },
    "note": "S-8 (employee plan registration) and Form 4/144 insider filings are not financing flags"
   },
   "shares_yoy": {
    "yfinance": {
     "status": "ok",
     "latest_shares": 33783402.0,
     "latest_date": "2026-11-19",
     "year_ago_shares": 34153102.0,
     "year_ago_date": "2025-11-17",
     "yoy_change_pct": -1.082479
    },
    "tradingview_shareChangePct_scores_file": -0.41,
    "tradingview_shares_outstanding_today": 33783400.0
   },
   "lynch": {
    "category": "fast grower",
    "basis": "next-FY consensus EPS growth 46.8% >= 20%",
    "flags": [],
    "cyclical_low_peg_warning": null,
    "inputs": {
     "industry": "Packaged Software",
     "sector": "Technology Services",
     "eps_ttm": 5.2272,
     "eps_next_fy": 5.469163,
     "growth_rate_used_pct": 46.8,
     "growth_rate_source": "next-FY consensus EPS growth",
     "rev_yoy_ttm_pct": 38.9,
     "pb": 18.7,
     "net_cash_pct_mktcap": -0.5,
     "pct_below_52w_high": 21.5,
     "peg": 0.462,
     "peg_source": "TradingView PEG TTM",
     "div_yield_pct": 0.0,
     "mktcap_usd_bn": 5.19
    }
   },
   "classification": {
    "tv_industry": "Packaged Software",
    "tv_sector": "Technology Services",
    "yfinance_industry": "Credit Services",
    "is_semis": false
   }
  },
  "MU": {
   "books": [
    "Book 1",
    "Book 2"
   ],
   "size_usd_nov11": 18000.0,
   "price": {
    "last_complete_close_date": "2026-12-01",
    "close": 731.58,
    "sma50": 876.11,
    "sma200": 780.64,
    "rsi14_wilder": 48.1,
    "avg_volume_20d_shares": 38155955.0,
    "live": {
     "last_price": 728.21,
     "as_of": "2026-12-02 10:28 CT",
     "source": "yfinance fast_info lastPrice (intraday while the session is open)"
    },
    "source": "research-v3/_px (yfinance 2y daily, fetched today; incomplete today bar dropped), own SMA/RSI"
   },
   "swap_line": {
    "definition": "max(SMA50, SMA200) on last complete close - the close must clear BOTH averages",
    "level": 876.11,
    "binding_average": "SMA50",
    "close_vs_line_pct": -16.5,
    "pct_rise_needed_from_close": 19.8,
    "live_vs_line_pct": -16.9,
    "status": "below line"
   },
   "hard_gates": {
    "F-Score<=3": {
     "value": 8,
     "fails": false,
     "src": "scores 2026-12-02"
    },
    "negative FCF": {
     "value": 44.3,
     "fails": false,
     "src": "TradingView FCF margin TTM, today"
    },
    "D/E>2": {
     "value": 0.037,
     "fails": false,
     "src": "scores 2026-12-02"
    },
    "avg volume<200k": {
     "value": 38155955.0,
     "fails": false,
     "src": "own 20d avg"
    },
    "dilution>=10%/yr": {
     "value": 1.6,
     "fails": false,
     "src": "scores 2026-12-02 shareChangePct"
    },
    "broken chart": {
     "value": false,
     "fails": false,
     "src": "own: close < 70% of SMA200 (52w-low leg not recomputed)"
    },
    "valuation (value>=30 or growth>=85)": {
     "value": {
      "value": 81,
      "growth": 98
     },
     "fails": false,
     "src": "scores 2026-12-02 families"
    }
   },
   "pack_rules": {
    "price>SMA50": {
     "pass": false,
     "value": "731.58 vs 876.11"
    },
    "price>SMA200": {
     "pass": false,
     "value": "731.58 vs 780.64"
    },
    "RSI14<60": {
     "pass": true,
     "value": 48.1
    },
    "D/E<1": {
     "pass": true,
     "value": 0.037
    },
    "PEG<2 (>0)": {
     "pass": true,
     "value": 0.011,
     "src": "TradingView PEG TTM today",
     "scores_file_peg": 0.011
    },
    "entry: close>SMA50": {
     "pass": false
    }
   },
   "gates_failed": [],
   "gates_insufficient": [],
   "pack_rules_failed": [
    "price>SMA50",
    "price>SMA200",
    "entry: close>SMA50"
   ],
   "rules_verdict": "fails: price>SMA50, price>SMA200, entry: close>SMA50",
   "composite": {
    "scores_file": "2026-12-02",
    "score": 82,
    "enter": 72,
    "exit": 68,
    "status": "at/above enter 72",
    "scores_file_gates": [],
    "trend": {
     "last_10_files": [
      {
       "file": "2026-11-12",
       "score": 86,
       "topTier": true
      },
      {
       "file": "2026-11-13",
       "score": 86,
       "topTier": true
      },
      {
       "file": "2026-11-17",
       "score": 80,
       "topTier": true
      },
      {
       "file": "2026-11-18",
       "score": 81,
       "topTier": true
      },
      {
       "file": "2026-11-19",
       "score": 81,
       "topTier": true
      },
      {
       "file": "2026-11-20",
       "score": 81,
       "topTier": true
      },
      {
       "file": "2026-11-25",
       "score": 80,
       "topTier": true
      },
      {
       "file": "2026-11-30",
       "score": 81,
       "topTier": true
      },
      {
       "file": "2026-12-01",
       "score": 81,
       "topTier": true
      },
      {
       "file": "2026-12-02",
       "score": 82,
       "topTier": true
      }
     ],
     "first": 86,
     "last": 82,
     "min": 80,
     "max": 86,
     "change_first_to_last": -4,
     "ols_slope_pts_per_file": -0.42,
     "direction": "flat",
     "files_at_or_above_72": 10,
     "files_below_68": 0
    },
    "scores_file_data_as_of": "Dec 2, 2026 8:59 AM CT (intraday)",
    "scores_file_last_complete_close": "2026-12-01"
   },
   "earnings": {
    "date": "2026-12-17",
    "timing": "after the close (call 2:30 PM MT = 3:30 PM CT)",
    "quarter": "Q1 FY2027",
    "source": "Micron IR press release, Nov 19, 2026",
    "url": "https://investors.micron.com/news/press-release/2026/Micron-Technology-to-Report-Fiscal-First-Quarter-Results-on-December-17-2026/default.aspx",
    "confirmed": true,
    "vendor_cross_check": {
     "confirmed": false,
     "note": "not confirmed on company IR; vendor estimate",
     "yfinance_calendar_next": [
      "2026-12-17"
     ],
     "yfinance_calendar_raw": [
      "2026-12-17"
     ],
     "tradingview_next_release": "2026-12-17 15:01 CT",
     "tradingview_last_release": "2026-09-30",
     "date": "2026-12-17",
     "date_source": "yfinance calendar"
    }
   },
   "edgar_financing_90d": {
    "window_from": "2026-09-03",
    "status": "ok",
    "n_flagged": 0,
    "summary": "none in last 90d",
    "filings": [],
    "all_form_counts_90d": {
     "ARS": 1,
     "DEFA14A": 1,
     "DEF 14A": 1,
     "144": 5,
     "8-K": 2,
     "4": 21,
     "10-K": 1
    },
    "note": "S-8 (employee plan registration) and Form 4/144 insider filings are not financing flags"
   },
   "shares_yoy": {
    "yfinance": {
     "status": "ok",
     "latest_shares": 1134934313.0,
     "latest_date": "2026-11-26",
     "year_ago_shares": 1125349754.0,
     "year_ago_date": "2025-11-27",
     "yoy_change_pct": 0.851696
    },
    "tradingview_shareChangePct_scores_file": 1.6,
    "tradingview_shares_outstanding_today": 1280930000.0
   },
   "lynch": {
    "category": "cyclical",
    "basis": "memory/storage ticker list",
    "flags": [
     "Lynch hot-growth caution: growth 135% > 50% ('Those 50% are usually found in hot industry')"
    ],
    "cyclical_low_peg_warning": "Lynch cyclical warning: very low PEG 0.011 (<0.5) in a cyclical likely reflects peak-cycle earnings; judge on mid-cycle earnings",
    "inputs": {
     "industry": "Semiconductors",
     "sector": "Electronic Technology",
     "eps_ttm": 74.2111,
     "eps_next_fy": 175.025459,
     "growth_rate_used_pct": 135.4,
     "growth_rate_source": "next-FY consensus EPS growth",
     "rev_yoy_ttm_pct": 256.3,
     "pb": 5.99,
     "net_cash_pct_mktcap": 4.1,
     "pct_below_52w_high": 41.6,
     "peg": 0.011,
     "peg_source": "TradingView PEG TTM",
     "div_yield_pct": 0.08,
     "mktcap_usd_bn": 938.38
    }
   },
   "classification": {
    "tv_industry": "Semiconductors",
    "tv_sector": "Electronic Technology",
    "yfinance_industry": "Semiconductors",
    "is_semis": true
   }
  },
  "CRDO": {
   "books": [
    "Book 1",
    "Book 2"
   ],
   "size_usd_nov11": 14000.0,
   "price": {
    "last_complete_close_date": "2026-12-01",
    "close": 117.02,
    "sma50": 161.3,
    "sma200": 180.77,
    "rsi14_wilder": 43.1,
    "avg_volume_20d_shares": 8727315.0,
    "live": {
     "last_price": 108.22,
     "as_of": "2026-12-02 10:28 CT",
     "source": "yfinance fast_info lastPrice (intraday while the session is open)"
    },
    "source": "research-v3/_px (yfinance 2y daily, fetched today; incomplete today bar dropped), own SMA/RSI"
   },
   "swap_line": {
    "definition": "max(SMA50, SMA200) on last complete close - the close must clear BOTH averages",
    "level": 180.77,
    "binding_average": "SMA200",
    "close_vs_line_pct": -35.3,
    "pct_rise_needed_from_close": 54.5,
    "live_vs_line_pct": -40.1,
    "status": "below line"
   },
   "hard_gates": {
    "F-Score<=3": {
     "value": 7,
     "fails": false,
     "src": "scores 2026-12-02"
    },
    "negative FCF": {
     "value": "insufficient data",
     "fails": "insufficient data",
     "src": "TradingView FCF margin TTM, today"
    },
    "D/E>2": {
     "value": 0.007,
     "fails": false,
     "src": "scores 2026-12-02"
    },
    "avg volume<200k": {
     "value": 8727315.0,
     "fails": false,
     "src": "own 20d avg"
    },
    "dilution>=10%/yr": {
     "value": 3.9,
     "fails": false,
     "src": "scores 2026-12-02 shareChangePct"
    },
    "broken chart": {
     "value": true,
     "fails": true,
     "src": "own: close < 70% of SMA200 (52w-low leg not recomputed)"
    },
    "valuation (value>=30 or growth>=85)": {
     "value": {
      "value": 51,
      "growth": 86
     },
     "fails": false,
     "src": "scores 2026-12-02 families"
    }
   },
   "pack_rules": {
    "price>SMA50": {
     "pass": false,
     "value": "117.02 vs 161.3"
    },
    "price>SMA200": {
     "pass": false,
     "value": "117.02 vs 180.77"
    },
    "RSI14<60": {
     "pass": true,
     "value": 43.1
    },
    "D/E<1": {
     "pass": true,
     "value": 0.007
    },
    "PEG<2 (>0)": {
     "pass": true,
     "value": 0.21,
     "src": "TradingView PEG TTM today",
     "scores_file_peg": 0.138
    },
    "entry: close>SMA50": {
     "pass": false
    }
   },
   "gates_failed": [
    "broken chart"
   ],
   "gates_insufficient": [
    "negative FCF"
   ],
   "pack_rules_failed": [
    "price>SMA50",
    "price>SMA200",
    "entry: close>SMA50"
   ],
   "rules_verdict": "fails: broken chart, price>SMA50, price>SMA200, entry: close>SMA50",
   "composite": {
    "scores_file": "2026-12-02",
    "score": 58,
    "enter": 72,
    "exit": 68,
    "status": "below exit 68",
    "scores_file_gates": [
     "broken chart (< 70% of SMA200, or at the 52w-low zone below SMA200)"
    ],
    "trend": {
     "last_10_files": [
      {
       "file": "2026-11-12",
       "score": 57,
       "topTier": false
      },
      {
       "file": "2026-11-13",
       "score": 57,
       "topTier": false
      },
      {
       "file": "2026-11-17",
       "score": 57,
       "topTier": false
      },
      {
       "file": "2026-11-18",
       "score": 58,
       "topTier": false
      },
      {
       "file": "2026-11-19",
       "score": 58,
       "topTier": false
      },
      {
       "file": "2026-11-20",
       "score": 57,
       "topTier": false
      },
      {
       "file": "2026-11-25",
       "score": 56,
       "topTier": false
      },
      {
       "file": "2026-11-30",
       "score": 56,
       "topTier": false
      },
      {
       "file": "2026-12-01",
       "score": 56,
       "topTier": false
      },
      {
       "file": "2026-12-02",
       "score": 58,
       "topTier": false
      }
     ],
     "first": 57,
     "last": 58,
     "min": 56,
     "max": 58,
     "change_first_to_last": 1,
     "ols_slope_pts_per_file": -0.06,
     "direction": "flat",
     "files_at_or_above_72": 0,
     "files_below_68": 10
    },
    "scores_file_data_as_of": "Dec 2, 2026 8:59 AM CT (intraday)",
    "scores_file_last_complete_close": "2026-12-01"
   },
   "earnings": {
    "date": "2026-12-01",
    "timing": "after the close (call 2:00 PM PT = 4:00 PM CT)",
    "quarter": "Q2 FY2027 (quarter ended Oct 31, 2026)",
    "source": "Credo IR press release, Nov 11, 2026",
    "url": "https://investors.credosemi.com/news-events/news/news-details/2026/Credo-Schedules-Second-Quarter-Fiscal-Year-2027-Financial-Results-Conference-Call/",
    "confirmed": true,
    "vendor_cross_check": {
     "confirmed": false,
     "note": "not confirmed on company IR; vendor estimate",
     "yfinance_calendar_next": [
      "2027-03-03"
     ],
     "yfinance_calendar_raw": [
      "2027-03-03"
     ],
     "tradingview_next_release": "2027-03-09 06:00 CT",
     "tradingview_last_release": "2026-12-01",
     "date": "2027-03-03",
     "date_source": "yfinance calendar"
    }
   },
   "edgar_financing_90d": {
    "window_from": "2026-09-03",
    "status": "ok",
    "n_flagged": 0,
    "summary": "none in last 90d",
    "filings": [],
    "all_form_counts_90d": {
     "8-K": 2,
     "4": 27,
     "144": 8
    },
    "note": "S-8 (employee plan registration) and Form 4/144 insider filings are not financing flags"
   },
   "shares_yoy": {
    "yfinance": {
     "status": "ok",
     "latest_shares": 187951918.0,
     "latest_date": "2026-09-04",
     "year_ago_shares": 174308790.0,
     "year_ago_date": "2025-10-02",
     "yoy_change_pct": 7.826988
    },
    "tradingview_shareChangePct_scores_file": 3.9,
    "tradingview_shares_outstanding_today": 187951920.0
   },
   "lynch": {
    "category": "fast grower",
    "basis": "next-FY consensus EPS growth 152.1% >= 20%",
    "flags": [
     "Lynch hot-growth caution: growth 152% > 50% ('Those 50% are usually found in hot industry')",
     "semiconductors: not on Lynch's named cyclical list, but historically cyclical - read peak margins with care"
    ],
    "cyclical_low_peg_warning": null,
    "inputs": {
     "industry": "Semiconductors",
     "sector": "Electronic Technology",
     "eps_ttm": 3.1618,
     "eps_next_fy": 6.325653,
     "growth_rate_used_pct": 152.1,
     "growth_rate_source": "next-FY consensus EPS growth",
     "rev_yoy_ttm_pct": 134.0,
     "pb": "insufficient data",
     "net_cash_pct_mktcap": 4.1,
     "pct_below_52w_high": 64.5,
     "peg": 0.21,
     "peg_source": "TradingView PEG TTM",
     "div_yield_pct": 0.0,
     "mktcap_usd_bn": 20.58
    }
   },
   "classification": {
    "tv_industry": "Semiconductors",
    "tv_sector": "Electronic Technology",
    "yfinance_industry": "Semiconductors",
    "is_semis": true
   }
  },
  "PLTR": {
   "books": [
    "Book 2"
   ],
   "size_usd_nov11": 23000.0,
   "price": {
    "last_complete_close_date": "2026-12-01",
    "close": 180.55,
    "sma50": 182.22,
    "sma200": 154.92,
    "rsi14_wilder": 56.7,
    "avg_volume_20d_shares": 25222745.0,
    "live": {
     "last_price": 181.6,
     "as_of": "2026-12-02 10:28 CT",
     "source": "yfinance fast_info lastPrice (intraday while the session is open)"
    },
    "source": "research-v3/_px (yfinance 2y daily, fetched today; incomplete today bar dropped), own SMA/RSI"
   },
   "swap_line": {
    "definition": "max(SMA50, SMA200) on last complete close - the close must clear BOTH averages",
    "level": 182.22,
    "binding_average": "SMA50",
    "close_vs_line_pct": -0.9,
    "pct_rise_needed_from_close": 0.9,
    "live_vs_line_pct": -0.3,
    "status": "below line"
   },
   "hard_gates": {
    "F-Score<=3": {
     "value": 8,
     "fails": false,
     "src": "scores 2026-12-02"
    },
    "negative FCF": {
     "value": 55.6,
     "fails": false,
     "src": "TradingView FCF margin TTM, today"
    },
    "D/E>2": {
     "value": 0.02,
     "fails": false,
     "src": "scores 2026-12-02"
    },
    "avg volume<200k": {
     "value": 25222745.0,
     "fails": false,
     "src": "own 20d avg"
    },
    "dilution>=10%/yr": {
     "value": 4.67,
     "fails": false,
     "src": "scores 2026-12-02 shareChangePct"
    },
    "broken chart": {
     "value": false,
     "fails": false,
     "src": "own: close < 70% of SMA200 (52w-low leg not recomputed)"
    },
    "valuation (value>=30 or growth>=85)": {
     "value": {
      "value": 24,
      "growth": 89
     },
     "fails": false,
     "src": "scores 2026-12-02 families"
    }
   },
   "pack_rules": {
    "price>SMA50": {
     "pass": false,
     "value": "180.55 vs 182.22"
    },
    "price>SMA200": {
     "pass": true,
     "value": "180.55 vs 154.92"
    },
    "RSI14<60": {
     "pass": true,
     "value": 56.7
    },
    "D/E<1": {
     "pass": true,
     "value": 0.02
    },
    "PEG<2 (>0)": {
     "pass": true,
     "value": 0.542,
     "src": "TradingView PEG TTM today",
     "scores_file_peg": 0.505
    },
    "entry: close>SMA50": {
     "pass": false
    }
   },
   "gates_failed": [],
   "gates_insufficient": [],
   "pack_rules_failed": [
    "price>SMA50",
    "entry: close>SMA50"
   ],
   "rules_verdict": "fails: price>SMA50, entry: close>SMA50",
   "composite": {
    "scores_file": "2026-12-02",
    "score": 70,
    "enter": 72,
    "exit": 68,
    "status": "hysteresis band 68-71",
    "scores_file_gates": [],
    "trend": {
     "last_10_files": [
      {
       "file": "2026-11-12",
       "score": 69,
       "topTier": false
      },
      {
       "file": "2026-11-13",
       "score": 70,
       "topTier": false
      },
      {
       "file": "2026-11-17",
       "score": 68,
       "topTier": false
      },
      {
       "file": "2026-11-18",
       "score": 67,
       "topTier": false
      },
      {
       "file": "2026-11-19",
       "score": "insufficient data",
       "topTier": "insufficient data"
      },
      {
       "file": "2026-11-20",
       "score": "insufficient data",
       "topTier": "insufficient data"
      },
      {
       "file": "2026-11-25",
       "score": 70,
       "topTier": false
      },
      {
       "file": "2026-11-30",
       "score": 70,
       "topTier": false
      },
      {
       "file": "2026-12-01",
       "score": 70,
       "topTier": false
      },
      {
       "file": "2026-12-02",
       "score": 70,
       "topTier": false
      }
     ],
     "first": 69,
     "last": 70,
     "min": 67,
     "max": 70,
     "change_first_to_last": 1,
     "ols_slope_pts_per_file": 0.19,
     "direction": "flat",
     "files_at_or_above_72": 0,
     "files_below_68": 1
    },
    "scores_file_data_as_of": "Dec 2, 2026 8:59 AM CT (intraday)",
    "scores_file_last_complete_close": "2026-12-01"
   },
   "earnings": {
    "confirmed": false,
    "note": "not confirmed on company IR; vendor estimate",
    "yfinance_calendar_next": [
     "2027-02-01"
    ],
    "yfinance_calendar_raw": [
     "2027-02-01"
    ],
    "tradingview_next_release": "2027-02-17 06:00 CT",
    "tradingview_last_release": "2026-11-02",
    "date": "2027-02-01",
    "date_source": "yfinance calendar"
   },
   "edgar_financing_90d": {
    "window_from": "2026-09-03",
    "status": "ok",
    "n_flagged": 0,
    "summary": "none in last 90d",
    "filings": [],
    "all_form_counts_90d": {
     "144": 16,
     "4": 24,
     "SCHEDULE 13G/A": 1,
     "10-Q": 1,
     "8-K": 1
    },
    "note": "S-8 (employee plan registration) and Form 4/144 insider filings are not financing flags"
   },
   "shares_yoy": {
    "yfinance": {
     "status": "ok",
     "latest_shares": 2409497474.0,
     "latest_date": "2026-11-19",
     "year_ago_shares": 2383436338.0,
     "year_ago_date": "2025-11-17",
     "yoy_change_pct": 1.093427
    },
    "tradingview_shareChangePct_scores_file": 4.67,
    "tradingview_shares_outstanding_today": 2306710000.0
   },
   "lynch": {
    "category": "fast grower",
    "basis": "next-FY consensus EPS growth 166.5% >= 20%",
    "flags": [
     "Lynch hot-growth caution: growth 166% > 50% ('Those 50% are usually found in hot industry')"
    ],
    "cyclical_low_peg_warning": null,
    "inputs": {
     "industry": "Packaged Software",
     "sector": "Technology Services",
     "eps_ttm": 1.4268,
     "eps_next_fy": 1.688143,
     "growth_rate_used_pct": 166.5,
     "growth_rate_source": "next-FY consensus EPS growth",
     "rev_yoy_ttm_pct": 87.1,
     "pb": 39.1,
     "net_cash_pct_mktcap": 2.4,
     "pct_below_52w_high": 14.4,
     "peg": 0.542,
     "peg_source": "TradingView PEG TTM",
     "div_yield_pct": 0.0,
     "mktcap_usd_bn": 439.11
    }
   },
   "classification": {
    "tv_industry": "Packaged Software",
    "tv_sector": "Technology Services",
    "yfinance_industry": "Software - Infrastructure",
    "is_semis": false
   }
  }
 },
 "replacement_bar_2x": {
  "rule": "candidate >= 2x the holding on forward revenue growth AND (if both defined) forward EPS growth AND quality Q=sqrt(ROIC x FCF margin), with F-Score >= holding's; hard-gated names never count as clears",
  "by_holding": {
   "SEZL": {
    "holding_metrics": {
     "fwd_rev_g": 42.3,
     "fwd_eps_g": 46.8,
     "Q": 60.5,
     "fscore": 8,
     "roic_or_roe": 55.9,
     "fcf_margin": 65.5,
     "q_basis": "ROIC"
    },
    "bar": {
     "fwd_growth_x2": 84.7,
     "fwd_eps_growth_x2": 93.7,
     "Q_x2": 121.0,
     "fscore_floor": 8
    },
    "verdict": "none clears",
    "clears": [],
    "clears_growth_and_Q_but_fscore_insufficient": [],
    "clears_but_gated": [],
    "nearest_misses_min_of_growth_x_and_quality_x": [
     {
      "ticker": "SNDK",
      "growth_x": 3.42,
      "eps_growth_x": 4.43,
      "quality_x": 1.48,
      "fscore_ge_holding": false,
      "composite": 77,
      "gates": [
       "broken chart (< 70% of SMA200, or at the 52w-low zone below SMA200)"
      ],
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "Sandisk Corporation",
      "lynch_cyclical_warning": "cyclical; PEG insufficient data",
      "min_ratio": 1.48
     },
     {
      "ticker": "APP",
      "growth_x": 1.23,
      "eps_growth_x": 1.32,
      "quality_x": 1.22,
      "fscore_ge_holding": true,
      "composite": 70,
      "gates": "none",
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "AppLovin Corp. Class A",
      "lynch_cyclical_warning": "none",
      "min_ratio": 1.22
     },
     {
      "ticker": "NVDA",
      "growth_x": 2.27,
      "eps_growth_x": 2.06,
      "quality_x": 1.08,
      "fscore_ge_holding": false,
      "composite": 68,
      "gates": "none",
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "NVIDIA Corporation",
      "lynch_cyclical_warning": "none",
      "min_ratio": 1.08
     },
     {
      "ticker": "IRWD",
      "growth_x": 1.57,
      "eps_growth_x": 16.45,
      "quality_x": 1.07,
      "fscore_ge_holding": false,
      "composite": 79,
      "gates": "none",
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "Ironwood Pharmaceuticals, Inc. Class A",
      "lynch_cyclical_warning": "none",
      "min_ratio": 1.07
     },
     {
      "ticker": "ASND",
      "growth_x": 1.98,
      "eps_growth_x": "insufficient data",
      "quality_x": 1.02,
      "fscore_ge_holding": false,
      "composite": 73,
      "gates": "none",
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "Ascendis Pharma A/S",
      "lynch_cyclical_warning": "none",
      "min_ratio": 1.02
     }
    ],
    "candidates_evaluable": 376,
    "board_size": 541
   },
   "MU": {
    "holding_metrics": {
     "fwd_rev_g": 108.1,
     "fwd_eps_g": 135.4,
     "Q": 59.6,
     "fscore": 8,
     "roic_or_roe": 80.2,
     "fcf_margin": 44.3,
     "q_basis": "ROIC"
    },
    "bar": {
     "fwd_growth_x2": 216.1,
     "fwd_eps_growth_x2": 270.9,
     "Q_x2": 119.2,
     "fscore_floor": 8
    },
    "verdict": "none clears",
    "clears": [],
    "clears_growth_and_Q_but_fscore_insufficient": [],
    "clears_but_gated": [],
    "nearest_misses_min_of_growth_x_and_quality_x": [
     {
      "ticker": "SNDK",
      "growth_x": 1.34,
      "eps_growth_x": 1.53,
      "quality_x": 1.5,
      "fscore_ge_holding": false,
      "composite": 77,
      "gates": [
       "broken chart (< 70% of SMA200, or at the 52w-low zone below SMA200)"
      ],
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "Sandisk Corporation",
      "lynch_cyclical_warning": "cyclical; PEG insufficient data",
      "min_ratio": 1.34
     },
     {
      "ticker": "SKHY",
      "growth_x": 2.74,
      "eps_growth_x": 3.9,
      "quality_x": 1.01,
      "fscore_ge_holding": "insufficient data",
      "composite": 78,
      "gates": "none",
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "SK hynix Inc. Sponsored ADR",
      "lynch_cyclical_warning": "Lynch cyclical warning: very low PEG 0.019 (<0.5) in a cyclical likely reflects peak-cycle earnings; judge on mid-cycle earnings",
      "min_ratio": 1.01
     },
     {
      "ticker": "NVDA",
      "growth_x": 0.89,
      "eps_growth_x": 0.71,
      "quality_x": 1.1,
      "fscore_ge_holding": false,
      "composite": 68,
      "gates": "none",
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "NVIDIA Corporation",
      "lynch_cyclical_warning": "none",
      "min_ratio": 0.89
     },
     {
      "ticker": "ASND",
      "growth_x": 0.78,
      "eps_growth_x": "insufficient data",
      "quality_x": 1.03,
      "fscore_ge_holding": false,
      "composite": 73,
      "gates": "none",
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "Ascendis Pharma A/S",
      "lynch_cyclical_warning": "none",
      "min_ratio": 0.78
     },
     {
      "ticker": "NRIX",
      "growth_x": 7.05,
      "eps_growth_x": "insufficient data",
      "quality_x": 0.78,
      "fscore_ge_holding": false,
      "composite": 75,
      "gates": [
       "dilution +29%/yr (Nomad)"
      ],
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "Nurix Therapeutics, Inc.",
      "lynch_cyclical_warning": "none",
      "min_ratio": 0.78
     }
    ],
    "candidates_evaluable": 376,
    "board_size": 541
   },
   "CRDO": {
    "holding_metrics": {
     "fwd_rev_g": 88.9,
     "fwd_eps_g": 152.1,
     "Q": "insufficient data",
     "fscore": 7,
     "roic_or_roe": 28.5,
     "fcf_margin": "insufficient data",
     "q_basis": "ROIC"
    },
    "bar": {
     "fwd_growth_x2": 177.8,
     "fwd_eps_growth_x2": 304.2,
     "Q_x2": "insufficient data",
     "fscore_floor": 7
    },
    "verdict": "insufficient data (holding growth or quality undefined)"
   },
   "PLTR": {
    "holding_metrics": {
     "fwd_rev_g": 90.7,
     "fwd_eps_g": 166.5,
     "Q": 47.3,
     "fscore": 8,
     "roic_or_roe": 40.2,
     "fcf_margin": 55.6,
     "q_basis": "ROIC"
    },
    "bar": {
     "fwd_growth_x2": 181.3,
     "fwd_eps_growth_x2": 333.0,
     "Q_x2": 94.6,
     "fscore_floor": 8
    },
    "verdict": "none clears",
    "clears": [],
    "clears_growth_and_Q_but_fscore_insufficient": [],
    "clears_but_gated": [],
    "nearest_misses_min_of_growth_x_and_quality_x": [
     {
      "ticker": "SNDK",
      "growth_x": 1.6,
      "eps_growth_x": 1.25,
      "quality_x": 1.89,
      "fscore_ge_holding": false,
      "composite": 77,
      "gates": [
       "broken chart (< 70% of SMA200, or at the 52w-low zone below SMA200)"
      ],
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "Sandisk Corporation",
      "lynch_cyclical_warning": "cyclical; PEG insufficient data",
      "min_ratio": 1.6
     },
     {
      "ticker": "SKHY",
      "growth_x": 3.27,
      "eps_growth_x": 3.17,
      "quality_x": 1.27,
      "fscore_ge_holding": "insufficient data",
      "composite": 78,
      "gates": "none",
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "SK hynix Inc. Sponsored ADR",
      "lynch_cyclical_warning": "Lynch cyclical warning: very low PEG 0.019 (<0.5) in a cyclical likely reflects peak-cycle earnings; judge on mid-cycle earnings",
      "min_ratio": 1.27
     },
     {
      "ticker": "NVDA",
      "growth_x": 1.06,
      "eps_growth_x": 0.58,
      "quality_x": 1.38,
      "fscore_ge_holding": false,
      "composite": 68,
      "gates": "none",
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "NVIDIA Corporation",
      "lynch_cyclical_warning": "none",
      "min_ratio": 1.06
     },
     {
      "ticker": "NRIX",
      "growth_x": 8.4,
      "eps_growth_x": "insufficient data",
      "quality_x": 0.98,
      "fscore_ge_holding": false,
      "composite": 75,
      "gates": [
       "dilution +29%/yr (Nomad)"
      ],
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "Nurix Therapeutics, Inc.",
      "lynch_cyclical_warning": "none",
      "min_ratio": 0.98
     },
     {
      "ticker": "ASND",
      "growth_x": 0.92,
      "eps_growth_x": "insufficient data",
      "quality_x": 1.3,
      "fscore_ge_holding": false,
      "composite": 73,
      "gates": "none",
      "clears": false,
      "clears_but_gated": false,
      "clears_growth_and_Q_but_fscore_insufficient": false,
      "name": "Ascendis Pharma A/S",
      "lynch_cyclical_warning": "none",
      "min_ratio": 0.92
     }
    ],
    "candidates_evaluable": 376,
    "board_size": 541
   }
  }
 },
 "semis_concentration": {
  "basis": "PLTR ~$23k, MU ~$18k, CRDO ~$14k as of Nov 11 (relayed); marked to last complete close assuming unchanged share counts. SEZL size = insufficient data -> excluded.",
  "positions": {
   "MU": {
    "usd_nov11": 18000.0,
    "close_nov11": 811.3,
    "close_latest": 731.58,
    "usd_marked": 16231.0,
    "is_semis": true
   },
   "CRDO": {
    "usd_nov11": 14000.0,
    "close_nov11": 141.41,
    "close_latest": 117.02,
    "usd_marked": 11585.0,
    "is_semis": true
   },
   "PLTR": {
    "usd_nov11": 23000.0,
    "close_nov11": 172.4,
    "close_latest": 180.55,
    "usd_marked": 24087.0,
    "is_semis": false
   }
  },
  "as_of_nov11": {
   "total_known_usd": 55000.0,
   "semis_usd": 32000.0,
   "semis_pct_of_known": 58.2
  },
  "marked_to_last_close": {
   "total_known_usd": 51903.0,
   "semis_usd": 27816.0,
   "semis_pct_of_known": 53.6
  },
  "sezl_size": "insufficient data",
  "semis_names": [
   "MU",
   "CRDO"
  ],
  "semis_rule": "semis if TradingView OR yfinance industry contains 'Semiconductor' (TradingView files CRDO under Electronic Components; yfinance under Semiconductors)",
  "corr_60d_daily_returns": {
   "SEZL": {
    "SEZL": 1.0,
    "MU": -0.12,
    "CRDO": -0.05,
    "PLTR": 0.11
   },
   "MU": {
    "SEZL": -0.12,
    "MU": 1.0,
    "CRDO": 0.85,
    "PLTR": 0.69
   },
   "CRDO": {
    "SEZL": -0.05,
    "MU": 0.85,
    "CRDO": 1.0,
    "PLTR": 0.65
   },
   "PLTR": {
    "SEZL": 0.11,
    "MU": 0.69,
    "CRDO": 0.65,
    "PLTR": 1.0
   }
  },
  "caveat": "Share is of KNOWN dollars only; whole-portfolio share is insufficient data until SEZL size is known."
 },
 "disclaimer": "This is research, not a trade call."
};
