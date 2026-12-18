# Coverage of the AI Incident Database

The numbers of every sample are worked out in `data/coverage/SUMMARY.md`. This page explains the AIID sample.

How much of the real-world harm recorded in the [AI Incident Database](https://incidentdatabase.ai/) (AIID) falls in this site's scope, and how much of that the knowledge base can map.

## Data

- Source: the AIID Excel export of 2026-12-07 (`AIID_Excel_Export-20261207.xlsx`), 1,867 incidents, from the Responsible AI Collaborative. The export itself is not stored in this repository; only incident IDs and our own judgments are.
- AIID's own classification (MIT risk taxonomy, filled for about 88% of incidents) puts "Fraud, scams, and targeted manipulation" first, with 479 incidents.

## Method

1. A random sample of 120 incidents was drawn (Python `random.seed(2026)`, `random.sample`). The IDs, titles and judgments are in `data/coverage/samples/aiid_1.csv`.
2. Each incident's title and description were read and judged one by one by an AI (Claude), under the criteria below.
   - **Out of scope**: harms that no visitor could have guarded against with a shield of their own. Election and political disinformation; decisions others make about people (face recognition, policing, hiring, welfare, grading); biased or offensive output; copyright; incidents inside AI labs' own evaluations; medical and self-harm topics (the site does not cover medicine); weapons and terrorism.
   - **In scope**: a person or organization could have set up a shield. These were then judged **covered** if a knowledge-base category maps the harm with fitting shields, or **not covered** if it does not.

## Results

| | Incidents | Share (95% confidence interval) |
|---|---|---|
| In scope | 54 of 120 | 45% (36-54%) |
| Covered, before the 2026-12-12 update | 47 of 54 | 87% (78-96%) |
| Covered, after the update (same 54 incidents re-judged, so likely an overstatement) | 52 of 54 | 96% |

- The largest gap was one pattern: ads that use deepfake videos of celebrities or doctors to sell pills, supplements or "cures" (5 of the 54 in-scope incidents). On 2026-12-12, fake_online_shop and subscription_trap were extended to name these ads, and two test cases were added. The "after" figure counts these as covered by design; the Gemma test run confirms the routing.
- The two remaining gaps: AI chat share links that made conversations searchable, and a cloud outage that made smart beds overheat.
- Earlier work the same day, drawn from AIID and the AI Agent Incident Register, added coverage for AI-made false claims, leaked secrets from coding agents, connected-app tokens, AI notetakers, sexual AI fakes, AI companions for children and false AI output in an organization's name (see `data/KB_CHANGELOG.md`).

## Limits

- One AI rater (Claude) judged the sample; a second, independent reviewer was not used.
- 120 incidents give a wide interval (about ±9 points on the covered share).
- "Covered" means a category exists with fitting shields, not that every model draws the map correctly. Routing is checked separately by the Gemma test cases in `data/kb_test_cases.json`.
- AIID records reported incidents, mostly from English-language news, so it over-represents some countries and kinds of harm.

## Suggested citation of the source

AI Incident Database, Responsible AI Collaborative, https://incidentdatabase.ai/, Excel export of 2026-12-07.
