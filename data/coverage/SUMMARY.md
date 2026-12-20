# Coverage summary

Worked out by `node tools/coverage_summary.mjs` from the records in this folder. Do not edit by hand:
change the records and run the tool. A test fails if this file falls behind them.

## Risk map (`risk_map.csv`)

86 middle-level risks in 13 groups, each judged for individuals and for organizations.
Coverage = (done + half of partly) / (done + partly + not yet); not applicable and out of scope are left out.

| Group | Risks | Done | Partly | Not yet | Not applicable / out of scope | Coverage |
|---|---|---|---|---|---|---|
| 1 自然災害 | 8 | 14 | 2 | 0 | 0 | 93.8% |
| 2 交通事故 | 5 | 7 | 3 | 0 | 0 | 85.0% |
| 3 労働災害 | 7 | 8 | 0 | 0 | 6 | 100.0% |
| 4 産業事故・設備事故 | 5 | 5 | 2 | 0 | 3 | 85.7% |
| 5 火災事故 | 5 | 7 | 0 | 0 | 3 | 100.0% |
| 6 医療・健康事故 | 4 | 3 | 0 | 0 | 5 | 100.0% |
| 7 公衆衛生・感染症 | 4 | 5 | 0 | 0 | 3 | 100.0% |
| 8 犯罪事件 | 17 | 22 | 2 | 0 | 10 | 95.8% |
| 9 サイバー事件 | 9 | 13 | 0 | 0 | 5 | 100.0% |
| 10 社会インフラ障害 | 7 | 10 | 2 | 0 | 2 | 91.7% |
| 11 消費者事故 | 6 | 9 | 1 | 0 | 2 | 95.0% |
| 12 レピュテーション | 3 | 4 | 0 | 0 | 2 | 100.0% |
| 13 生活・経済(追加) | 6 | 8 | 0 | 0 | 4 | 100.0% |
| **All** | **86** | **115** | **12** | **0** | **45** | **95.3%** |

## Well-known real incidents (`real_cases.csv`)

Coverage in scope = covered / (covered + not covered). Incidents left out on purpose (medicine, prevention that rests on people's honesty, unconfirmed reports, harms with no shield the visitor can set up) are not counted.

| Region | Incidents | Covered | Left out on purpose | Not covered | Coverage in scope |
|---|---|---|---|---|---|
| Japan | 60 | 47 | 12 | 1 | 97.9% |
| Outside Japan | 48 | 45 | 3 | 0 | 100.0% |
| **All** | 108 | 92 | 15 | 1 | 98.9% |

## Random samples from public incident databases (`samples/`)

Each sample was drawn at random and judged one record at a time. Coverage = covered / in scope.

| Sample | Records | Out of scope | In scope | Covered | Not covered | Coverage (95% interval) |
|---|---|---|---|---|---|---|
| aiid_1 | 120 | 66 | 54 | 52 | 2 | 96.3% (87-99%) |
| accident_db_1 | 120 | 46 | 74 | 74 | 0 | 100.0% (95-100%) |
| accident_db_2 | 120 | 46 | 74 | 74 | 0 | 100.0% (95-100%) |
| vcdb_1 | 120 | 19 | 101 | 65 | 36 | 64.4% (55-73%) |
| vcdb_2 | 120 | 11 | 109 | 100 | 9 | 91.7% (85-96%) |
| saferproducts_1 | 120 | 13 | 107 | 107 | 0 | 100.0% (97-100%) |
| osha_1 | 120 | 7 | 113 | 87 | 26 | 77.0% (68-84%) |
| osha_2 | 120 | 8 | 112 | 112 | 0 | 100.0% (97-100%) |
| noaa_1 | 120 | 81 | 39 | 29 | 10 | 74.4% (59-85%) |
| noaa_2 | 120 | 76 | 44 | 37 | 7 | 84.1% (71-92%) |
| bbb_1 | 120 | 4 | 116 | 88 | 28 | 75.9% (67-83%) |
| bbb_2 | 120 | 1 | 119 | 117 | 2 | 98.3% (94-100%) |

Notes:

- A second sample (`_2`) was drawn after the gaps found in the first were filled, so the second is the fairer measure of the current knowledge base. The first samples were used to find gaps and are not quality evidence after the fixes.
- `saferproducts_1`: "covered" includes 63 reports where the only shield is a recall notice (`カバー(リコール通知だけ)`); 44 have shields fitted to the hazard.
- `noaa_1`: only the judgment of each sample number survives, not the Event IDs.
- Who judged: the samples were judged by AI (Claude) reading each record, with no second reviewer. The descriptions of each sample are in `samples/index.csv`.

## Top categories in complaint and fraud-report statistics (`complaint_stats.csv`)

The most reported categories in national complaint and fraud-report statistics, checked against the knowledge base. Coverage = (covered + half of partly) / (covered + partly + not covered); out of scope (medicine) is left out.

| Source | Categories | Covered | Partly | Not covered | Out of scope | Coverage |
|---|---|---|---|---|---|---|
| FTC Consumer Sentinel | 9 | 7 | 1 | 0 | 1 | 93.8% |
| PIO-NET | 10 | 10 | 0 | 0 | 0 | 100.0% |
| Action Fraud(FOI) | 1 | 1 | 0 | 0 | 0 | 100.0% |
| UK Finance(Which?) | 1 | 1 | 0 | 0 | 0 | 100.0% |
| NAC Fraud Assessment | 1 | 1 | 0 | 0 | 0 | 100.0% |
| **All** | 22 | 20 | 1 | 0 | 1 | 97.6% |

## Test case records (`test_case_records.csv`)

252 records of test cases with their source incident and the result seen on the site. The cases the test runner uses are in `data/kb_test_cases.json`.

