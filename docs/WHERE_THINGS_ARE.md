# Where things are

One record has one master copy. This page lists each record, its master and how it is kept
up to date. Read it before you change a record or make a new one.

## Rules

1. Each kind of record has one master, listed below. Copies elsewhere are not edited.
2. Before making a new record, look here, in this repository and in the author's artifacts
   for one that already exists. Extend it instead of starting another.
3. Numbers in the README and on Devpost are taken from generated files
   (`data/coverage/SUMMARY.md`, the output of `tools/list_source_checks.mjs`), not typed by hand.
4. The handover note, `docs/HANDOVER.md`, is updated at the end of each working session and lists
   every place outside this repository that the work touched.

## Definitions (the author's; use only these words)

- **A gate is a threat.** **A shield keeps that gate's threat from happening.** A shield therefore
  belongs to that gate: the page shows it under that gate ("Shields that keep this from happening"),
  and its words end "..., which breaks the chain to Gate X" with X that gate.
- **A shield is judged by what it does when it works.** It belongs at a gate if, working as designed,
  it keeps that gate's threat from happening. Conditions under which it might not work (a stolen
  password, a service that does not support it) are not listed, and no new limits are written for
  them. A measure that leaves the threat possible even when it works as designed (deleting old
  messages still leaves recent ones to read) is not a shield: that gate stays empty. (The author's
  rule, 2026-12-19.)
- In `data/knowledge_base_en.json`, `key_shields` files each shield under the gate that leads to the
  one it protects. That key says only which way into the chain the shield belongs to (a shield filed
  under A2 is shown only when A2 is drawn). It is not the shield's gate: never describe a shield's
  place by its key. `data/SOURCE_CHECKS.csv` gives each shield's place as the gate it is shown under.
- The starting gates (A, A1, A2...) come straight from the root cause: no shield is shown under them.

## In this repository (master)

| Record | File | Kept up to date by |
|---|---|---|
| Knowledge base | `data/knowledge_base_en.json` | `node tools/build_kb.mjs` builds `js/kb-data.js` from it |
| Catalogue of general shields | `data/shield_catalogue.json` | by hand, through pull requests |
| Demonstration site, Midori River City (fictional) | `demo/midori-river-city/` | its `build.py` builds the `gh-pages` branch, served at https://orkmx30282.github.io/prescription-agent/ |
| Tests from another website | `data/linked_site/` | by hand, one file for each day of tests |
| Agent network | `prescription_map.hocon` | builds `prescription_map.network.json` |
| Test cases the runner uses | `data/kb_test_cases.json` | by hand, through pull requests |
| Real-model test runs: date, version, cases run, passed (one row per run) | `data/TEST_RUNS.csv` | by hand, after each run |
| Where each shield is shown (gate, threat, shield, its words, starting points) | `data/SHIELD_PLACEMENT.csv` | `node tools/list_shield_placement.mjs` (a test fails if it falls behind the knowledge base or the page) |
| Shields checked against sources | `data/SOURCE_CHECKS.csv` | `node tools/list_source_checks.mjs` (a test fails if it falls behind the knowledge base) |
| Coverage records: risk map, well-known incidents, test case history, random samples from seven incident databases, alert-type shields, search for tools | `data/coverage/*.csv`, `data/coverage/samples/*.csv` | by hand, through pull requests |
| Coverage numbers | `data/coverage/SUMMARY.md` | `node tools/coverage_summary.mjs` (a test fails if it falls behind the records) |
| How the AIID sample was judged | `data/AIID_COVERAGE.md` | by hand |
| Review dates of categories | `data/kb_review.md` | `node tools/check_kb.mjs` |
| Changes to the knowledge base | `data/KB_CHANGELOG.md` | by hand, with each change |
| Handover: working rules, open issues and next steps | `docs/HANDOVER.md` | by hand, through a pull request at the end of each working session |
| Outside reviews by other AI systems and what came of them | `docs/EXTERNAL_REVIEWS.md` | by hand, after each review |
| Plan for keeping the site going | `docs/SUSTAINABILITY.md` | by hand, through pull requests; each step says whether it is done |

## Outside this repository

| What | Where | Master? |
|---|---|---|
| The live site | Netlify, https://prescriptions-peace-of-mind.netlify.app | No: a zip made from `main` with `git archive` and uploaded by the author |
| Project page and its text | Devpost, Open Agentic Web Challenge | Yes, for the submission text |
| Demo video | YouTube, https://youtu.be/o6qFBATRKs0 (replaced wYFK9vW5zpI on 2026-12-30, 5dklYwPLAJg on 2026-12-29, and cQEXbL7QeBY and ZkGRWN66tUQ on 2026-12-26; the first one, NpuNjOjZlVU, is private) | Yes, for the video |
| Video script (draft) | Claude Docs in the author's account | Yes, for the script; not data |
| Coverage sheet ("処方箋 KB カバー率管理表") | Claude Sheets in the author's account | No: frozen on 2026-12-18 and moved here (`data/coverage/`, `data/SOURCE_CHECKS.csv`) |
| All records in one view ("処方箋 KB 記録一覧(閲覧用)") | Claude Sheets in the author's account | No: for reading only, built from this repository with tools/build_kb_records_view.py |
| Coverage write-up for Devpost (2026-12-12) | Claude Docs in the author's account | No: old; the numbers are in `data/coverage/SUMMARY.md` |
| Monthly knowledge-base check | Scheduled task in the author's Claude account (paused on 2026-12-25) | No: it opened pull requests here; checks are now done in working sessions |
| App version of the method (Japanese, English, Korean) | Hugging Face Spaces `orkmx30282/prescription-jp`, `-en`, `-kr` | A separate system with its own knowledge base |
| Author's working folder | `C:\work\pa` on the author's computer | No: a copy of this repository |
