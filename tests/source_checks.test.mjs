// Checks data/SOURCE_CHECKS.csv: the record of shields checked one by one against sources.
// Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const RESULTS = ["correct", "corrected", "removed", "not checked"];
const NOW = ["still in KB", "reworded since", "not found"];

/**
 * Parse a CSV text with quoted fields.
 *
 * :param text: The CSV text.
 * :return: The rows, each a list of fields.
 */
function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += ch;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

/**
 * Read the source checks as objects keyed by the header.
 *
 * :return: The rows as objects.
 */
function readChecks() {
  const [header, ...rows] = parseCsv(readFileSync(new URL("../data/SOURCE_CHECKS.csv", import.meta.url), "utf8"));
  return rows.map((r) => Object.fromEntries(header.map((h, i) => [h, r[i]])));
}

test("every source check names a known category, result and state", () => {
  const kb = JSON.parse(readFileSync(new URL("../data/knowledge_base_en.json", import.meta.url), "utf8"));
  const checks = readChecks();
  assert.ok(checks.length > 0);
  for (const c of checks) {
    assert.ok(kb.categories[c.category], `unknown category ${c.category} (No. ${c.no})`);
    assert.ok(RESULTS.includes(c.result), `unknown result ${c.result} (No. ${c.no})`);
    assert.ok(NOW.includes(c.kb_text_now), `unknown state ${c.kb_text_now} (No. ${c.no})`);
  }
});

test("every checked shield has a source URL and a check date", () => {
  for (const c of readChecks().filter((x) => x.result !== "not checked")) {
    assert.match(c.source_url, /^https:\/\//, `No. ${c.no} has no source`);
    assert.match(c.checked_on, /^\d{4}-\d{2}-\d{2}$/, `No. ${c.no} has no date`);
    assert.ok(c.evidence, `No. ${c.no} has no grade of evidence`);
  }
});
