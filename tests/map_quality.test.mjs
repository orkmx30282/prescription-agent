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
  assert.match(MapQuality.problems(drawn("ransomware", "organization", "F", false)).join(), /stops at Gate F1; Gate G1 and Gate G2 missing/);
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

test("the faults of the first ten judged cases are found", () => {
  const ship = drawn("public_transport_accident", "individual", "D", true);
  ship.threats.find((gate) => gate.id === "Gate C1").next_threats = ["Gate D2"];
  assert.match(MapQuality.problems(ship).join(), /Gate C1 is a final threat in the knowledge base, but the map goes on to Gate D2/);
  const water = drawn("environmental_pollution", "individual", "C", true);
  const filter = water.threats.flatMap((gate) => gate.shields).find((shield) => shield.name.startsWith("Mechanical ventilation"));
  water.threats.find((gate) => gate.id === "Gate B").shields.push(filter);
  assert.match(MapQuality.problems(water).join(), /at Gate B says it stops Gate B/);
  water.threats.forEach((gate) => { gate.shields = []; });
  assert.match(MapQuality.problems(water).join(), /no gate has any shield/);
});

test("a gate ID the knowledge base does not have is matched by its words", () => {
  const draft = { category: "environmental_pollution", audience: "individual", threats: [
    { id: "Gate A", description: "a site near your home leaks chemicals, oil or waste", next_threats: ["Gate B"], shields: [] },
    { id: "Gate B", description: "You are exposed to the pollutant", next_threats: [], shields: [] }], worst_cases: [] };
  assert.deepEqual(R.knownGateIds(draft).threats.map((gate) => gate.id), ["Gate A3", "Gate B"]);
  draft.threats[0].description = "something else entirely";
  assert.equal(R.knownGateIds(draft).threats[0].id, "Gate A");
});

test("a final gate leads nowhere, and a gate drawn without the one before it gets it", () => {
  const links = R.chainLinks("outbreak_business");
  assert.deepEqual([links.get("Gate C1"), links.get("Gate C2")], [[], ["Gate D"]]);
  const draft = { category: "outbreak_business", audience: "organization", threats: ["Gate A1", "Gate B", "Gate C1", "Gate D"].map((id) => ({ id, description: id, next_threats: [], shields: [] })), worst_cases: [] };
  assert.ok(R.completeChain(draft).threats.some((gate) => gate.id === "Gate C2"));
});

test("gates speak to the right audience", () => {
  const home = drawn("ransomware", "individual", "G", true);
  assert.ok(home.threats.every((gate) => !/employee|internal systems/.test(R.gateWords("ransomware", gate.id, "individual"))));
  const draft = { category: "ransomware", audience: "individual", threats: [{ id: "Gate B1", description: "an employee's credentials are stolen on a phishing site", next_threats: [], shields: [] }], worst_cases: [] };
  assert.equal(R.dropOrgOnlyGates(draft).threats[0].description, "a password is stolen on a phishing site");
  const recall = { category: "product_recall", audience: "individual", threats: [{ id: "Gate C2", description: "recall costs", next_threats: [], shields: [] }], worst_cases: [{ description: "recall costs (via Gate C2)", shields: [] }] };
  assert.deepEqual([R.dropOrgOnlyGates(recall).threats, R.dropOrgOnlyGates(recall).worst_cases], [[], []]);
  assert.equal(R.gateWords("impersonation_combined", "Gate E", "organization"), "the organization loses the money");
});

test("a disaster map keeps losing the home beside loss of life", () => {
  const draft = { category: "storm_flood", audience: "individual", threats: ["A", "B", "C1", "D1", "E"].map((level) => ({ id: `Gate ${level}`, description: level, next_threats: [], shields: [] })), worst_cases: [{ description: "people drown or are injured (via Gate E)", shields: [] }] };
  const map = R.fillMissingShields(R.linkFromKb(R.completeChain(draft)));
  const home = map.worst_cases.find((worst) => worst.description.includes("(via Gate C2)"));
  assert.ok(home.shields.some((shield) => /insurance/i.test(shield.name)));
  assert.ok(!map.worst_cases.find((worst) => worst.description.includes("(via Gate E)")).shields.some((shield) => /insurance/i.test(shield.name)));
});

test("a category without shields for the audience is refused", () => {
  const draft = drawn("car_theft", "individual", "C", true);
  draft.audience = "organization";
  assert.match(R.check(draft).reason, /car_theft has no shields for an organization/);
});

test("an AI draft without types, without the STOP Rule wording or with recovery at the final gate is found", () => {
  // The lost-dog draft from the live site on 2026-12-18.
  const map = { category: "unregistered", audience: "individual", subject: "You", protect: "your dog", start_threat: "fireworks go off",
    stop_rule: "The discharge of loud fireworks by people",
    threats: [
      { id: "Gate A", description: "your dog is frightened", is_final: false, next_threats: ["Gate B"], shields: [] },
      { id: "Gate B", description: "your dog escapes", is_final: false, next_threats: ["Gate C"], shields: [{ name: "Indoor confinement", summary: "The dog cannot leave, which breaks the chain to Gate C.", new: true }] },
      { id: "Gate C", description: "your dog is lost", is_final: true, next_threats: [], shields: [{ type: "detection", name: "GPS collar", summary: "Found at once, which breaks the chain to the worst case.", new: true }] },
    ],
    worst_cases: [{ description: "your dog is lost (via Gate C)", shields: [{ type: "detection", name: "Lost-pet alerts", summary: "More people look.", new: true }] }] };
  const found = MapQuality.problems(map).join("\n");
  assert.match(found, /cannot be controlled/);
  assert.match(found, /"Indoor confinement" at Gate B has no type/);
  assert.match(found, /"GPS collar" at Gate C cuts off the worst case/);
  assert.match(found, /"Lost-pet alerts" in a worst case is not a recovery shield/);
});

test("an AI draft with a shield twice, insurance left at the final gate or a lettered situation is found", () => {
  // From the live run of 2026-12-18 (fruit trees and houseplants).
  const insurance = { type: "recovery", name: "Crop insurance", summary: "The lost harvest is paid for.", new: true };
  const map = { category: "unregistered", audience: "individual", subject: "You", protect: "your fruit harvest", start_threat: "A: birds visit the garden",
    stop_rule: "The activity of birds (cannot be controlled)",
    threats: [
      { id: "Gate A", description: "birds visit the garden", is_final: false, next_threats: ["Gate B"], shields: [] },
      { id: "Gate B", description: "birds reach the fruit", is_final: false, next_threats: ["Gate C"], shields: [{ type: "defense", name: "Netting", summary: "Birds cannot reach the fruit, which breaks the chain to Gate C.", new: true }] },
      { id: "Gate C", description: "birds strip the fruit", is_final: true, next_threats: [], shields: [insurance] },
    ],
    worst_cases: [{ description: "birds strip the fruit (via Gate C)", shields: [insurance, { ...insurance }] }] };
  const found = MapQuality.problems(map).join("\n");
  assert.match(found, /"Crop insurance" at Gate C is a recovery shield/);
  assert.match(found, /"Crop insurance" appears twice in a worst case/);
  assert.match(found, /starting situation begins with a gate's letter/);
  // The page's own tidying mends all three.
  const tidy = R.tidyDraft(R.fixSubject(map));
  assert.deepEqual(MapQuality.problems(tidy), []);
});

test("an AI draft whose worst case adds harm or repeats a gate's shield is found", () => {
  const netting = { type: "defense", name: "Bird netting", summary: "Birds cannot reach the fruit, which breaks the chain to Gate B.", new: true };
  const map = { category: "unregistered", audience: "individual", subject: "You", protect: "your fruit", start_threat: "birds visit",
    stop_rule: "The activity of birds (cannot be controlled)",
    threats: [
      { id: "Gate A", description: "birds visit", is_final: false, next_threats: ["Gate B"], shields: [netting] },
      { id: "Gate B", description: "birds eat the fruit", is_final: true, next_threats: [], shields: [] },
    ],
    worst_cases: [{ description: "birds eat the fruit, resulting in financial ruin", shields: [{ ...netting, type: "recovery" }] }] };
  const found = MapQuality.problems(map).join("\n");
  assert.match(found, /adds harm its final gate does not name/);
  assert.match(found, /"Bird netting" is a gate's shield, also listed under a worst case/);
  assert.deepEqual(MapQuality.problems(R.tidyDraft(map)), []);
});
