// Checks data/SOURCE_CHECKS.csv, the list of shields to check one by one against sources,
// and the tool that builds it from the knowledge base.
// Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { RESULTS, buildChecks, kindsOf, readRows, writeCsv } from "../tools/list_source_checks.mjs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const kb = JSON.parse(read("../data/knowledge_base_en.json"));
const csvText = read("../data/SOURCE_CHECKS.csv");

test("the list of source checks is up to date with the knowledge base", () => {
  // Fails when the knowledge base changed and node tools/list_source_checks.mjs was not run.
  assert.equal(writeCsv(buildChecks(kb.categories, readRows(csvText))), csvText);
});

test("every source check names a known category and result", () => {
  const rows = readRows(csvText);
  assert.ok(rows.length > 0);
  for (const r of rows) {
    assert.ok(kb.categories[r.category], `unknown category ${r.category} (No. ${r.no})`);
    assert.ok(RESULTS.includes(r.result), `unknown result ${r.result} (No. ${r.no})`);
  }
});

test("every checked shield has a source URL, a check date and a grade of evidence", () => {
  for (const r of readRows(csvText).filter((x) => !["not checked", "no product, law or figure"].includes(x.result))) {
    assert.match(r.source_url, /^https:\/\//, `No. ${r.no} has no source`);
    assert.match(r.checked_on, /^\d{4}-\d{2}-\d{2}$/, `No. ${r.no} has no date`);
    assert.ok(r.evidence, `No. ${r.no} has no grade of evidence`);
  }
});

test("every entry with something still open says what it is", () => {
  const open = ["main point checked", "partly checked", "source not found"];
  for (const r of readRows(csvText).filter((x) => open.includes(x.result))) {
    assert.match(r.note, /Not yet checked: \S/, `No. ${r.no} does not say what is still open`);
  }
});

test("shields with facts are listed, plain ones are not", () => {
  assert.equal(kindsOf("[Defense][Individual] A deadbolt on the door: it holds, which breaks the chain to Gate B1."), "");
  assert.equal(kindsOf("[Recovery][Individual] Refund (UK: Section 75 for purchases over £100): money back."), "name+number+country");
});

test("a checked shield whose text changes goes back to needs recheck, with its source kept", () => {
  const line = "[Recovery][Individual] Refund under the Consumer Credit Act for card purchases over £100 and up to £30,000: money comes back, which breaks the chain to Gate D.";
  const cats = { demo: { key_shields: { "Gate A: x": [line] } } };
  const first = buildChecks(cats, []);
  assert.equal(first.length, 1);
  assert.equal(first[0].result, "not checked");
  const checked = [{ ...first[0], result: "correct", evidence: "A law, programme or standard", source_url: "https://example.org", checked_on: "2026-12-06", note: "ok" }];
  assert.equal(buildChecks(cats, checked)[0].result, "correct");
  cats.demo.key_shields["Gate A: x"] = [line.replace("£30,000", "£30,000 (UK only)")];
  const again = buildChecks(cats, checked)[0];
  assert.equal(again.result, "needs recheck");
  assert.equal(again.source_url, "https://example.org");
});
