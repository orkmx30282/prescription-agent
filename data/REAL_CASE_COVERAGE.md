# Real-incident coverage

How many real incidents the knowledge base can turn into a prescription. The incidents come from four lists of
well-known cases (mostly Japan, some worldwide) reviewed on 2026-12-12, with duplicates merged: 73 incidents.

| Measure | Result |
|---|---|
| Incidents covered by a registered category | **58 of 73 (79%)** |
| Incidents in scope (leaving out medical harm, people-only prevention, unconfirmed reports and harms with no shield the visitor can set up) | 59 |
| Covered among those in scope | **58 of 59 (98%)** |
| Shields that are mechanisms, not "be careful" advice | **883 of 883 (100%, required by the axioms)** |
| Regression run with a small model (Gemma 4 31B), 165 cases, 2026-12-12 | **162 of 165 passed (98%)**; earlier runs 159 of 164 and 149 of 155 |
| Covered incidents with a regression test case | see data/kb_test_cases.json (`case_ja`) |

## Covered (58)

| Field | Incident | Category |
|---|---|---|
| Cyber | MGM Resorts (2023), Caesars Entertainment (2023) | account_takeover, ransomware |
| Cyber | KADOKAWA (2024) | ransomware |
| Cyber | Change Healthcare (2024), Osaka General Medical Center (2022) | it_vendor_risk, ransomware |
| Cyber | SolarWinds (2020), MOVEit Transfer (2023), Snowflake customers (2024) | it_vendor_risk |
| Cyber | Securities account takeovers, e.g. Rakuten Securities (2025); docomo account (2020) | account_takeover |
| Cyber | Japan Pension Service leak (2015); fake National Tax Agency emails | phishing, data_leak_org |
| Cyber | Benesse customer data (2014); Samsung staff pasting code into a chatbot (2023) | data_leak_org |
| Natural disaster | Noto Peninsula (2024), Kumamoto (2016) earthquakes | earthquake_shaking, earthquake_collapse |
| Natural disaster | Great East Japan Earthquake tsunami (2011) | natural_disaster, business_disaster |
| Natural disaster | Western Japan floods (2018), Northern Kyushu rain (2017), Typhoon Hagibis (2019), Atami debris flow (2021) | storm_flood, storm_wind |
| Natural disaster | Mount Ontake eruption (2014) | volcanic_eruption |
| Natural disaster | Panama Canal drought | business_disaster, extreme_weather |
| Transport | JR Fukuchiyama Line (2005), JAL 516 at Haneda (2024), KAZU I off Shiretoko (2022) | public_transport_accident |
| Transport | Ikebukuro car crash (2019) | traffic_accident |
| Supply chain | Red Sea crisis, Suez Canal blockage, US port strikes, chip shortage | business_disaster |
| Supply chain | Kojima Press attack stopping Toyota (2022), Nagoya Port ransomware (2023) | business_disaster |
| Supply chain | Yamato Transport system failure (2023) | service_outage, it_vendor_risk |
| Health (organization side) | Patient mix-up at Yokohama City University Hospital (1999) | care_safety |
| Health (organization side) | COVID-19, O157 food poisoning (Sakai, 1996) | outbreak_business |
| Health (travellers) | Ebola outbreaks | overseas_health |
| Energy and infrastructure | Fukushima Daiichi (2011) | nuclear_accident |
| Energy and infrastructure | Hokkaido blackout (2018) | business_disaster |
| Energy and infrastructure | Moss Landing battery fire (2025) | workplace_fire |
| Energy and infrastructure | Kitami gas leak (2007) | home_fire |
| Products | Paloma water heaters (2006), Takata airbags | product_recall |
| Crime | Refund scam calls | phone_scam |
| Crime | Robberies by recruits hired online (2022–2024) | home_invasion |
| Crime | Scam compounds in Southeast Asia (2024–) | fake_job_scam |
| Crime | Investment ads impersonating celebrities (2023–) | sns_investment_fraud |
| Crime | Koganei stalker attack (2016) | stalker |
| Reputation | Part-timers' prank videos | sns_leakage |
| AI | Deepfake video calls and cloned executive voices ordering transfers | deepfake_scam, bec_fraud |
| AI | AI fake job offers and fake investment pitches | fake_job_scam, sns_investment_fraud |
| Finance | Mt. Gox (2014), Coincheck (2018), FTX (2022), DMM Bitcoin (2024) | crypto_asset_loss |
| Energy and infrastructure | Wakayama water bridge collapse (2021), as a long water outage at home | home_lifeline_outage |

## Left out on purpose (14)

| Reason | Incidents |
|---|---|
| Medical and drug harm: medical advice is out of scope | Hepatitis C drug harm, HIV-tainted blood products |
| Only people's honesty prevents them, and the knowledge base prescribes no people-only shields | Daihatsu and Toyota group certification, Kobe Steel data, Mitsubishi Electric inspections, Big Motor, Johnny & Associates |
| Not confirmed by a reliable source | KARTE-related leak (2026), European supermarket refrigeration attack (2026) |
| No shield the visitor can set up | Sasago Tunnel ceiling collapse (2012), Akita wind turbine blade (2023, only operators can act), HSBC money laundering (bank compliance), face-recognition misidentification |

## Not covered yet (1)

| Gap | Incidents |
|---|---|
| Old pattern to check against existing categories | Toyota Shoji gold scam (1985) |
