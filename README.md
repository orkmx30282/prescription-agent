# Prescriptions for Peace of Mind — agent edition

An open agentic website (Worldwide Agentic Web MVP spec) for the "Prescription Map for
Peace of Mind" method of Omiya and Mizota (Risk Management Today, 2026). A visitor
describes an everyday worry; the assistant traces the chain from the root cause (STOP
Rule) to the worst case and draws a prescription with shields at each gate. Every shield is
a system, a public program or a setting, never "be careful". It runs in the visitor's
browser on the visitor's own LLM key. The knowledge base covers 100+ categories of worries from
individuals and organizations. A person's own medical and health worries are not covered,
but an organization's safety management, including a hospital's, is.

## Run locally

    node <SKILL_DIR>/scripts/serve_site.mjs . --port 8080

Open http://127.0.0.1:8080/ and add your key in **⚙ AI model settings**. On localhost the
runtime also keeps the key in a cookie that any local site can read, so use a key with a
low spending limit, then delete the saved setup and close the tab afterwards.

## Network

| Agent | Job |
| --- | --- |
| `prescription_coordinator` (front) | Compares the closest worries and chooses the worry, the audience, the harm the visitor fears and the starting points; the page builds the prescription. For a worry that is not registered it drafts a map and asks the reviewer |
| `axiom_reviewer` | Checks the draft for an unregistered worry against the axioms, lists problems with fixes |

Worries in the knowledge base use only its gates and shields. For other worries the prescription
follows the axioms and the closest categories, and takes its shields from the shield
catalogue (72 general measures drawn from the knowledge base, `data/shield_catalogue.json`).
A shield the AI writes itself, when no catalogue shield fits, is written as a general kind
of measure (no product, programme, law or phone number) and labelled as not in the
catalogue. The page shows that such a prescription is not checked against the knowledge base.

## Actions

| Action | Effect | Wraps |
| --- | --- | --- |
| `list_categories` | read | `PrescriptionRules.listCategories` (js/rules.js): each worry's keywords and its one-sentence definition (who is at risk, what happens, what is lost) |
| `get_category` | read | `PrescriptionRules.getCategory` |
| `get_axioms` | read | `PrescriptionRules.getAxioms` |
| `get_shield_catalogue` | read | `PrescriptionRules.getCatalogue`: the general shields for a worry outside the knowledge base |
| `get_map` | read | `App.page.getState` (js/app.js) |
| `compare_worries` | read | `PrescriptionRules.compareWorries`: the notes, starting points and harms (every threat after the starting points, with its gate id) of up to three worries, to choose between them |
| `draw_prescription` | write | `App.page.drawRegistered`: the agent only chooses the worry, the audience and the starting points, and names the gate whose threat the visitor fears (`feared_harm`); a worry without such a gate is not drawn, so a worry is not chosen for a word it only shares with the cause; `PrescriptionRules.assemble` builds every gate, shield and worst case from the knowledge base. The visitor can change the starting points or the worry on the page, without a model |
| `show_prescription` | write | `App.page.showPrescription`: for a worry that is not registered, checks the map the agent drafted (`PrescriptionRules.check`), refuses with `ok: false`, else draws it, marked as an AI-generated draft not yet reviewed by a person |

The bridge (`bridge/bridge-actions.js`) shares four reads with every agent site
(`callerOrigins: ["*"]`): `list_categories`, `get_category`, `get_axioms` and `get_prescription`.
`get_prescription` takes a registered worry's category and the audience, and returns the finished
prescription as text, the same text this page's "Copy as text" gives (`js/prescription-text.js`).
`PrescriptionRules.assemble` builds it from the knowledge base; no model writes any of it. Drawing
on the page stays on this page. `node tools/run_kb_tests.mjs --other-site` asks a real model as
another site's visitor does, and checks that the text arrives word for word.

## Files

- `index.html`, `styles.css`, `js/app.js` (page), `js/prescription-text.js` (a prescription as words), `js/rules.js` (rules), `js/kb-data.js` (generated)
- `data/knowledge_base_en.json`: the knowledge base. After changing it, run `node tools/build_kb.mjs`
- `data/shield_catalogue.json`: the shield catalogue (72 general shields)
- `tools/check_kb.mjs`: lists what in the knowledge base is due for review and structure problems such as shield names over the 400-character limit of the map (writes `data/kb_review.md`)
- `data/kb_test_cases.json`: 360+ test worries, each with the category it should reach; `tools/run_kb_tests.mjs` runs them through the agent network on a real model (your OpenRouter key in the environment variable `OPENROUTER_API_KEY`) and writes `tools/out/kb_test_results.md`, with every tool call of a failed case in `kb_test_details.txt`
- `prescription_map.hocon`: source of the network. Build: `node <SKILL_DIR>/scripts/build_network.mjs prescription_map.hocon --manifest agent-manifest.json`
- Generated, do not edit: `prescription_map.network.json`, `agent-mcp.json`, `.well-known/` (copied to `well-known/`, which `_redirects` serves at `/.well-known/` because Netlify leaves dot folders out of a manual deploy; a test checks the copies match), `bridge/action-bridge.html`, `bridge/agent-manifest.json`
- `runtime/`: the agentify-website skill's browser runtime, with small changes for this site (for example `runtime/links.js`, which takes outside web links out of replies)
- `_headers`: headers for Netlify (CORS on the public files, CSP on the sandbox worker)

## Keeping the knowledge base current

Shields that name a law, programme, product or service are reviewed every 90 days, others
every 365 days. `node tools/check_kb.mjs` lists the categories that are due. From
February 2027, the plan is to check four categories a month, starting with those where lives
are at stake: Claude compares each prescription with its sources and, as a rule, a second AI
looks for what was missed. A month without the second check is recorded as such. The author
approves every change before it is published. Changes are logged in `data/KB_CHANGELOG.md`.
Shields are also checked one by one against official sources. The list is
`data/SOURCE_CHECKS.csv`, built from the knowledge base by `node tools/list_source_checks.mjs`:
every shield that names a law, programme, product, app or service, gives a number (a date,
an amount, a limit, a rating), names a standard or gives an example for one country, and
every category note. Of nearly 1,100 entries, about 115 name no
product, law or figure to compare with a source. Of the others, about 715 have no open point on
record, and more than 500 were corrected. For about 240, sources
confirm the main point, but some details, such as a country, a product or one of several facts
in a note, are not checked yet ("main point checked"). The note of each says what is left. Most of the reading was done in
December 2026 with an AI assistant (Claude). Official pages are used where they could be
read, and news or trade sites otherwise. Some shields appear in more than one category, so
about 70 entries repeat the text of another. When a checked shield's text
changes, the tool sets it back to "needs recheck", and a test fails if the list falls behind
the knowledge base.

## Coverage

The coverage records (risk map, well-known incidents, random samples from seven public
incident databases) are in `data/coverage/`. The numbers are worked out from them by
`node tools/coverage_summary.mjs` into `data/coverage/SUMMARY.md`. Where each record is kept,
and which copy is the master, is listed in `docs/WHERE_THINGS_ARE.md`.

## Tests

    node <SKILL_DIR>/scripts/build_network.mjs prescription_map.hocon --manifest agent-manifest.json --check
    node --test "tests/*.test.mjs"

End-to-end, on a real model (a run of 362 cases cost about 2 US dollars on Gemma 4 31B, on 2026-12-25):

    node tools/run_kb_tests.mjs                  # all cases
    node tools/run_kb_tests.mjs --only 9-2,ai-1  # chosen cases
    node tools/run_kb_tests.mjs --replay         # judge the saved drafts again, no model and no cost

A case passes only when it reaches the expected category for the right audience and the
prescription itself is sound: it starts where the worry starts (`entries` in the test cases), runs to its final gates, keeps the knowledge base's shields and
repeats nothing (`tools/map_quality.mjs`). Whether the gates and shields make sense to a reader
is not judged; read `tools/out/kb_test_prescriptions.txt` for that.

## Licence

Code: MIT. Knowledge base and axioms: CC BY 4.0, Norihiko Omiya and Yoshihiro Mizota. See LICENSE.
