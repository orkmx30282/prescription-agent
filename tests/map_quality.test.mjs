// Checks that the judge in tools/map_quality.mjs finds the faults seen on the live site on 2026-12-16.
// Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import test from "node:test";
import { PrescriptionRules as R } from "../js/rules.js";
import { MapQuality } from "../tools/map_quality.mjs";

/**
 * Draw a registered worry the way the page did, with or without carrying it on to the end.
 *
 * :param id: The category ID.
 * :param audience: "individual" or "organization".
 * :param last: The last level the model drew, such as "F".
 * :param complete: Whether the page carries the chain on.
 * :return: The map the page would show.
 */
function drawn(id, audience, last, complete) {
  const gates = [...R.chainLinks(id).keys()].filter((gate) => gate[5] <= last && (gate[5] === "A" || R.gateWords(id, gate, audience))).sort();
  const draft = { category: id, audience, subject: "You", stop_rule: "x", start_threat: "y",
    threats: gates.map((gate) => ({ id: gate, description: R.gateWords(id, gate, audience) || gate, next_threats: [], shields: [] })),
    worst_cases: [{ description: "the worst outcome", shields: [] }] };
  let map = R.dropUnknownShields(R.restoreKbNames(R.fixGateIds(R.fixSubject(draft))));
  map = complete ? R.completeChain(R.addEntryGates(map)) : R.addEntryGates(map);
  map = R.dropOffRoute(R.placeShieldsFromKb(R.linkFromKb(map)));
  return R.fillFromKb(R.mergeWorstCases(R.fillMissingShields(R.dedupeShields(map))));
}

test("a prescription that stops early is found", () => {
  assert.match(MapQuality.problems(drawn("ransomware", "organization", "F", false)).join(), /stops at Gate F; Gate G1 and Gate G2 missing/);
  assert.match(MapQuality.problems(drawn("car_theft", "individual", "A", false)).join(), /stops at Gate A1/);
});

test("a worst case shown twice, a lost shield and an empty line are found", () => {
  const twice = drawn("ransomware", "organization", "G", true);
  twice.worst_cases.push(structuredClone(twice.worst_cases[0]));
  assert.match(MapQuality.problems(twice).join(), /a worst case appears twice/);
  const lost = drawn("car_theft", "individual", "C", true);
  lost.threats[0].shields = lost.threats[0].shields.slice(1);
  assert.match(MapQuality.problems(lost).join(), /1 knowledge-base shields missing/);
  const empty = drawn("car_theft", "individual", "C", true);
  empty.start_threat = "";
  assert.match(MapQuality.problems(empty).join(), /start_threat is empty/);
});

test("a sound prescription has no faults, wherever the model stopped", () => {
  for (const last of ["A", "D", "G"]) {
    assert.deepEqual(MapQuality.problems(drawn("ransomware", "organization", last, true)), []);
  }
  assert.deepEqual(MapQuality.problems(drawn("car_theft", "individual", "A", true)), []);
});
