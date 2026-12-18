// Checks that data/coverage/SUMMARY.md matches the coverage records it is worked out from.
// Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildSummary, countSample, wilson } from "../tools/coverage_summary.mjs";

test("the coverage summary is up to date with the records", () => {
  // Fails when a record changed and node tools/coverage_summary.mjs was not run.
  assert.equal(readFileSync(new URL("../data/coverage/SUMMARY.md", import.meta.url), "utf8"), buildSummary());
});

test("a sample's judgments are counted by scope", () => {
  const rows = ["カバー", "カバー(PR#105で追加)", "未対応", "対象外"].map((j) => ({ "判定": j }));
  assert.deepEqual(countSample(rows), { all: 4, out: 1, inScope: 3, covered: 2, notCovered: 1 });
});

test("the Wilson interval matches a known value", () => {
  assert.equal(wilson(100, 109), "85-96%");
});
