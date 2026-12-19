// Checks data/SHIELD_PLACEMENT.csv, the public list of where each shield is shown.
// Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { buildPlacement, loadPage, writeCsv } from "../tools/list_shield_placement.mjs";

const csvText = readFileSync(new URL("../data/SHIELD_PLACEMENT.csv", import.meta.url), "utf8");

test("the list of shield places is up to date with the knowledge base", async () => {
  // Fails when the knowledge base or the page changed and node tools/list_shield_placement.mjs was not run.
  const { App, R } = await loadPage();
  assert.equal(writeCsv(buildPlacement(App, R)), csvText);
});
