# Keeping the site going

This page is the plan for keeping Prescriptions for Peace of Mind working after the Open Agentic
Web Challenge. It is a plan, not a record of what is in place: each step says whether it is done.

## The goal

The author may step away for months. In that time the site must not break, must not mislead a
visitor, and must be easy to pick up again, by the author or by someone else.

The plan applies the site's own method to its upkeep. The threat is that **the author's hands
stop**: every test, deploy, decision and handover now passes through one person, so tiredness or
absence stops everything. A shield is something that, once set up, keeps working without anyone
watching. Asking the author to be more careful is not a shield.

## Who does what

| Who | Role |
|---|---|
| The author | **Field tests**: tries real worries on the live site and runs the real-model tests on his computer (`tools/run_kb_tests.mjs`, results in `C:\work\pa\tools\out`). **Outside reviews**: from time to time asks other AI systems to check the quality of the site and the knowledge base, and passes their findings to Claude. **Decisions**: what the rules do not settle (the shape of a chain or its worst case, new rules and definitions) and publishing; changes within the rules are reported to him after they are merged. |
| Claude (in a working session) | Makes the changes, runs the tools, sorts outside reviews and field-test results, makes the changes the rules settle and reports them afterwards, asks the author once per batch about the rest, and keeps `docs/HANDOVER.md` current. |
| Machines | Checks on every pull request, the note on old knowledge, and (after the deadline) deploys and monthly real-model tests. |

### Outside reviews

A finding from another AI is a suggestion, not a fact. Claude sorts each one into:

1. **Already covered**: the knowledge base already has it; say where.
2. **Not taken**: it breaks the method's rules (for example, a measure that depends on people being
   careful, or one that leaves the gate's threat possible even when it works), or it cannot be
   confirmed with an official source; say why.
3. **Proposed**: worth changing; Claude checks it against official sources and the knowledge base.
   If the rules settle it, Claude makes the change and reports it afterwards; if not, Claude puts it
   to the author with the others in one batch.

Each review is logged in `docs/EXTERNAL_REVIEWS.md` (date, which AI, what was asked, how many
findings fell into each group, and what changed), so the same suggestion is not judged twice.

## How upkeep breaks today

| Step | Today | What goes wrong when the author stops |
|---|---|---|
| Checks on a change | The author runs the scripted tests and the knowledge-base tools by hand, or Claude does in a session | A change can be merged without them |
| Deploy | A zip is built from `main` and dropped on Netlify by hand | The site falls behind `main`, or an old zip is uploaded (it happened on 2026-12-20) |
| Real-model tests | The author runs `tools/run_kb_tests.mjs` on his computer and attaches the results | No one notices when a model or a change makes the agents choose worse |
| Sources | A monthly scheduled agent checks shields that name laws, programmes and products | Shields go out of date, and the page still shows them as current |
| Meaning | The author judges whether each shield keeps its gate's threat from happening | Nothing else can judge this |
| Handover | A note is uploaded at the start of each session | Knowledge of the work lives outside the repository |

## The plan

### 1. Checks that run without the author

- **Checks on every pull request** (GitHub Actions, free): `node --test tests/*.test.mjs`,
  `node tools/build_kb.mjs`, `node tools/check_kb.mjs`, and a check that the generated files
  (`js/kb-data.js`, `data/SOURCE_CHECKS.csv`, `data/SHIELD_PLACEMENT.csv`,
  `data/coverage/SUMMARY.md`) match what the tools build. A pull request that fails is not
  merged. *Before the deadline.* Done: `.github/workflows/checks.yml`.
- **Deploy from `main`**: Netlify builds the site from the repository whenever `main` changes.
  No zip, no upload by hand, no old zip by mistake. This changes the deploy procedure, so it is
  the author's decision. *After the deadline.* Not done.
- **Real-model tests once a month** (GitHub Actions): all test cases through
  `tools/run_kb_tests.mjs`, with the OpenRouter key kept as a repository secret and a spending
  limit set on the key at OpenRouter. An issue is opened only when a case fails, with the failing
  rows of the results. Estimated cost: about US$5 a run, from the earlier design's 1.5 US cents
  per prescription; the new design's cost over a full run has not been measured. The way the
  author runs the tests on his own computer does not change. *After the deadline.* Not done.

### 2. Keep the author's share small

- **A size limit**: after the deadline, no new categories are added unless one replaces another
  or covers a gap found in real cases. Every new category and shield adds to what must be checked,
  so growth without a limit cannot be kept up. *After the deadline.*
- **Only meaning comes to the author**: the machine checks structure and source dates; the author
  sees only changes to a shield's words, a gate's words or a definition, because only a person can
  judge whether a shield keeps its gate's threat from happening. Pull requests say in their first
  line whether they change meaning. *Before the deadline.*
- **Reports after the fact, not questions before**: a change whose answer follows from the
  existing rules (the shield rules, the definitions, mechanisms not vigilance) is made by Claude,
  merged once the checks pass, and reported to the author in one summary with the new zip. Claude
  asks first only about what the rules do not settle: the shape of a chain or its worst case, a new
  rule or definition, and publishing. The author's own deploy to Netlify is where he sees each
  change, and a field test that finds a problem gets the change undone. *In place since 2026-12-20.*

### 3. No harm when upkeep stops

- **A warning when the knowledge is old**: each prescription already shows "Knowledge base
  checked" with the category's date. When that date is older than its review period (90 days for
  shields that name a law, a programme or a product; 365 days for others), the page says so
  beside that date: the laws, programmes and products it names may have changed, and should
  be confirmed with official sources. If upkeep stops, visitors are told, without anyone having to
  remember. *Before the deadline.* Done: the note stands beside the date
  (`PrescriptionRules.reviewState` in `js/rules.js`, which `tools/check_kb.mjs` also uses).

### 4. Easy to pick up again

- **Handover in the repository**: the working rules, the definitions (already in
  `docs/WHERE_THINGS_ARE.md`), the open issues and the next steps are kept in `docs/`, so a new
  session or another person starts from the repository rather than from a note passed by hand.
  *Before the deadline.* Done: `docs/HANDOVER.md`.
- **Not one person**: the co-author of the method, or other people, can take part in judging
  meaning, with this page and `docs/WHERE_THINGS_ARE.md` as the rules and pull-request review as
  the way in. The knowledge base is CC BY 4.0, so anyone may build on it. *After the deadline.*

## What cannot be automated

Whether a shield keeps its gate's threat from happening is a judgment about meaning. Tests check
structure, and a passing test, scripted or with a real model, is not evidence that a shield is in
the right place or says the right thing. This plan does not remove that judgment. It keeps the
amount that needs it small, and it tells visitors when it has not been done for too long.
