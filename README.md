# Prescriptions for Peace of Mind — agent edition

An open agentic website (Worldwide Agentic Web MVP spec) for the "Prescription Map for
Peace of Mind" method of Omiya and Mizota (Risk Management Today, 2026). A visitor
describes an everyday worry; the assistant traces the chain from the root cause (STOP
Rule) to the worst case and draws a map with shields at each gate. It runs in the
visitor's browser on the visitor's own LLM key. Medical and health worries are not covered.

## Run locally

    node <SKILL_DIR>/scripts/serve_site.mjs . --port 8080

Open http://127.0.0.1:8080/ and add your key in **⚙ AI model settings**. On localhost the
runtime also keeps the key in a cookie that any local site can read, so use a key with a
low spending limit, then delete the saved setup and close the tab afterwards.

## Network

| Agent | Job |
| --- | --- |
| `prescription_coordinator` (front) | Picks the category, reads it and the axioms, builds the map, asks the reviewer, draws the map |
| `axiom_reviewer` | Checks the draft against the axioms and the knowledge base, lists problems with fixes |

Worries in the knowledge base use only its gates and shields. For other worries the map
follows the axioms and the closest categories, and takes its shields from the shield
catalogue (72 general measures drawn from the knowledge base, `data/shield_catalogue.json`).
A shield the AI writes itself, when no catalogue shield fits, is written as a general kind
of measure (no product, programme, law or phone number) and labelled as not in the
catalogue. The page shows that such a map is not checked against the knowledge base.

## Actions

| Action | Effect | Wraps |
| --- | --- | --- |
| `list_categories` | read | `PrescriptionRules.listCategories` (js/rules.js) |
| `get_category` | read | `PrescriptionRules.getCategory` |
| `get_axioms` | read | `PrescriptionRules.getAxioms` |
| `get_shield_catalogue` | read | `PrescriptionRules.getCatalogue`: the general shields for a worry outside the knowledge base |
| `get_map` | read | `App.page.getState` (js/app.js) |
| `show_prescription` | write | `App.page.showPrescription`: checks the structure and the checkable axioms (`PrescriptionRules.check`), refuses with `ok: false`, else draws the map |

The bridge (`bridge/bridge-actions.js`) shares the three knowledge-base reads with every
agent site (`callerOrigins: ["*"]`). Drawing the map stays on this page.

## Files

- `index.html`, `styles.css`, `js/app.js` (page), `js/rules.js` (rules), `js/kb-data.js` (generated)
- `data/knowledge_base_en.json`: the knowledge base. After changing it, run `node tools/build_kb.mjs`
- `data/shield_catalogue.json`: the shield catalogue (72 general shields)
- `tools/check_kb.mjs`: lists what in the knowledge base is due for review (writes `data/kb_review.md`)
- `prescription_map.hocon`: source of the network. Build: `node <SKILL_DIR>/scripts/build_network.mjs prescription_map.hocon --manifest agent-manifest.json`
- Generated, do not edit: `prescription_map.network.json`, `agent-mcp.json`, `.well-known/`, `bridge/action-bridge.html`, `bridge/agent-manifest.json`
- `runtime/`: the agentify-website skill's browser runtime, unchanged
- `_headers`: headers for Netlify (CORS on the public files, CSP on the sandbox worker)

## Keeping the knowledge base current

Shields that name a law, programme, product or service are reviewed every 90 days, others
every 365 days. Each month a scheduled agent runs `node tools/check_kb.mjs`, checks the
due categories against official sources and opens a pull request with a table of changes
and sources. A person reviews and merges it. Changes are logged in `data/KB_CHANGELOG.md`.

## Tests

    node <SKILL_DIR>/scripts/build_network.mjs prescription_map.hocon --manifest agent-manifest.json --check
    node --test "tests/*.test.mjs"

## Licence

Code: MIT. Knowledge base and axioms: CC BY 4.0, Norihiko Omiya and Yoshihiro Mizota. See LICENSE.
