/* n-packs-v1 — new series; do not splice onto v2.1 history; research only */
window.N_PACKS = {
  "id": "n-packs-v1",
  "series": "N screens v1",
  "seriesStart": "2026-11-30",
  "asOf": "2026-12-16T12:28:10-06:00",
  "day": "2026-12-16",
  "firstCaptureStatus": "captured-intraday-not-official",
  "official": false,
  "note": "New series running in parallel with frozen v2.1 packs and TTF×Books. No invented backfill, and this file is not spliced onto v2.1 track-record history. First official capture is the post-close Finviz run on 2026-11-30.",
  "s1s6": {
    "s1": "Retired as a pack; tightened pullback is a setup badge on N1, N2, N5, and N7 only.",
    "s2": "Promoted to N6 (expectations / revisions).",
    "s3": "Merged into N5 as an RS badge.",
    "s4": "Merged into N5 as a breakout badge.",
    "s5": "Isolated higher-risk lab. Not mixed into the Top 5.",
    "s6": "Retired as a pack; kept as market context (who is leading), not a membership list."
  },
  "s5Lab": {
    "id": "scr-oversold-quality",
    "name": "S5 Oversold quality (higher-risk lab)",
    "tickers": [
      "AA",
      "ABX",
      "ACMR",
      "AG",
      "ASM",
      "BKV",
      "BLBD",
      "BROS",
      "BULL",
      "BUR",
      "BVN",
      "CAI",
      "CAMT",
      "CDE",
      "CENX",
      "CRDO",
      "CRGY",
      "CVI",
      "DKS",
      "DY",
      "EOSE",
      "EQX",
      "ERO",
      "FIS",
      "GIL",
      "GRAB",
      "GROY",
      "HBM",
      "HE",
      "HIMX",
      "INOD",
      "INTR",
      "KOPN",
      "KVYO",
      "LBRT",
      "LIF",
      "MDB",
      "MGTX",
      "MNR",
      "NESR",
      "NEXA",
      "NMAX",
      "NOW",
      "NVDA",
      "OBE",
      "OGG",
      "OMDA",
      "ONDS",
      "OTF",
      "PAX",
      "PBF",
      "PBR",
      "PBR-A",
      "PICS",
      "PUMP",
      "PWP",
      "SAFE",
      "SBSW",
      "SHLS",
      "SOFI",
      "SSL",
      "SYM",
      "TEAM",
      "TGB",
      "UPST",
      "VG",
      "VIST"
    ],
    "count": 67
  },
  "s6Context": {
    "id": "scr-sector-rotation",
    "name": "S6 Sector rotation (market context)",
    "count": 199,
    "tickersSample": [
      "ACHC",
      "ACM",
      "ADMA",
      "ADT",
      "ALEC",
      "ALH",
      "ALKS",
      "AMC",
      "AMGN",
      "AMPL",
      "AMTM",
      "ANF",
      "APP",
      "APPN",
      "ARDT",
      "ARQT",
      "ATAT",
      "ATEN",
      "AVPT",
      "AXGN",
      "AZTA",
      "BAH",
      "BB",
      "BBIO",
      "BGS",
      "BHC",
      "BIIB",
      "BILL",
      "BMBL",
      "BOBS",
      "BOX",
      "BRBR",
      "BRZE",
      "CART",
      "CASY",
      "CBIO",
      "CBLL",
      "CBOE",
      "CCL",
      "CDNA"
    ]
  },
  "packs": [
    {
      "id": "n1-lynch-garp",
      "code": "N1",
      "name": "Lynch GARP (tight)",
      "purpose": "Fast growers you can still explain with PEG, not any name with a story.",
      "mapsTo": [
        "Lynch One Up on Wall Street (summary + project GARP rules)",
        "preset A"
      ],
      "publicUrl": "https://finviz.com/screener.ashx?v=111&f=cap_smallover,fa_peg_u1,fa_eps5years_o15,fa_estltgrowth_o15,fa_sales5years_o10,fa_roe_o15,fa_debteq_u1,sh_avgvol_o200,ta_sma200_pa&o=peg",
      "filters": [
        "cap_smallover",
        "fa_peg_u1",
        "fa_eps5years_o15",
        "fa_estltgrowth_o15",
        "fa_sales5years_o10",
        "fa_roe_o15",
        "fa_debteq_u1",
        "sh_avgvol_o200",
        "ta_sma200_pa"
      ],
      "postFilters": [
        {
          "id": "lynch_category",
          "rule": "Prefer Lynch category Fast Grower (or Stalwart with growth still at least 15%). If category is missing, label insufficient data — do not invent a pass."
        },
        {
          "id": "dilution",
          "rule": "Share-count change is not a large issuance (shareChangePct <= 2 when known)."
        }
      ],
      "notes": null,
      "status": "captured",
      "capturedAt": "2026-12-16T12:26:07-06:00",
      "captureSession": "intraday",
      "finvizCount": 12,
      "finvizTickers": [
        "ETON",
        "NUE",
        "GLBE",
        "QNST",
        "GCT",
        "MPWR",
        "PLMR",
        "EXEL",
        "ANET",
        "RGLD",
        "IBN",
        "EXLS"
      ],
      "tickers": [
        "QNST",
        "GCT",
        "MPWR",
        "EXEL",
        "ANET",
        "EXLS"
      ],
      "count": 6,
      "nearMiss": [
        {
          "ticker": "ETON",
          "why": "Lynch category is insufficient data, not a fast grower or stalwart; share count up 3.9% (dilution check)",
          "missing": []
        },
        {
          "ticker": "NUE",
          "why": "Lynch category is cyclical, not a fast grower or stalwart",
          "missing": []
        },
        {
          "ticker": "GLBE",
          "why": "share count up 5.2% (dilution check)",
          "missing": []
        },
        {
          "ticker": "PLMR",
          "why": "share count up 4.8% (dilution check)",
          "missing": []
        },
        {
          "ticker": "RGLD",
          "why": "Lynch category is cyclical, not a fast grower or stalwart; share count up 5.8% (dilution check)",
          "missing": []
        },
        {
          "ticker": "IBN",
          "why": "Lynch category is slow grower, not a fast grower or stalwart",
          "missing": [
            "share-count change"
          ]
        }
      ],
      "badges": {
        "EXEL": [
          "SEPA / pullback setup"
        ],
        "EXLS": [
          "SEPA / pullback setup"
        ]
      },
      "openNotes": {
        "MPWR": [
          "Lynch category not in the file"
        ]
      },
      "s1Overlay": [
        "EXEL",
        "EXLS"
      ],
      "filtersDroppedByFinviz": []
    },
    {
      "id": "n2-quality-compounder",
      "code": "N2",
      "name": "Quality compounder",
      "purpose": "Businesses that earn high returns on capital, can reinvest, and do not need leverage to look good.",
      "mapsTo": [
        "Fisher",
        "Buffett/Munger/Smith/Ackman",
        "AQR QMJ",
        "Mayer leave-winners-alone",
        "preset E (52-week high used as a setup flag, not an eligibility filter)"
      ],
      "publicUrl": "https://finviz.com/screener.ashx?v=111&f=cap_midover,fa_roe_o20,fa_roi_o20,fa_grossmargin_o50,fa_opermargin_o20,fa_debteq_u0.5,fa_eps5years_o10,fa_sales5years_o5,fa_pfcf_u30,sh_avgvol_o500&o=roe",
      "filters": [
        "cap_midover",
        "fa_roe_o20",
        "fa_roi_o20",
        "fa_grossmargin_o50",
        "fa_opermargin_o20",
        "fa_debteq_u0.5",
        "fa_eps5years_o10",
        "fa_sales5years_o5",
        "fa_pfcf_u30",
        "sh_avgvol_o500"
      ],
      "postFilters": [
        {
          "id": "fscore_ge5",
          "rule": "Piotroski F-score >= 5 when known (compounders are not deep value)."
        },
        {
          "id": "gross_profitability",
          "rule": "Novy-Marx gross profitability or gross margin is stable/rising when the file has it."
        },
        {
          "id": "dilution",
          "rule": "Fisher/Nomad: no heavy dilution (shareChangePct <= 2 when known)."
        }
      ],
      "notes": null,
      "status": "captured",
      "capturedAt": "2026-12-16T12:26:07-06:00",
      "captureSession": "intraday",
      "finvizCount": 20,
      "finvizTickers": [
        "PIPR",
        "AEM",
        "PCTY",
        "B",
        "RMD",
        "NEM",
        "ZM",
        "WSE",
        "SEIC",
        "IAG",
        "KGC",
        "QLYS",
        "DECK",
        "EXEL",
        "AU",
        "GFI",
        "ASML",
        "SKHY",
        "MU",
        "NVDA"
      ],
      "tickers": [
        "PIPR",
        "AEM",
        "PCTY",
        "B",
        "RMD",
        "NEM",
        "ZM",
        "WSE",
        "SEIC",
        "KGC",
        "QLYS",
        "DECK",
        "EXEL",
        "AU",
        "GFI",
        "ASML",
        "SKHY",
        "MU"
      ],
      "count": 18,
      "nearMiss": [
        {
          "ticker": "IAG",
          "why": "gross profitability is below the 0.33 books cut (kept, flagged); share count up 6.5%",
          "missing": []
        },
        {
          "ticker": "NVDA",
          "why": "F-score 4 is below 5",
          "missing": []
        }
      ],
      "badges": {
        "PCTY": [
          "SEPA / pullback setup"
        ],
        "EXEL": [
          "SEPA / pullback setup"
        ]
      },
      "openNotes": {
        "AEM": [
          "GPA below 0.33"
        ],
        "PCTY": [
          "GPA below 0.33"
        ],
        "B": [
          "GPA below 0.33"
        ],
        "NEM": [
          "GPA below 0.33"
        ],
        "ZM": [
          "GPA below 0.33"
        ],
        "IAG": [
          "GPA below 0.33"
        ],
        "KGC": [
          "GPA below 0.33"
        ]
      },
      "s1Overlay": [
        "PCTY",
        "EXEL"
      ],
      "filtersDroppedByFinviz": []
    },
    {
      "id": "n3-magic-formula",
      "code": "N3",
      "name": "Magic Formula / cheap quality",
      "purpose": "Good businesses at a low earnings yield, Greenblatt-style, with a quality safety net.",
      "mapsTo": [
        "Greenblatt Little Book / 2010 Forbes briefing",
        "Piotroski",
        "Graham margin of safety",
        "preset B without the 52-week-high filter"
      ],
      "publicUrl": "https://finviz.com/screener.ashx?v=111&f=cap_smallover,fa_roi_o25,fa_evebitda_u10,fa_pe_profitable,sh_avgvol_o200,geo_usa&o=roi",
      "filters": [
        "cap_smallover",
        "fa_roi_o25",
        "fa_evebitda_u10",
        "fa_pe_profitable",
        "sh_avgvol_o200",
        "geo_usa"
      ],
      "postFilters": [
        {
          "id": "fscore_ge7",
          "rule": "Piotroski F-score >= 7 when known; otherwise near-miss, not a silent pass."
        },
        {
          "id": "exclude_falling_knife",
          "rule": "Not a falling knife on the 200-day unless F >= 8 and the thesis is value, not trend."
        }
      ],
      "notes": null,
      "status": "captured",
      "capturedAt": "2026-12-16T12:26:07-06:00",
      "captureSession": "intraday",
      "finvizCount": 42,
      "finvizTickers": [
        "DK",
        "BKE",
        "KRT",
        "MPC",
        "PBF",
        "HPQ",
        "XZO",
        "NRIX",
        "IT",
        "PARR",
        "ZVRA",
        "EXPE",
        "ALEC",
        "STRL",
        "NFLX",
        "VLO",
        "LOPE",
        "INSW",
        "IESC",
        "BLBD",
        "APAM",
        "DECK",
        "AMP",
        "CARG",
        "MO",
        "AUGO",
        "EVER",
        "CENX",
        "DAVE",
        "ADBE",
        "HRB",
        "GTX",
        "TRS",
        "MAX",
        "DELL",
        "CXW",
        "MU",
        "AGEN",
        "IRWD",
        "RIGL",
        "SNDK",
        "ABUS"
      ],
      "tickers": [
        "MPC",
        "HPQ",
        "EXPE",
        "CARG",
        "MO",
        "CENX",
        "HRB",
        "GTX",
        "CXW",
        "MU"
      ],
      "count": 10,
      "nearMiss": [
        {
          "ticker": "DK",
          "why": "F-score 5 is below 7; below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "BKE",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score"
          ]
        },
        {
          "ticker": "KRT",
          "why": "F-score 6 is below 7; below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "PBF",
          "why": "F-score 4 is below 7; below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "XZO",
          "why": "F-score missing — near-miss, not a silent pass; below the 200-day average without F-score 8+",
          "missing": [
            "F-score"
          ]
        },
        {
          "ticker": "NRIX",
          "why": "F-score 4 is below 7; below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "IT",
          "why": "F-score 5 is below 7",
          "missing": []
        },
        {
          "ticker": "PARR",
          "why": "F-score 6 is below 7; below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "ZVRA",
          "why": "F-score 4 is below 7; below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "ALEC",
          "why": "F-score 1 is below 7",
          "missing": []
        },
        {
          "ticker": "STRL",
          "why": "below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "NFLX",
          "why": "below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "VLO",
          "why": "F-score 5 is below 7",
          "missing": []
        },
        {
          "ticker": "LOPE",
          "why": "F-score 5 is below 7; below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "INSW",
          "why": "F-score 6 is below 7",
          "missing": []
        },
        {
          "ticker": "IESC",
          "why": "below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "BLBD",
          "why": "F-score 6 is below 7; below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "APAM",
          "why": "F-score 3 is below 7; below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "DECK",
          "why": "F-score 5 is below 7; below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "AMP",
          "why": "below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "AUGO",
          "why": "F-score missing — near-miss, not a silent pass; below the 200-day average without F-score 8+",
          "missing": [
            "F-score"
          ]
        },
        {
          "ticker": "EVER",
          "why": "F-score 6 is below 7",
          "missing": []
        },
        {
          "ticker": "DAVE",
          "why": "F-score 6 is below 7; below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "ADBE",
          "why": "below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "TRS",
          "why": "F-score 6 is below 7; below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "MAX",
          "why": "F-score 4 is below 7",
          "missing": []
        },
        {
          "ticker": "DELL",
          "why": "below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "AGEN",
          "why": "F-score 4 is below 7",
          "missing": []
        },
        {
          "ticker": "IRWD",
          "why": "F-score 6 is below 7",
          "missing": []
        },
        {
          "ticker": "RIGL",
          "why": "below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "SNDK",
          "why": "below the 200-day average without F-score 8+",
          "missing": []
        },
        {
          "ticker": "ABUS",
          "why": "F-score 4 is below 7; below the 200-day average without F-score 8+",
          "missing": []
        }
      ],
      "badges": {},
      "openNotes": {},
      "s1Overlay": [],
      "filtersDroppedByFinviz": []
    },
    {
      "id": "n4-piotroski-value",
      "code": "N4",
      "name": "Piotroski value",
      "purpose": "Cheap, beaten-up names whose financials are turning up, not just a low price.",
      "mapsTo": [
        "Piotroski 2000",
        "Graham enterprising",
        "Sloan accruals",
        "preset F"
      ],
      "publicUrl": "https://finviz.com/screener.ashx?v=111&f=cap_smallover,fa_pb_u1,fa_roa_pos,fa_pe_profitable,fa_curratio_o1,fa_ltdebteq_u0.5,sh_avgvol_o100,geo_usa&o=pb",
      "filters": [
        "cap_smallover",
        "fa_pb_u1",
        "fa_roa_pos",
        "fa_pe_profitable",
        "fa_curratio_o1",
        "fa_ltdebteq_u0.5",
        "sh_avgvol_o100",
        "geo_usa"
      ],
      "postFilters": [
        {
          "id": "fscore_ge7",
          "rule": "Computed F-score >= 7 (Finviz only approximates a few bits)."
        },
        {
          "id": "accruals",
          "rule": "Sloan: cash from operations should not lag earnings badly when both are in the file."
        },
        {
          "id": "dilution",
          "rule": "Skip if share count is up more than 10% without a stated use of proceeds."
        }
      ],
      "notes": null,
      "status": "captured",
      "capturedAt": "2026-12-16T12:26:07-06:00",
      "captureSession": "intraday",
      "finvizCount": 42,
      "finvizTickers": [
        "CTVA",
        "TBLA",
        "FOR",
        "WGO",
        "DMC",
        "PURR",
        "VSNT",
        "GIII",
        "MBUU",
        "SD",
        "HUBG",
        "STRA",
        "XPRO",
        "KE",
        "MTH",
        "CHRD",
        "THO",
        "IMKTA",
        "LEN",
        "IPI",
        "PBF",
        "SPB",
        "OPY",
        "PLAB",
        "MHO",
        "TRC",
        "COF",
        "ONDS",
        "MTUS",
        "TDS",
        "TRS",
        "LZB",
        "GPRE",
        "SCSC",
        "ETD",
        "NBBK",
        "CNX",
        "MHK",
        "NOV",
        "BCC",
        "CRMD"
      ],
      "tickers": [
        "WGO",
        "SPB",
        "LZB",
        "SCSC"
      ],
      "count": 4,
      "nearMiss": [
        {
          "ticker": "CTVA",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "TBLA",
          "why": "F-score 6 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "FOR",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "DMC",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "PURR",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "VSNT",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "GIII",
          "why": "F-score 5 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "MBUU",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "SD",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "HUBG",
          "why": "F-score 6 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "STRA",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "XPRO",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "KE",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "MTH",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "CHRD",
          "why": "F-score 5 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "THO",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "IMKTA",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "LEN",
          "why": "F-score 3 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "IPI",
          "why": "F-score 5 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "PBF",
          "why": "F-score 4 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "OPY",
          "why": "F-score 5 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "PLAB",
          "why": "F-score 6 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "MHO",
          "why": "F-score 4 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "TRC",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "COF",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "ONDS",
          "why": "F-score 5 is below 7; share count up 217.2%",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "MTUS",
          "why": "F-score 5 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "TDS",
          "why": "F-score 5 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "TRS",
          "why": "F-score 6 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "GPRE",
          "why": "F-score 5 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "ETD",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "NBBK",
          "why": "F-score missing — near-miss, not a silent pass",
          "missing": [
            "F-score",
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "CNX",
          "why": "F-score 6 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "MHK",
          "why": "F-score 6 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "NOV",
          "why": "F-score 5 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "BCC",
          "why": "F-score 5 is below 7",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        },
        {
          "ticker": "CRMD",
          "why": "F-score 6 is below 7; share count up 36.4%",
          "missing": [
            "Sloan accruals (cash vs earnings) not in the file"
          ]
        }
      ],
      "badges": {},
      "openNotes": {
        "WGO": [
          "Sloan accruals (cash vs earnings) not in the file"
        ],
        "SPB": [
          "Sloan accruals (cash vs earnings) not in the file"
        ],
        "LZB": [
          "Sloan accruals (cash vs earnings) not in the file"
        ],
        "SCSC": [
          "Sloan accruals (cash vs earnings) not in the file"
        ]
      },
      "s1Overlay": [],
      "filtersDroppedByFinviz": []
    },
    {
      "id": "n5-canslim-sepa",
      "code": "N5",
      "name": "CAN SLIM / SEPA momentum-growth",
      "purpose": "Leaders in a genuine uptrend, with earnings already accelerating.",
      "mapsTo": [
        "O'Neil CAN SLIM (IBD education)",
        "Minervini SEPA trend template",
        "S3 RS and S4 breakout as badges, not peer packs",
        "preset C"
      ],
      "publicUrl": "https://finviz.com/screener.ashx?v=111&f=cap_smallover,sh_price_o10,fa_epsqoq_o20,fa_salesqoq_o15,fa_eps3years_o15,fa_roe_o10,sh_avgvol_o300,ta_sma50_sa200,ta_highlow52w_b0to10h&o=-perf26w",
      "filters": [
        "cap_smallover",
        "sh_price_o10",
        "fa_epsqoq_o20",
        "fa_salesqoq_o15",
        "fa_eps3years_o15",
        "fa_roe_o10",
        "sh_avgvol_o300",
        "ta_sma50_sa200",
        "ta_highlow52w_b0to10h"
      ],
      "postFilters": [
        {
          "id": "price_above_sma50",
          "rule": "Price is above the 50-day average when the file has it."
        },
        {
          "id": "sepa_ge6",
          "rule": "Minervini trend-template bits >= 6 of 7 when scored."
        },
        {
          "id": "rs_proxy",
          "rule": "RS proxy: 26-week +20% and 13-week +10% when performance is in the file; otherwise no RS badge."
        },
        {
          "id": "breakout_badge",
          "rule": "S4-style breakout badge if new 50-day high and relative volume >= 1.5, not required for membership."
        }
      ],
      "notes": "Finviz cannot encode both price>SMA50 and SMA50>SMA200 (same ta_sma50 key). URL keeps SMA50>SMA200; price above the 50-day is a post-filter. 26-week RS is also a post-filter / sort, not a second ta_perf key.",
      "status": "captured",
      "capturedAt": "2026-12-16T12:26:07-06:00",
      "captureSession": "intraday",
      "finvizCount": 13,
      "finvizTickers": [
        "CDNA",
        "GCT",
        "ETON",
        "FIGS",
        "SN",
        "SLDE",
        "EXLS",
        "CBOE",
        "FOXA",
        "FOX",
        "ANET",
        "ASND",
        "TRGP"
      ],
      "tickers": [
        "CDNA",
        "GCT",
        "ETON",
        "FIGS",
        "SN",
        "EXLS",
        "CBOE",
        "FOXA",
        "FOX",
        "ANET",
        "ASND"
      ],
      "count": 11,
      "nearMiss": [
        {
          "ticker": "SLDE",
          "why": "price is not above the 50-day average",
          "missing": []
        },
        {
          "ticker": "TRGP",
          "why": "price is not above the 50-day average",
          "missing": []
        }
      ],
      "badges": {
        "CDNA": [
          "S3 RS leader"
        ],
        "GCT": [
          "S3 RS leader"
        ],
        "ETON": [
          "S3 RS leader"
        ],
        "FIGS": [
          "S3 RS leader"
        ],
        "SN": [
          "S3 RS leader"
        ],
        "EXLS": [
          "S3 RS leader",
          "SEPA / pullback setup"
        ],
        "CBOE": [
          "S3 RS leader"
        ],
        "ASND": [
          "SEPA / pullback setup"
        ]
      },
      "openNotes": {},
      "s1Overlay": [
        "EXLS",
        "ASND"
      ],
      "filtersDroppedByFinviz": []
    },
    {
      "id": "n6-expectations",
      "code": "N6",
      "name": "Expectations / revision leaders",
      "purpose": "Names where the forward view is being revised up — what Mauboussin actually trades on.",
      "mapsTo": [
        "Mauboussin Expectations Investing (author papers)",
        "Damodaran implied growth vs fade",
        "S2 earnings momentum"
      ],
      "publicUrl": "https://finviz.com/screener.ashx?v=111&f=cap_smallover,sh_avgvol_o500,fa_epsqoq_o20,fa_epsyoy_o20,fa_epsrev_bp,an_recom_buybetter,ta_sma50_pa&o=-epsqoq",
      "filters": [
        "cap_smallover",
        "sh_avgvol_o500",
        "fa_epsqoq_o20",
        "fa_epsyoy_o20",
        "fa_epsrev_bp",
        "an_recom_buybetter",
        "ta_sma50_pa"
      ],
      "postFilters": [
        {
          "id": "revision_up",
          "rule": "At least one forward estimate raised in the latest cycle when peers/revisions data exist; otherwise label insufficient data."
        },
        {
          "id": "fscore_not_collapsing",
          "rule": "Skip if F-score is known and collapsing even as estimates rise."
        }
      ],
      "notes": null,
      "status": "captured",
      "capturedAt": "2026-12-16T12:26:07-06:00",
      "captureSession": "intraday",
      "finvizCount": 114,
      "finvizTickers": [
        "LFST",
        "ETON",
        "ATRC",
        "CMBT",
        "CDNA",
        "CTRI",
        "ZETA",
        "DCTH",
        "FNKO",
        "RELY",
        "PTGX",
        "ELMT",
        "RKT",
        "HLIT",
        "GDYN",
        "ATRO",
        "ALEC",
        "CALY",
        "TENB",
        "VIAV",
        "MAIR",
        "SOLS",
        "TLS",
        "LSCC",
        "EQPT",
        "QNST",
        "SUPN",
        "THC",
        "AVAH",
        "ASND",
        "DD",
        "MRCY",
        "PAYS",
        "PRCH",
        "JBL",
        "EXTR",
        "PUBM",
        "CHYM",
        "VCEL",
        "AXGN",
        "WWW",
        "ELAN",
        "DNLI",
        "FLYW",
        "BB",
        "SANM",
        "KNSA",
        "FROG",
        "FOSL",
        "AAON",
        "AMC",
        "POWW",
        "PTRN",
        "GKOS",
        "CVLT",
        "PGNY",
        "FIGS",
        "CODI",
        "TBBB",
        "PRVA",
        "ANGX",
        "GRDN",
        "AVGO",
        "SEZL",
        "ANET",
        "RSKD",
        "SN",
        "YOU",
        "BTSG",
        "ALGT",
        "APP",
        "ATI",
        "NEO",
        "MGNI",
        "HAS",
        "NTSK",
        "ANF",
        "COHR",
        "DRS",
        "CSCO",
        "RCEL",
        "BBIO",
        "IRWD",
        "RMBS",
        "PAY",
        "PAR",
        "WDC",
        "PCOR",
        "HWM",
        "MPWR",
        "ADMA",
        "CPAY",
        "AVPT",
        "NNBR",
        "BLZE",
        "ABNB",
        "GCT",
        "NXPI",
        "RGLD",
        "CHWY",
        "ATEN",
        "REGN",
        "S",
        "HTHT",
        "EQIX",
        "NUVB",
        "BOOT",
        "EXLS",
        "O",
        "SIBN",
        "LINC",
        "EXEL"
      ],
      "tickers": [
        "ETON",
        "ZETA",
        "PTGX",
        "QNST",
        "ASND",
        "PAYS",
        "FLYW",
        "KNSA",
        "FROG",
        "FIGS",
        "AVGO",
        "SEZL",
        "ANET",
        "SN",
        "APP",
        "NTSK",
        "CSCO",
        "IRWD",
        "PAY",
        "ABNB",
        "GCT",
        "NXPI",
        "RGLD",
        "EXLS",
        "EXEL"
      ],
      "count": 25,
      "nearMiss": [
        {
          "ticker": "LFST",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "ATRC",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "CMBT",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "CDNA",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "CTRI",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "DCTH",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "FNKO",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "RELY",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "ELMT",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "RKT",
          "why": "no forward estimate was raised in the latest cycle on file",
          "missing": []
        },
        {
          "ticker": "HLIT",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "GDYN",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "ATRO",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "ALEC",
          "why": "F-score 1 looks weak even as estimates are in the screen",
          "missing": []
        },
        {
          "ticker": "CALY",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "TENB",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "VIAV",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "MAIR",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "SOLS",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "TLS",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "LSCC",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "EQPT",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "SUPN",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "THC",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "AVAH",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "DD",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "MRCY",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "PRCH",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "JBL",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "EXTR",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "PUBM",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "CHYM",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "VCEL",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "AXGN",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "WWW",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "ELAN",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "DNLI",
          "why": "revisions data missing — not a silent pass; F-score 3 looks weak even as estimates are in the screen",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "BB",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "SANM",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "FOSL",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "AAON",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "AMC",
          "why": "F-score 2 looks weak even as estimates are in the screen",
          "missing": []
        },
        {
          "ticker": "POWW",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "PTRN",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "GKOS",
          "why": "F-score 3 looks weak even as estimates are in the screen",
          "missing": []
        },
        {
          "ticker": "CVLT",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "PGNY",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "CODI",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "TBBB",
          "why": "revisions data missing — not a silent pass; F-score 3 looks weak even as estimates are in the screen",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "PRVA",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "ANGX",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "GRDN",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "RSKD",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "YOU",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "BTSG",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "ALGT",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "ATI",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "NEO",
          "why": "revisions data missing — not a silent pass; F-score 3 looks weak even as estimates are in the screen",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "MGNI",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "HAS",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "ANF",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "COHR",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "DRS",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "RCEL",
          "why": "revisions data missing — not a silent pass; F-score 3 looks weak even as estimates are in the screen",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "BBIO",
          "why": "F-score 3 looks weak even as estimates are in the screen",
          "missing": []
        },
        {
          "ticker": "RMBS",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "PAR",
          "why": "revisions data missing — not a silent pass; F-score 3 looks weak even as estimates are in the screen",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "WDC",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "PCOR",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "HWM",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "MPWR",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "ADMA",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "CPAY",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "AVPT",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "NNBR",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "BLZE",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "CHWY",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "ATEN",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "REGN",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "S",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "HTHT",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "EQIX",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "NUVB",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "BOOT",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "O",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "SIBN",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        },
        {
          "ticker": "LINC",
          "why": "revisions data missing — not a silent pass",
          "missing": [
            "EPS revisions"
          ]
        }
      ],
      "badges": {},
      "openNotes": {},
      "s1Overlay": [],
      "filtersDroppedByFinviz": []
    },
    {
      "id": "n7-fcf-compounder",
      "code": "N7",
      "name": "FCF compounder",
      "purpose": "Cash-generative growers at a sane free-cash-flow price. Insider ownership is a badge, not a second pack.",
      "mapsTo": [
        "TTF×Books FCF Compounder (frozen pack kept for PIT)",
        "Fisher",
        "Damodaran",
        "Fundsmith/Nomad"
      ],
      "publicUrl": "https://finviz.com/screener.ashx?v=111&f=cap_smallover,fa_debteq_u1,fa_eps5years_o10,fa_estltgrowth_o10,fa_peg_u2,fa_pfcf_u30,fa_roe_o10,fa_sales5years_o5,sh_avgvol_o200,ta_rsi_nob60,ta_sma200_pa,ta_sma50_pa&o=pfcf",
      "filters": [
        "cap_smallover",
        "fa_debteq_u1",
        "fa_eps5years_o10",
        "fa_estltgrowth_o10",
        "fa_peg_u2",
        "fa_pfcf_u30",
        "fa_roe_o10",
        "fa_sales5years_o5",
        "sh_avgvol_o200",
        "ta_rsi_nob60",
        "ta_sma200_pa",
        "ta_sma50_pa"
      ],
      "postFilters": [
        {
          "id": "insider_badge",
          "rule": "Insider ownership >= 10% is a skin-in-the-game badge (the old Long vs FCF pack difference)."
        },
        {
          "id": "dilution",
          "rule": "Fisher/Nomad dilution check when share change is known."
        }
      ],
      "notes": null,
      "status": "captured",
      "capturedAt": "2026-12-16T12:26:07-06:00",
      "captureSession": "intraday",
      "finvizCount": 19,
      "finvizTickers": [
        "QNST",
        "PLMR",
        "EXEL",
        "CTS",
        "GCT",
        "NXPI",
        "RGLD",
        "PCTY",
        "FSS",
        "G",
        "NYT",
        "HAYW",
        "ENSG",
        "MSA",
        "EXLS",
        "TW",
        "PAY",
        "STE",
        "NDAQ"
      ],
      "tickers": [
        "QNST",
        "EXEL",
        "CTS",
        "GCT",
        "NXPI",
        "PCTY",
        "FSS",
        "G",
        "NYT",
        "HAYW",
        "ENSG",
        "MSA",
        "EXLS",
        "TW",
        "PAY",
        "STE",
        "NDAQ"
      ],
      "count": 17,
      "nearMiss": [
        {
          "ticker": "PLMR",
          "why": "share count up 4.8%",
          "missing": []
        },
        {
          "ticker": "RGLD",
          "why": "share count up 5.8%",
          "missing": []
        }
      ],
      "badges": {
        "PCTY": [
          "insider ownership ≥ 10%",
          "SEPA / pullback setup"
        ],
        "NYT": [
          "insider ownership ≥ 10%"
        ],
        "NDAQ": [
          "insider ownership ≥ 10%"
        ],
        "EXEL": [
          "SEPA / pullback setup"
        ],
        "G": [
          "SEPA / pullback setup"
        ],
        "HAYW": [
          "SEPA / pullback setup"
        ],
        "EXLS": [
          "SEPA / pullback setup"
        ],
        "STE": [
          "SEPA / pullback setup"
        ]
      },
      "openNotes": {},
      "s1Overlay": [
        "EXEL",
        "PCTY",
        "G",
        "HAYW",
        "EXLS",
        "STE"
      ],
      "filtersDroppedByFinviz": []
    },
    {
      "id": "n8-cyclical-quality",
      "code": "N8",
      "name": "Cyclical quality",
      "purpose": "Good cyclicals when the multiple is low, with a mid-cycle brake so peak earnings are not treated as normal.",
      "mapsTo": [
        "Lynch cyclicals",
        "Graham (do not treat peak EPS as owner earnings)",
        "Damodaran fade",
        "v2.1 Cyclical Quality pre-filter (that pack stays frozen)"
      ],
      "publicUrl": "https://finviz.com/screener.ashx?v=111&f=cap_midover,fa_debteq_u1,fa_fpe_u20,fa_roe_o5,fa_evebitda_u15,sh_avgvol_o500,ta_sma50_pa,ta_sma200_pa,ta_rsi_nob60&o=pe",
      "filters": [
        "cap_midover",
        "fa_debteq_u1",
        "fa_fpe_u20",
        "fa_roe_o5",
        "fa_evebitda_u15",
        "sh_avgvol_o500",
        "ta_sma50_pa",
        "ta_sma200_pa",
        "ta_rsi_nob60"
      ],
      "postFilters": [
        {
          "id": "fscore_ge5",
          "rule": "F-score >= 5 when known."
        },
        {
          "id": "midcycle_brake",
          "rule": "If the Lynch cyclical-low-PEG warning is on, keep as Watch/near-miss unless a mid-cycle read is already in the file."
        }
      ],
      "notes": null,
      "status": "captured",
      "capturedAt": "2026-12-16T12:26:07-06:00",
      "captureSession": "intraday",
      "finvizCount": 32,
      "finvizTickers": [
        "CMCSA",
        "HRMY",
        "G",
        "SIRI",
        "FOX",
        "ANF",
        "YMM",
        "FOXA",
        "GCT",
        "ITRI",
        "ADMA",
        "OGS",
        "AMTM",
        "YUMC",
        "ATAT",
        "NXPI",
        "HAYW",
        "WTW",
        "GD",
        "SNN",
        "DIS",
        "OPCH",
        "BEKE",
        "BRO",
        "ICE",
        "TGLS",
        "ZBH",
        "SNY",
        "SARO",
        "EMBJ",
        "TPC",
        "BDX"
      ],
      "tickers": [
        "CMCSA",
        "HRMY",
        "G",
        "SIRI",
        "FOX",
        "ANF",
        "YMM",
        "FOXA",
        "GCT",
        "ITRI",
        "ADMA",
        "OGS",
        "AMTM",
        "YUMC",
        "ATAT",
        "HAYW",
        "WTW",
        "GD",
        "SNN",
        "DIS",
        "OPCH",
        "ICE",
        "TGLS",
        "ZBH",
        "SNY",
        "SARO",
        "EMBJ",
        "TPC",
        "BDX"
      ],
      "count": 29,
      "nearMiss": [
        {
          "ticker": "NXPI",
          "why": "F-score 4 is below 5",
          "missing": []
        },
        {
          "ticker": "BEKE",
          "why": "F-score 3 is below 5",
          "missing": []
        },
        {
          "ticker": "BRO",
          "why": "F-score 4 is below 5",
          "missing": []
        }
      ],
      "badges": {},
      "openNotes": {},
      "s1Overlay": [],
      "filtersDroppedByFinviz": []
    }
  ],
  "disclaimer": "Research only, not investment advice."
};
