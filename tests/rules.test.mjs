// Checks the site's own rules (js/rules.js) and the reads the bridge shares.
// Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import test from "node:test";
import { KB } from "../js/kb-data.js";
import { PrescriptionRules } from "../js/rules.js";
import { PrescriptionText } from "../js/prescription-text.js";
import { registerActions as registerBridge } from "../bridge/bridge-actions.js";
import { MapFixtures } from "./map_fixtures.mjs";

const MEDICAL = ["prostate_cancer", "cancer_general", "knee_osteoarthritis", "overseas_health"];

/**
 * Change a copy of the valid map and return the check's answer.
 *
 * :param change: A function that changes the map.
 * :return: The check's result.
 */
function checkChanged(change) {
  const map = MapFixtures.phoneScam();
  change(map);
  return PrescriptionRules.check(map);
}

/**
 * Find a gate in a map.
 *
 * :param map: The map.
 * :param id: The gate ID.
 * :return: The gate.
 */
function gate(map, id) {
  return map.threats.find((item) => item.id === id);
}

test("a worst case's shield in a draft does not say that it breaks the chain", () => {
  const map = {
    audience: "organization", who: "Us", protect: "Our farm", stop_rule: "Red tides (cannot be controlled)", category: "unregistered",
    threats: [
      { id: "Gate A", description: "A red tide comes", shields: [], next_threats: ["Gate B"], is_final: false },
      { id: "Gate B", description: "The farm closes", shields: [], next_threats: [], is_final: true },
    ],
    worst_cases: [{ description: "The farm closes", shields: [{ name: "Insurance", type: "recovery", summary: "Pays for lost stock, which breaks the chain to Gate B.", new: true }] }],
  };
  const text = JSON.stringify(PrescriptionRules.tidyDraft(map).worst_cases);
  assert.match(text, /Pays for lost stock\./);
  assert.doesNotMatch(text, /breaks the chain/);
});

test("the list has the 134 non-medical worries and no medical ones", () => {
  const list = PrescriptionRules.listCategories();
  assert.equal(list.count, 134);
  const ids = list.categories.map((entry) => entry.id);
  for (const id of MEDICAL) {
    assert.ok(!ids.includes(id), `${id} should not be listed.`);
    assert.equal(PrescriptionRules.getCategory(id).ok, false);
  }
  assert.ok(ids.includes("phone_scam") && ids.includes("service_breach"));
});

test("every knowledge-base read stays within the runtime's 65,536-character limit for an action result", () => {
  // The runtime (runtime/actions.js) refuses larger results, and a refused list_categories leaves
  // the model unable to see any category, so every worry is drawn as unregistered. The size
  // is counted here exactly as the runtime counts it, so the real limit is enough.
  const limit = 65536;
  const size = (value) => JSON.stringify(value).length;
  const read = PrescriptionRules.listForAgents();
  assert.ok(size(read) <= limit, `list_categories has ${size(read)} characters.`);
  // One line per worry holds the same id, keywords and definition, in that order.
  assert.deepEqual(read.categories.map((line) => line.split(" | ")), PrescriptionRules.listCategories().categories.map((entry) => [entry.id, entry.keywords, entry.definition]));
  // No column is empty, so a line never reads "id |  | definition".
  assert.ok(read.categories.every((line) => line.split("|").length === 3 && line.split("|").every((part) => part.trim())), "every worry has an id, keywords and a definition, and none of them holds the separator |.");
  // Keywords are joined with ";", so a keyword must not hold one.
  assert.ok(PrescriptionRules.categoryIds().every((id) => PrescriptionRules.getCategory(id).keywords.every((word) => !word.includes(";"))), "no keyword holds the separator ;.");
  assert.ok(size(PrescriptionRules.getAxioms()) <= limit);
  assert.ok(size(PrescriptionRules.getCatalogue()) <= limit);
  for (const entry of PrescriptionRules.listCategories().categories) {
    assert.ok(size(PrescriptionRules.getCategory(entry.id)) <= limit, `${entry.id} is too large.`);
  }
  // Each worry in the list gives its definition (who, what happens, what is lost), so a worry is told
  // apart by that, not by a word it shares with the cause; starting points and threats are in
  // compare_worries.
  const entry = PrescriptionRules.listCategories().categories.find((item) => item.id === "job_loss");
  assert.match(entry.definition, /income stops or falls sharply/);
  assert.equal(entry.startingPoints, undefined);
  for (const item of PrescriptionRules.listCategories().categories) {
    assert.ok(item.definition.length > 40 && item.definition.length <= 220, `${item.id} has a one-sentence definition.`);
  }
  assert.deepEqual(PrescriptionRules.shortKeywords(["car crash", "Account hacked", "my account hacked again"]), ["car crash", "my account hacked again"], "the list leaves out keywords repeated inside longer ones.");
  assert.ok(PrescriptionRules.getCategory("belongings_theft").entry_routes.some((route) => route.includes("→")), "get_category keeps the full routes.");
});

test("get_category returns the knowledge base entry and refuses an unknown id", () => {
  const entry = PrescriptionRules.getCategory("phone_scam");
  assert.equal(entry.ok, true);
  assert.ok(entry.gates.some((item) => item.gate.startsWith("Gate A1")));
  assert.equal(entry.key_shields, undefined, "Only the parsed shields are returned.");
  // A copy: changing it does not change the knowledge base.
  entry.gates = [];
  assert.notDeepEqual(PrescriptionRules.getCategory("phone_scam").gates, []);
  assert.deepEqual(PrescriptionRules.getCategory("no_such"), { ok: false, reason: '"no_such" is not a registered worry.' });
});

test("the axioms leave out the medical-only parts", () => {
  const axioms = PrescriptionRules.getAxioms();
  assert.ok(axioms.shield_rules.length > 5);
  assert.equal(axioms.self_obligation_concept, undefined);
  assert.equal(axioms.stop_rule_taxonomy.medical_infectious_disease.design_principle, undefined);
});

test("a valid map passes, registered or unregistered", () => {
  assert.deepEqual(PrescriptionRules.check(MapFixtures.phoneScam()), { ok: true });
  assert.equal(checkChanged((map) => { MapFixtures.asUnregistered(map); }).ok, true);
});

const REFUSALS = [
  ["an unknown category", (map) => { map.category = "flu"; }, /neither a registered worry/],
  ["an empty STOP Rule", (map) => { map.stop_rule = " "; }, /stop_rule is empty/],
  ["a bad gate ID", (map) => { gate(map, "Gate A2").id = "Threat A2"; }, /not a gate ID/],
  ["a repeated gate ID", (map) => { gate(map, "Gate A2").id = "Gate A1"; }, /appears twice/],
  ["a link to a missing gate", (map) => { gate(map, "Gate B").next_threats = ["Gate C9"]; }, /not in the map/],
  ["a link within one level", (map) => { gate(map, "Gate D1").next_threats = ["Gate D2"]; }, /only to a later level/],
  ["a link back up", (map) => { gate(map, "Gate C").next_threats = ["Gate B"]; }, /only to a later level/],
  ["a final gate with next gates", (map) => { gate(map, "Gate D1").is_final = true; }, /is final, so its next_threats must be empty/],
  ["a gate with no next gate that is not final", (map) => { gate(map, "Gate E").is_final = false; }, /must be final/],
  ["a gate nothing leads to", (map) => { gate(map, "Gate B").next_threats = ["Gate D1"]; }, /No gate leads to Gate C/],
  ["no A gate", (map) => { map.threats = map.threats.filter((item) => !item.id.startsWith("Gate A")); }, /no A gate/],
  ["no worst case", (map) => { map.worst_cases = []; }, /no worst case/],
  ["a shield with no summary", (map) => { gate(map, "Gate B").shields[0].summary = ""; }, /no name or summary/],
  ["the same shield name at two gates", (map) => { gate(map, "Gate A2").shields[0] = structuredClone(gate(map, "Gate A1").shields[0]); }, /Name it "Product \(its function at that gate\)"/],
  ["a shield that depends on the person", (map) => { gate(map, "Gate B").shields.push(MapFixtures.shield("deterrence", "Be careful with callers", "Gate C")); }, /depends on the person's attention/],
  ["a report used as a shield", (map) => { gate(map, "Gate D1").shields.push(MapFixtures.shield("detection", "Filing a report to the police", "Gate E")); }, /report or notification/],
];

for (const [label, change, message] of REFUSALS) {
  test(`the check refuses ${label}`, () => {
    const result = checkChanged(change);
    assert.equal(result.ok, false);
    assert.match(result.reason, message);
  });
}

test("a personal measure is refused, but a knowledge-base shield is not judged by its words", () => {
  const added = checkChanged((map) => {
    map.threats[0].shields.push({ type: "Deterrence", actor: "individual", name: "Staff education on scams", summary: "Staff learn the signs." });
  });
  assert.ok(added.problems.some((problem) => problem.includes("Staff education on scams") && problem.includes("not a shield")));
  const known = checkChanged((map) => {
    const shield = map.threats.flatMap((threat) => threat.shields)[0];
    shield.summary = `${shield.summary} Education departments recommend it.`;
  });
  assert.ok(!known.problems?.some((problem) => problem.includes("attention or behaviour")));
});

test("a court order stays a shield", () => {
  const result = checkChanged((map) => {
    MapFixtures.asUnregistered(map);
    gate(map, "Gate D2").shields.push({ ...MapFixtures.shield("deterrence", "Protection order (bars contact; filing a report to the police enforces it)", "Gate E"), new: true });
  });
  assert.equal(result.ok, true, result.reason);
});

test("the bridge shares the three knowledge-base reads and the finished prescription with every site, and nothing else", async () => {
  const shared = [];
  await registerBridge({ register: shared.push.bind(shared) });
  assert.deepEqual(shared.map((item) => item.name), ["list_categories", "get_category", "get_axioms", "get_prescription"]);
  for (const item of shared) {
    assert.equal(item.effect, "read");
    assert.equal(item.availability, "bridge");
    assert.deepEqual(item.callerOrigins, ["*"]);
  }
  assert.equal((await shared[0].execute({})).count, 134);
  assert.equal((await shared[1].execute({ id: "phone_scam" })).ok, true);
});

test("another site gets every registered worry's prescription as the text this page shows", async () => {
  const shared = {};
  await registerBridge({ register: (item) => { shared[item.name] = item; } });
  const get = shared.get_prescription.execute;
  for (const id of PrescriptionRules.categoryIds()) {
    let served = 0;
    for (const audience of ["individual", "organization"]) {
      const result = get({ category: id, audience, starting_points: [] });
      if (!result.ok) {
        assert.ok(result.reason, `${id} for an ${audience} gives no reason.`);
        continue;
      }
      served += 1;
      const map = PrescriptionRules.assemble({ category: id, audience }).map;
      assert.equal(result.reply, PrescriptionText.asText(map));
      for (const gate of map.threats) {
        assert.ok(result.reply.includes(`: ${gate.description}`), `${id}: ${gate.id} is missing.`);
      }
      for (const shield of [...map.threats, ...map.worst_cases].flatMap((item) => item.shields || [])) {
        assert.ok(result.reply.includes(shield.summary), `${id}: ${shield.name} is missing.`);
      }
    }
    assert.ok(served, `${id} has no prescription for anyone.`);
  }
  const one = get({ category: "phone_scam", audience: "individual", starting_points: ["A1"] });
  assert.deepEqual(one.starting_points, ["A1"]);
  // It never asks back: without a usable id, the worry's usual causes are drawn, as from the page's list.
  const usual = PrescriptionRules.usualStarts("malware_infection", "individual").map((point) => point.id);
  for (const starting_points of [undefined, [], ["all"], ["usual"], ["A99"], ["fake downloads on my PC"]]) {
    const result = get({ category: "malware_infection", audience: "individual", ...(starting_points ? { starting_points } : {}) });
    assert.equal(result.ok, true, String(starting_points));
    assert.deepEqual(result.starting_points, usual, String(starting_points));
  }
  assert.deepEqual(get({ category: "malware_infection", audience: "individual", starting_points: ["A1", "A99"] }).starting_points, ["A1"]);
});

test("knowledge-base shield lines split into via, type, actor, name and summary", () => {
  assert.deepEqual(
    PrescriptionRules.parseShield("(via Gate G1, B→C1) [Recovery][Individual] Debt relief (e.g. an IVA: UK): Formal procedures help."),
    { via: "via Gate G1, B→C1", type: "recovery", actor: "individual", name: "Debt relief (e.g. an IVA: UK)", summary: "Formal procedures help." },
  );
  // Every non-medical shield in the knowledge base has a name and a summary.
  for (const entry of PrescriptionRules.listCategories().categories) {
    const data = PrescriptionRules.getCategory(entry.id);
    for (const shield of data.gates.flatMap((item) => item.shields).concat(data.worst_case_shields)) {
      assert.ok(shield.name && shield.summary, `${entry.id}: ${shield.name}`);
    }
  }
});

test("a registered map must copy each shield word for word", () => {
  let result = checkChanged((map) => { gate(map, "Gate A1").shields[0].summary += " Extra words."; });
  assert.match(result.reason, /differs from the knowledge base/);
  result = checkChanged((map) => { gate(map, "Gate A1").shields[0].name = "Silence unknown callers"; });
  assert.match(result.reason, /is not a shield of phone_scam/);
  result = checkChanged((map) => { gate(map, "Gate A1").shields[0].type = "recovery"; });
  assert.match(result.reason, /has type recovery, but the knowledge base gives deterrence/);
  // A worst-case shield is checked too.
  result = checkChanged((map) => { map.worst_cases[0].shields[0].summary = "Banks refund victims."; });
  assert.match(result.reason, /at Worst case 1 differs from the knowledge base/);
});

test("a shield sent without its type gets the knowledge base's type", () => {
  const map = MapFixtures.phoneScam();
  const expected = map.threats[0].shields[0].type;
  delete map.threats[0].shields[0].type;
  delete map.threats[0].shields[0].actor;
  assert.deepEqual(PrescriptionRules.check(map), { ok: true });
  const filled = PrescriptionRules.fillFromKb(map);
  assert.equal(filled.threats[0].shields[0].type, expected);
  assert.ok(filled.threats[0].shields[0].actor);
  assert.equal(map.threats[0].shields[0].type, undefined);
});

test("a registered shield must sit at the gate the knowledge base gives", () => {
  const map = MapFixtures.phoneScam();
  const from = map.threats.find((gate) => (gate.shields || []).length && gate.id !== "Gate D2");
  const to = map.threats.find((gate) => gate.id === "Gate D2");
  assert.ok(from && to);
  to.shields.push(from.shields.pop());
  const result = PrescriptionRules.check(map);
  assert.equal(result.ok, false);
  assert.match(result.reason, /in the knowledge base, not at Gate D2\. Move it there\./);
});

test("a registered map must keep every knowledge-base shield of the gates it uses", () => {
  const map = MapFixtures.phoneScam();
  const gate = map.threats.find((item) => item.id === "Gate C");
  gate.shields = [];
  map.worst_cases[0].shields.pop();
  const result = PrescriptionRules.check(map);
  assert.equal(result.ok, false);
  assert.match(result.reason, /Gate C leaves out the knowledge base's shields/);
  assert.match(result.reason, /The worst cases leave out/);
});

test("the built network carries the latest instructions of the hocon", async () => {
  const { readFile } = await import("node:fs/promises");
  const network = await readFile(new URL("../prescription_map.network.json", import.meta.url), "utf8");
  for (const phrase of ["At most three reviews", "never refuse a non-medical worry", "also names a symptom is not medical", "can_change_on_the_page", "never for a small loss", "News about others"]) {
    assert.ok(network.includes(phrase), `rebuild the network: "${phrase}" is missing`);
  }
});

test("individual and organization maps keep only their own shields", () => {
  const kb = PrescriptionRules.getCategory("phishing");
  const gateB = kb.gates.find((gate) => gate.gate.startsWith("Gate B"));
  const org = kb.gates.flatMap((gate) => gate.shields).find((shield) => shield.actor === "organization");
  assert.ok(org, "phishing has an organization shield");
  const map = MapFixtures.phoneScam();
  map.audience = "individual";
  map.threats[0].shields.push({ type: org.type, actor: org.actor, name: org.name, summary: org.summary });
  map.category = "unregistered";
  const result = PrescriptionRules.check(map);
  assert.equal(result.ok, false);
  assert.match(result.reason, /is for organizations, but this map is for an individual/);
  const noAudience = MapFixtures.phoneScam();
  delete noAudience.audience;
  assert.match(PrescriptionRules.check(noAudience).reason, /audience must be/);
  assert.ok(gateB);
});

test("an individual map does not have to list organization-only shields", () => {
  for (const id of PrescriptionRules.categoryIds()) {
    const kb = PrescriptionRules.getCategory(id);
    const individualOnly = kb.gates.every((gate) => gate.shields.every((shield) => shield.actor !== "organization"));
    if (individualOnly) {
      continue;
    }
    // A category with organization shields: the required set for an individual leaves them out.
    const known = PrescriptionRules.knownShields(id);
    const kept = [...known.values()].filter((list) => PrescriptionRules.AUDIENCES.individual.includes(list[0].actor));
    assert.ok(kept.length < known.size, id);
    return;
  }
});

test("an individual's map refuses organization-only harms and other scripts", () => {
  const map = MapFixtures.phoneScam();
  map.worst_cases.push({ description: "loss of trust", shields: [] });
  map.stop_rule += " (cannot beควบคุม)";
  const result = PrescriptionRules.check(map);
  assert.equal(result.ok, false);
  assert.match(result.reason, /only happens to an organization/);
  assert.match(result.reason, /stop_rule has words in another language/);
  const org = MapFixtures.phoneScam();
  org.audience = "organization";
  org.threats.at(-1).description = "trust in the organization collapses";
  assert.doesNotMatch(PrescriptionRules.check(org).reason || "", /only happens to an organization/);
});

test("a shield that names a later gate needs that gate in the map", () => {
  const map = MapFixtures.phoneScam();
  const shield = map.threats.flatMap((gate) => gate.shields || []).find((item) => item.name.startsWith("Instant transaction alerts"));
  assert.ok(shield, "the fixture has a shield whose summary names a later gate");
  const target = shield.summary.match(/Gate [A-Z][0-9]*/)[0];
  map.threats = map.threats.filter((gate) => gate.id !== target);
  for (const gate of map.threats) {
    gate.next_threats = (gate.next_threats || []).filter((id) => id !== target);
    if (!gate.next_threats.length) gate.is_final = true;
  }
  assert.match(PrescriptionRules.check(map).reason, new RegExp(`protects ${target}, which the map does not draw`));
});

test("an unregistered map takes shields from the catalogue or marks them new", () => {
  const listed = PrescriptionRules.getCatalogue().shields.find((item) => item.actor !== "organization");
  const map = MapFixtures.asUnregistered(MapFixtures.phoneScam());
  map.threats[1].shields.push({ type: listed.type, name: listed.name, summary: "It stops the next step, which breaks the chain to Gate C." });
  assert.deepEqual(PrescriptionRules.check(map), { ok: true });
  delete map.threats[0].shields[0].new;
  assert.match(PrescriptionRules.check(map).reason, /is not in the shield catalogue/);
  assert.ok(PrescriptionRules.getCatalogue().shields.length >= 60);
});

test("a worst case names one outcome, and a summary does not invent bankruptcy", () => {
  const map = MapFixtures.asUnregistered(MapFixtures.phoneScam());
  map.worst_cases[0].description = "severe damage to your reputation or financial ruin";
  assert.match(PrescriptionRules.check(map).reason, /joins outcomes with "or"/);
  const pipes = MapFixtures.asUnregistered(MapFixtures.phoneScam());
  pipes.worst_cases = [{ description: "flood damage to the home", shields: [{ type: "recovery", name: "Home insurance", summary: "It pays for repairs, which breaks the chain to personal bankruptcy.", new: true }] }];
  for (const gate of pipes.threats) gate.description = gate.description.replace(/bankrupt\w*/gi, "loss");
  assert.match(PrescriptionRules.check(pipes).reason, /no gate or worst case is bankruptcy/);
});

test("twin worst cases are merged and a shield never points back", () => {
  const map = MapFixtures.phoneScam();
  map.worst_cases.push({ ...structuredClone(map.worst_cases[0]), description: "The person loses their savings again (via Gate E)" });
  assert.match(PrescriptionRules.check(map).reason, /Merge them into one worst case/);
  const back = MapFixtures.asUnregistered(MapFixtures.phoneScam());
  back.threats[2].shields[0].summary = "It blocks scam ads, which breaks the chain to Gate A.";
  assert.match(PrescriptionRules.check(back).reason, /an earlier gate\. List each shield at the gate whose threat it keeps from happening/);
});

test("an unregistered worst case may use 'or' for the people it happens to, or as the knowledge base does", () => {
  const map = MapFixtures.asUnregistered(MapFixtures.phoneScam());
  for (const words of ["staff or visitors are killed", "the organization cannot recover: business bankruptcy or closure"]) {
    map.worst_cases[0].description = words;
    assert.doesNotMatch(PrescriptionRules.check(map).reason || "", /joins outcomes with "or"/, words);
  }
  map.worst_cases[0].description = "the person loses their savings or their home";
  assert.match(PrescriptionRules.check(map).reason, /joins outcomes with "or"/);
});

test("a registered worst case may keep the knowledge base's 'or'", () => {
  const map = MapFixtures.phoneScam();
  map.worst_cases[0].description = "The person loses their savings or their home (via Gate E)";
  assert.doesNotMatch(PrescriptionRules.check(map).reason || "", /joins outcomes with "or"/);
});

test("the subject is the visitor, not someone in the news", () => {
  const map = MapFixtures.phoneScam();
  map.audience = "organization";
  map.subject = "The U.S. Air Force";
  assert.match(PrescriptionRules.check(map).reason, /must be the visitor/);
  map.subject = "Your agency";
  assert.doesNotMatch(PrescriptionRules.check(map).reason || "", /must be the visitor/);
});

test("a registered map may add a catalogue shield marked catalogue", () => {
  const map = MapFixtures.phoneScam();
  const extra = PrescriptionRules.getCatalogue().shields.find((item) => item.actor === "individual");
  map.threats[1].shields.push({ type: extra.type, name: extra.name, summary: "It helps here, which breaks the chain to Gate C.", catalogue: true });
  assert.deepEqual(PrescriptionRules.check(map), { ok: true });
  delete map.threats[1].shields.at(-1).catalogue;
  assert.match(PrescriptionRules.check(map).reason, /is not a shield of phone_scam/);
});

test("a phishing map may draw only the link route the worry describes", () => {
  const kb = PrescriptionRules.getCategory("phishing");
  const onRoute = (shield) => !/Gates? C2|Gates? D2/.test(`${shield.name} ${shield.summary}`);
  const at = (prefix) => structuredClone(kb.gates.find((item) => item.gate.startsWith(prefix)).shields)
    .filter(onRoute).filter((shield) => String(shield.actor).toLowerCase() !== "organization").map(({ via, ...shield }) => shield);
  const ids = ["Gate A", "Gate B", "Gate C1", "Gate D1", "Gate E1", "Gate F1"];
  const threats = ids.map((id, index) => ({ id: id, description: `Step ${id}`, is_final: false,
    next_threats: [ids[index + 1] || "Gate G1"], shields: at(`${id}:`) }));
  threats.push({ id: "Gate G1", description: "Personal bankruptcy", is_final: true, next_threats: [], shields: [] });
  const map = {
    category: "phishing", audience: "individual", subject: "You", protect: "Your savings",
    stop_rule: "Attackers who send scam emails, and their activity (cannot be controlled)",
    start_threat: "A scam email arrives", threats: threats,
    worst_cases: [{ description: "Personal bankruptcy after a fraudulent transfer (via Gate G1)",
      shields: kb.worst_case_shields.filter((shield) => /Gate G1\b/.test(shield.via || "") && String(shield.actor).toLowerCase() !== "organization").map(({ via, ...shield }) => shield) }],
  };
  const result = PrescriptionRules.check(map);
  assert.deepEqual(result, { ok: true }, result.reason);
  const b = map.threats.find((gate) => gate.id === "Gate B");
  const c2 = kb.gates.find((item) => item.gate.startsWith("Gate B:")).shields.find((shield) => !onRoute(shield));
  b.shields.push((({ via, ...shield }) => shield)(structuredClone(c2)));
  assert.match(PrescriptionRules.check(map).reason, /which the map does not draw/);
});

test("fillFromKb titles each worst case with its final gate's own words", () => {
  const map = {
    category: "ransomware",
    threats: [
      { id: "Gate H1", description: "trust in the organization is lost", shields: [] },
      { id: "Gate H2", description: "the business cannot continue", shields: [] },
    ],
    worst_cases: [
      { description: "Data leakage leads to a severe loss of business trust", shields: [{ name: "Cyber insurance (data breach and liability cover)" }] },
      { description: "Total inability to continue business (via Gate H2)", shields: [] },
    ],
  };
  const titles = PrescriptionRules.fillFromKb(map).worst_cases.map((item) => item.description);
  assert.deepEqual(titles, [
    "Trust in the organization is lost (via Gate H1)",
    "The business cannot continue (via Gate H2)",
  ]);
});

test("links a model left out are taken from the knowledge base's threat chain", () => {
  const ids = ["Gate A1", "Gate A2", "Gate A3", "Gate B", "Gate C2", "Gate D", "Gate E"];
  const map = { category: "business_disaster", threats: ids.map((id) => ({ id, description: id, next_threats: [], is_final: false, shields: [] })) };
  const next = Object.fromEntries(PrescriptionRules.linkFromKb(map).threats.map((gate) => [gate.id, gate.next_threats]));
  assert.deepEqual(next, {
    "Gate A1": ["Gate B"], "Gate A2": ["Gate B"], "Gate A3": ["Gate C2"], "Gate B": ["Gate C2"],
    "Gate C2": ["Gate D"], "Gate D": ["Gate E"], "Gate E": [],
  });
  assert.equal(PrescriptionRules.linkFromKb(map).threats.find((gate) => gate.id === "Gate E").is_final, true);
});

test("a chain like C1 → D1 / C2 → D2 is read as two paths from the gate before", () => {
  const links = PrescriptionRules.chainLinks("home_fire");
  assert.deepEqual(links.get("Gate C"), ["Gate D1", "Gate D2"]);
  assert.deepEqual(links.get("Gate D1"), ["Gate E1"]);
  assert.deepEqual(links.get("Gate D2"), ["Gate E2"]);
});

test("without a readable chain, a gate leads to the next level, keeping numbered paths apart", () => {
  const ids = ["Gate A1", "Gate A2", "Gate B1", "Gate B2", "Gate B3", "Gate C"];
  const map = { category: "unregistered", threats: ids.map((id) => ({ id, description: id, next_threats: [], shields: [] })) };
  const next = Object.fromEntries(PrescriptionRules.linkFromKb(map).threats.map((gate) => [gate.id, gate.next_threats]));
  assert.deepEqual(next["Gate A1"], ["Gate B1", "Gate B3"]);
  assert.deepEqual(next["Gate A2"], ["Gate B2", "Gate B3"]);
  assert.deepEqual(next["Gate B2"], ["Gate C"]);
});

test("without a chain, a category's entry routes say where each entry gate leads", () => {
  const ids = ["Gate A1", "Gate A2", "Gate A3", "Gate B1", "Gate B2", "Gate B3", "Gate C"];
  const map = { category: "service_breach", threats: ids.map((id) => ({ id, next_threats: [], shields: [] })) };
  const next = Object.fromEntries(PrescriptionRules.linkFromKb(map).threats.map((gate) => [gate.id, gate.next_threats]));
  assert.deepEqual(next["Gate A1"], ["Gate B1", "Gate B2"]);
  assert.deepEqual(next["Gate A3"], ["Gate B3"]);
  assert.deepEqual(next["Gate A2"], ["Gate B1", "Gate B2"]);
  const ransomware = { category: "ransomware", threats: [
    { id: "Gate A1", next_threats: [], shields: [] },
    { id: "Gate C2", next_threats: ["Gate D2"], shields: [] },
    { id: "Gate D2", next_threats: [], shields: [] },
  ] };
  assert.deepEqual(PrescriptionRules.linkFromKb(ransomware).threats[0].next_threats, ["Gate C2"]);
});

test("links the model gave are kept", () => {
  const map = { category: "business_disaster", threats: [{ id: "Gate A1", next_threats: ["Gate C2"], shields: [] }, { id: "Gate B", shields: [] }, { id: "Gate C2", shields: [] }] };
  // A1 → C2 is kept; Gate B, which nothing led to, also gets its link from A1.
  assert.deepEqual(PrescriptionRules.linkFromKb(map).threats[0].next_threats, ["Gate C2", "Gate B"]);
});

test("placeholder shields such as \"[]\" are taken out, real ones stay", () => {
  const map = {
    threats: [{ id: "Gate C1", shields: [{ name: "[]", summary: "[]" }, { name: "none", summary: "" }, { name: "Smoke alarms", summary: "x" }] }],
    worst_cases: [{ description: "x", shields: [{ name: " [ ] ", summary: "" }] }],
  };
  const tidy = PrescriptionRules.dropPlaceholders(map);
  assert.deepEqual(tidy.threats[0].shields.map((shield) => shield.name), ["Smoke alarms"]);
  assert.deepEqual(tidy.worst_cases[0].shields, []);
});

test("a worst-case shield put at a gate is moved to the worst case after that gate", () => {
  const insurance = PrescriptionRules.knownShields("earthquake_collapse").get("Public disaster assistance (US: FEMA Individual Assistance; Japan: support money for households whose homes were badly damaged, under the law on rebuilding the lives of disaster victims)")[0];
  const shield = { name: insurance.name, summary: insurance.summary, type: insurance.type };
  const map = {
    category: "earthquake_collapse",
    threats: [{ id: "Gate D", description: "Loss of life", shields: [shield] }],
    worst_cases: [{ description: "Loss of life (via Gate D)", shields: [] }],
  };
  const placed = PrescriptionRules.placeShieldsFromKb(map);
  assert.deepEqual(placed.threats[0].shields, []);
  assert.deepEqual(placed.worst_cases[0].shields.map((item) => item.name), [shield.name]);
});

test("with no worst case drawn, one is made for the gate the shield was at", () => {
  const insurance = PrescriptionRules.knownShields("earthquake_collapse").get("Public disaster assistance (US: FEMA Individual Assistance; Japan: support money for households whose homes were badly damaged, under the law on rebuilding the lives of disaster victims)")[0];
  const map = { category: "earthquake_collapse", threats: [{ id: "Gate D", description: "Loss of life", shields: [{ name: insurance.name, summary: insurance.summary }] }] };
  const placed = PrescriptionRules.placeShieldsFromKb(map);
  assert.equal(placed.worst_cases.length, 1);
  assert.equal(placed.worst_cases[0].description, "Loss of life (via Gate D)");
});

test("a gate's shield put under the worst cases goes back to its gate", () => {
  const gate = PrescriptionRules.getCategory("earthquake_collapse").gates.find((item) => item.gate.startsWith("Gate A:"));
  const shield = { name: gate.shields[0].name, summary: gate.shields[0].summary };
  const map = {
    category: "earthquake_collapse",
    threats: [{ id: "Gate A", description: "x", shields: [] }],
    worst_cases: [{ description: "y (via Gate D)", shields: [shield] }],
  };
  const placed = PrescriptionRules.placeShieldsFromKb(map);
  assert.deepEqual(placed.threats[0].shields.map((item) => item.name), [shield.name]);
  assert.deepEqual(placed.worst_cases[0].shields, []);
});

test("a shield for a gate the map leaves out is taken out; with that gate drawn it stays", () => {
  const gate = PrescriptionRules.getCategory("traffic_accident").gates.find((item) => item.gate.startsWith("Gate D1:"));
  const shield = { name: gate.shields[0].name, summary: gate.shields[0].summary };
  const start = { id: "Gate A1", shields: [] };
  const without = { category: "traffic_accident", threats: [start, { id: "Gate D1", shields: [shield] }] };
  assert.deepEqual(PrescriptionRules.dropOffRoute(without).threats[1].shields, []);
  const withGate = { category: "traffic_accident", threats: [start, { id: "Gate D1", shields: [shield] }, { id: "Gate E1", shields: [] }] };
  assert.equal(PrescriptionRules.dropOffRoute(withGate).threats[1].shields.length, 1);
});

test("a shield for the other audience is taken out", () => {
  const known = PrescriptionRules.knownShields("bear_damage");
  const personal = known.get("Health insurance and accident cover")[0];
  const fence = [...known.values()].map((list) => list[0]).find((item) => item.actor === "organization");
  const map = {
    category: "bear_damage",
    audience: "organization",
    threats: [{ id: "Gate A", shields: [{ name: fence.name, summary: fence.summary }] }],
    worst_cases: [{ description: "x (via Gate C)", shields: [{ name: personal.name, summary: personal.summary }] }],
  };
  const tidy = PrescriptionRules.dropOtherAudience(map);
  assert.equal(tidy.threats[0].shields.length, 1);
  assert.deepEqual(tidy.worst_cases[0].shields, []);
});

test("what to protect is written as the visitor's: their/my/our become Your", () => {
  const fix = (subject, protect, audience) => PrescriptionRules.fixSubject({ subject, protect, audience }).protect;
  assert.equal(fix("Your organization", "their systems and data", "organization"), "Your systems and data");
  assert.equal(fix("You", "my savings", "individual"), "Your savings");
  assert.equal(fix("Your company", "our customers' data", "organization"), "Your customers' data");
  assert.equal(fix("Your mother", "her savings", "individual"), "Your mother's savings");
  assert.equal(fix("You", "your accounts and funds", "individual"), "Your accounts and funds");
  assert.equal(fix("You", "Getting home safely", "individual"), "Getting home safely");
});

test("an empty or garbled subject is filled in by audience; My/Our becomes Your", () => {
  assert.equal(PrescriptionRules.fixSubject({ subject: ":", audience: "organization" }).subject, "Your organization");
  assert.equal(PrescriptionRules.fixSubject({ subject: "", audience: "individual" }).subject, "You");
  assert.equal(PrescriptionRules.fixSubject({ subject: "My company", audience: "organization" }).subject, "Your company");
  assert.equal(PrescriptionRules.fixSubject({ subject: "Our school", audience: "organization" }).subject, "Your school");
  assert.equal(PrescriptionRules.fixSubject({ subject: "The neighbour", audience: "individual" }).subject, "The neighbour");
  assert.equal(PrescriptionRules.fixSubject({ subject: "/></p>Your pharmacy", audience: "organization" }).subject, "Your pharmacy");
  const junk = PrescriptionRules.fixSubject({ subject: "।Your stores", stop_rule: "।Carrier failures", audience: "organization" });
  assert.equal(junk.subject, "Your stores");
  assert.equal(junk.stop_rule, "Carrier failures");
  assert.equal(PrescriptionRules.fixSubject({ subject: "Your family", audience: "individual" }).subject, "Your family");
});

test("worst cases with the same shields from the same gate are merged; different ones stay", () => {
  const insurance = { name: "Insurance", summary: "x" };
  const map = {
    worst_cases: [
      { description: "Severe injury (via Gate D)", shields: [insurance] },
      { description: "Death (via Gate D)", shields: [insurance] },
      { description: "Lost income (via Gate E)", shields: [insurance] },
    ],
  };
  const merged = PrescriptionRules.mergeWorstCases(map);
  assert.deepEqual(merged.worst_cases.map((item) => item.description), ["Severe injury (via Gate D)", "Lost income (via Gate E)"]);
});

test("a knowledge-base shield name lengthened with words in brackets is put back", () => {
  const kb = PrescriptionRules.knownShields("phishing").get("Endpoint protection platform (EPP, e.g. Microsoft Defender Antivirus)")[0];
  const map = {
    category: "phishing",
    threats: [{ id: "Gate C2", shields: [
      { name: `${kb.name} (detection of malware before execution)`, summary: "made up" },
      { name: "Something else (made up)", summary: "y" },
    ] }],
  };
  const mended = PrescriptionRules.restoreKbNames(map).threats[0].shields;
  assert.equal(mended[0].name, kb.name);
  assert.equal(mended[0].summary, kb.summary);
  assert.equal(mended[1].name, "Something else (made up)");
});

test("a gate no drawn gate leads to gets a link from the gate the chain puts before it", () => {
  const map = { category: "payment_outage", threats: [
    { id: "Gate A", next_threats: ["Gate B"], shields: [] },
    { id: "Gate B", next_threats: ["Gate C1"], shields: [] },
    { id: "Gate C1", next_threats: ["Gate D"], shields: [] },
    { id: "Gate C2", next_threats: ["Gate D"], shields: [] },
    { id: "Gate D", next_threats: [], is_final: true, shields: [] },
  ] };
  const linked = PrescriptionRules.linkFromKb(map).threats;
  assert.deepEqual(linked.find((gate) => gate.id === "Gate B").next_threats, ["Gate C1", "Gate C2"]);
  assert.deepEqual(linked.find((gate) => gate.id === "Gate D").next_threats, []);
});

test("a knowledge-base shield name changed only in punctuation is put back", () => {
  const name = "Verified official accounts on the main platforms, and the platforms' brand and impersonation protection programs (e.g. Meta Brand Rights Protection)";
  const map = { category: "online_defamation", threats: [{ id: "Gate A2", shields: [{ name: name.replace("e.g.", "e.g.,"), summary: "z" }] }] };
  const mended = PrescriptionRules.restoreKbNames(map).threats[0].shields[0];
  assert.equal(mended.name, name);
  assert.equal(mended.summary, PrescriptionRules.knownShields("online_defamation").get(name)[0].summary);
});

test("a summary changed only in punctuation is put back", () => {
  const [name, copies] = [...PrescriptionRules.knownShields("online_defamation")][0];
  const map = { category: "online_defamation", threats: [{ id: copies[0].at, shields: [{ name, summary: `${copies[0].summary.replace(/\.$/, "")} .` }] }] };
  assert.equal(PrescriptionRules.restoreKbNames(map).threats[0].shields[0].summary, copies[0].summary);
});

test("a gate's shield at another gate moves to its own gate, with the knowledge base's summary", () => {
  const name = "Unemployment and sickness benefits (Japan: employment insurance basic allowance and health insurance injury and sickness allowance; US: state unemployment insurance; UK: New Style Jobseeker's Allowance and Statutory Sick Pay; Australia: JobSeeker Payment)";
  const kb = PrescriptionRules.knownShields("job_loss").get(name)[0];
  const map = { category: "job_loss", threats: [
    { id: "Gate A1", shields: [{ name, summary: "Money while out of work." }] },
    { id: "Gate B", shields: [] },
  ] };
  const tidy = PrescriptionRules.placeShieldsFromKb(PrescriptionRules.restoreKbNames(map));
  assert.deepEqual(tidy.threats[0].shields, []);
  assert.equal(tidy.threats[1].shields[0].summary, kb.summary);
});

test("knowledge-base shields a model left out are added to their gate and to the worst cases", () => {
  const map = {
    category: "earthquake_collapse",
    audience: "individual",
    threats: [
      { id: "Gate A", description: "a", next_threats: ["Gate B"], shields: [] },
      { id: "Gate B", description: "b", next_threats: ["Gate C", "Gate C2"], shields: [] },
      { id: "Gate C", description: "c", next_threats: ["Gate E"], shields: [] },
      { id: "Gate C2", description: "The home is lost", next_threats: [], is_final: true, shields: [] },
      { id: "Gate E", description: "Loss of life", next_threats: [], is_final: true, shields: [] },
    ],
  };
  const filled = PrescriptionRules.fillMissingShields(map);
  const atA = PrescriptionRules.getCategory("earthquake_collapse").gates.find((gate) => gate.gate.startsWith("Gate A:")).shields.filter((shield) => shield.actor !== "organization");
  assert.deepEqual(filled.threats[0].shields.map((shield) => shield.name).sort(), atA.map((shield) => shield.name).sort());
  assert.ok(filled.worst_cases.length >= 1);
  assert.ok(filled.worst_cases[0].shields.some((shield) => /insurance/i.test(shield.name)));
});

test("\"No shield available\" counts as a placeholder", () => {
  const map = { threats: [{ id: "Gate B", shields: [{ name: "No shield available", summary: "" }, { name: "No effective shield exists", summary: "" }] }] };
  assert.deepEqual(PrescriptionRules.dropPlaceholders(map).threats[0].shields, []);
});

test("an unregistered map's empty links are filled by level, and catalogue names are put back", () => {
  const map = { category: "unregistered", threats: [
    { id: "Gate A", shields: [{ name: "An emergency kit with water, food and medicines at home and work", summary: "x" }] },
    { id: "Gate B", shields: [] },
  ] };
  const tidy = PrescriptionRules.linkFromKb(PrescriptionRules.restoreKbNames(map));
  assert.deepEqual(tidy.threats[0].next_threats, ["Gate B"]);
  assert.equal(tidy.threats[1].is_final, true);
  assert.equal(tidy.threats[0].shields[0].name, "An emergency kit with water, food and medicines at home and at work");
});

test("a name that drops the knowledge base's last bracket is put back", () => {
  const map = { category: "sns_investment_fraud", threats: [{ id: "Gate D", shields: [{ name: "Savings kept where online transfers are switched off", summary: "x" }] }] };
  assert.equal(PrescriptionRules.restoreKbNames(map).threats[0].shields[0].name, "Savings kept where online transfers are switched off (an account set to view-only, or a $0/£0 online transfer limit)");
});

test("no shield name carries a gate number, and an old name with one is put back without it", () => {
  for (const entry of PrescriptionRules.listCategories().categories) {
    for (const name of PrescriptionRules.knownShields(entry.id).keys()) {
      assert.doesNotMatch(name, /\(Gates? [A-Z][0-9]*/, `${entry.id}: ${name}`);
    }
  }
  const map = { category: "romance_fraud", threats: [{ id: "Gate D", shields: [{ name: "Transaction alerts shared with a trusted family member (Gate E)", summary: "x" }] }] };
  assert.equal(PrescriptionRules.restoreKbNames(map).threats[0].shields[0].name, "Transaction alerts shared with a trusted family member");
});

test("the starting situation loses a repeated gate label", () => {
  const map = { category: "home_invasion", audience: "individual", subject: "You", stop_rule: "x", start_threat: "Gate A: your home is chosen as a target" };
  assert.equal(PrescriptionRules.fixSubject(map).start_threat, "your home is chosen as a target");
});

test("a break-in leads to violence and to theft, each with its own final gate", () => {
  const links = PrescriptionRules.chainLinks("home_invasion");
  assert.deepEqual(links.get("Gate C"), ["Gate D1", "Gate D2"]);
  assert.deepEqual(links.get("Gate D1"), ["Gate E1"]);
  assert.deepEqual(links.get("Gate D2"), ["Gate E2"]);
});

test("empty shields and shields a registered worry cannot have are taken out", () => {
  const kbName = [...PrescriptionRules.knownShields("bear_damage").keys()][0];
  const map = { category: "bear_damage", threats: [{ id: "Gate A", shields: [{}, { name: "", summary: "" }, "text", { name: "Made-up shield", summary: "x" }, { name: kbName, summary: "y" }] }] };
  const tidy = PrescriptionRules.dropUnknownShields(PrescriptionRules.dropPlaceholders(map));
  assert.deepEqual(tidy.threats[0].shields.map((shield) => shield.name), [kbName]);
});

test("an unregistered worst case may name one harm by its severity range, but not two outcomes", () => {
  assert.equal(/\bor\b/i.test(PrescriptionRules.withoutSeverityRange("Passengers are killed or seriously injured (via Gate C1)")), false);
  assert.equal(/\bor\b/i.test(PrescriptionRules.withoutSeverityRange("Death or lasting disability")), false);
  assert.equal(/\bor\b/i.test(PrescriptionRules.withoutSeverityRange("Injury or business bankruptcy")), true);
});

test("putting back a catalogue name keeps the model's summary; a shield with no summary is taken out", () => {
  const map = { category: "unregistered", threats: [{ id: "Gate A", shields: [
    { name: "An emergency kit with water, food and medicines at home and work", summary: "Supplies last while shops are shut." },
    { name: "An emergency kit with water, food and medicines at home and at work", summary: "Kept as it is." },
  ] }], worst_cases: [{ description: "x", shields: [{ name: "Something", summary: "" }] }] };
  const tidy = PrescriptionRules.dropPlaceholders(PrescriptionRules.restoreKbNames(map));
  assert.deepEqual(tidy.threats[0].shields.map((shield) => shield.summary), ["Supplies last while shops are shut.", "Kept as it is."]);
  assert.deepEqual(tidy.worst_cases[0].shields, []);
});

test("gate IDs written without \"Gate\" or in lower case are mended", () => {
  const map = { threats: [{ id: "A1", next_threats: ["b"] }, { id: "gate b", next_threats: [] }], worst_cases: [{ description: "Harm (via b)" }] };
  const fixed = PrescriptionRules.fixGateIds(map);
  assert.deepEqual(fixed.threats.map((gate) => gate.id), ["Gate A1", "Gate B"]);
  assert.deepEqual(fixed.threats[0].next_threats, ["Gate B"]);
  assert.equal(fixed.worst_cases[0].description, "Harm (via Gate B)");
});

test("a map with no A gate gets the knowledge base's entry gate, in its own words", () => {
  const map = { category: "family_care", threats: [
    { id: "Gate B", description: "x", next_threats: ["Gate C"], shields: [] },
    { id: "Gate C", description: "y", next_threats: [], shields: [] },
  ] };
  const linked = PrescriptionRules.linkFromKb(PrescriptionRules.addEntryGates(map)).threats;
  assert.equal(linked[0].id, "Gate A1");
  assert.match(linked[0].description, /needs more care/);
  assert.deepEqual(linked[0].next_threats, ["Gate B"]);
  // A map that already has an A gate is left as it is.
  const withA = { category: "family_care", threats: [{ id: "Gate A2", shields: [] }, { id: "Gate B2", shields: [] }] };
  assert.equal(PrescriptionRules.addEntryGates(withA).threats.length, 2);
});

test("a link to a gate the map does not draw is dropped, and the gate is linked again from the knowledge base", () => {
  const map = { category: "business_disaster", threats: [
    { id: "Gate A1", next_threats: ["Gate B"], shields: [] },
    { id: "Gate B", next_threats: ["Gate C1"], shields: [] },
    { id: "Gate C2", next_threats: ["Gate D"], shields: [] },
    { id: "Gate D", next_threats: ["Gate E"], shields: [] },
  ] };
  const next = Object.fromEntries(PrescriptionRules.linkFromKb(map).threats.map((gate) => [gate.id, gate.next_threats]));
  assert.deepEqual(next["Gate B"], ["Gate C2"]);
  assert.deepEqual(next["Gate D"], []);
});

test("a shield repeated at a second gate is kept only at the first", () => {
  const card = { name: "Card-issuer protection and chargeback", summary: "x" };
  const map = { threats: [{ id: "Gate C1", shields: [card] }, { id: "Gate C2", shields: [card, { name: "Other", summary: "y" }] }] };
  const tidy = PrescriptionRules.dedupeShields(map);
  assert.deepEqual(tidy.threats.map((gate) => gate.shields.map((shield) => shield.name)), [["Card-issuer protection and chargeback"], ["Other"]]);
});

test("without a chain, a gate links to the nearest later level the map draws", () => {
  const map = { category: "earthquake_shaking", threats: [
    { id: "Gate B3", next_threats: [], shields: [] },
    { id: "Gate D", next_threats: [], shields: [] },
  ] };
  assert.deepEqual(PrescriptionRules.linkFromKb(map).threats[0].next_threats, ["Gate D"]);
});

test("restoreKbNames gives a knowledge-base shield the knowledge base's type", () => {
  const known = PrescriptionRules.knownShields("public_transport_accident");
  const [name, copies] = [...known.entries()].find(([, items]) => items.some((item) => item.type === "detection" && item.at.startsWith("Gate")));
  const at = copies.find((item) => item.type === "detection").at;
  const map = { category: "public_transport_accident", audience: "organization", threats: [{ id: at, shields: [{ name, type: "defense", summary: copies[0].summary }] }], worst_cases: [] };
  assert.equal(PrescriptionRules.restoreKbNames(map).threats[0].shields[0].type, "detection");
});

test("dropOrgOnlyGates leaves organization-only harms out of an individual's map", () => {
  const map = { audience: "individual", threats: [
    { id: "Gate A1", next_threats: ["Gate B1"] },
    { id: "Gate B1", description: "malware runs on the device", next_threats: ["Gate C1", "Gate E21"] },
    { id: "Gate C1", description: "money is stolen", next_threats: [] },
    { id: "Gate E21", description: "the device is used as a stepping stone", next_threats: ["Gate F21"] },
    { id: "Gate F21", description: "partners are attacked", next_threats: [] }],
    worst_cases: [{ description: "(via Gate C1) Money is lost" }, { description: "(via Gate F21) Partners sue" }] };
  const out = PrescriptionRules.dropOrgOnlyGates(map);
  assert.deepEqual(out.threats.map((gate) => gate.id), ["Gate A1", "Gate B1", "Gate C1"]);
  assert.deepEqual(out.threats[1].next_threats, ["Gate C1"]);
  assert.equal(out.worst_cases.length, 1);
  assert.equal(PrescriptionRules.dropOrgOnlyGates({ ...map, audience: "organization" }).threats.length, 5);
});

test("fixSubject fills an empty root cause from the knowledge base for a registered worry", () => {
  const out = PrescriptionRules.fixSubject({ category: "home_accident", audience: "individual", subject: "You", stop_rule: "", start_threat: "Your father goes under the water" });
  assert.match(out.stop_rule, /^Cold weather that chills the home, and hazards built into an ordinary home/);
  assert.equal(out.start_threat, "Your father goes under the water");
  assert.equal(PrescriptionRules.fixSubject({ category: "unregistered", subject: "You", stop_rule: "" }).stop_rule, "");
});

test("every non-medical category has a STOP Rule the site can fill in when a model leaves it empty", async () => {
  const { KB } = await import("../js/kb-data.js").catch(() => ({ KB: null }));
  const kb = KB || JSON.parse((await import("node:fs")).readFileSync(new URL("../data/knowledge_base_en.json", import.meta.url), "utf8"));
  const medical = new Set(["prostate_cancer", "cancer_general", "knee_osteoarthritis", "overseas_health"]);
  const missing = Object.entries(kb.categories).filter(([id, data]) => !medical.has(id) && !data.structure?.stop_rule).map(([id]) => id);
  assert.deepEqual(missing, []);
  assert.match(PrescriptionRules.fixSubject({ category: "home_invasion", audience: "individual", subject: "You", stop_rule: "" }).stop_rule, /^Burglars/);
});

/**
 * Tidy a map the way App.showPrescription does, then check it.
 *
 * :param map: The prescription map.
 * :return: {map, check}.
 */
function tidyLikeThePage(map) {
  const R = PrescriptionRules;
  let tidy = R.dropOrgOnlyGates(R.dropOtherAudience(R.dropUnknownShields(R.dropPlaceholders(R.restoreKbNames(R.fixGateIds(R.fixSubject(map)))))));
  tidy = R.dropOffRoute(R.placeShieldsFromKb(R.linkFromKb(R.completeChain(R.addEntryGates(tidy)))));
  tidy = R.mergeWorstCases(R.fillMissingShields(R.dedupeShields(tidy)));
  return { map: R.fillFromKb(tidy), check: R.check(tidy) };
}

/**
 * Draw a registered worry without shields, down to a level.
 *
 * :param id: The category ID.
 * :param audience: "individual" or "organization".
 * :param levels: How many levels to draw.
 * :return: A map that stops after that level.
 */
function stoppedMap(id, audience, levels) {
  const R = PrescriptionRules;
  const gates = [...R.chainLinks(id).keys()].filter((gate) => R.gateWords(id, gate, audience)).sort();
  const letters = [...new Set(gates.map((gate) => gate[5]))].slice(0, levels);
  const threats = gates.filter((gate) => letters.includes(gate[5])).map((gate) => ({ id: gate, description: R.gateWords(id, gate, audience), next_threats: [], shields: [] }));
  return { category: id, audience, subject: audience === "organization" ? "Your organization" : "You", stop_rule: "x", threats, worst_cases: [{ description: "the worst outcome", shields: [] }] };
}

test("a ransomware map that stops at the ransom demand is carried on to both worst cases", () => {
  const stopped = stoppedMap("ransomware", "organization", 6);
  assert.deepEqual(stopped.threats.slice(-2).map((gate) => gate.id), ["Gate F1", "Gate F2"]);
  assert.match(PrescriptionRules.check(stopped).reason, /stops at Gate F1, but the knowledge base leads on to Gate G1 .* and Gate G2/);
  stopped.worst_cases = [{ description: "The stolen customer or personal data is sold or misused", shields: [] }, { description: "The stolen data is published on a leak site and trust in the organization is lost", shields: [] }, { description: "Operations stay down for a long period and the business cannot continue", shields: [] }];
  const { map, check } = tidyLikeThePage(stopped);
  assert.deepEqual(check, { ok: true });
  assert.deepEqual(map.threats.find((gate) => gate.id === "Gate F1").next_threats, ["Gate G1", "Gate G2"]);
  assert.equal(map.worst_cases.length, 3);
  assert.ok(map.worst_cases.every((worst) => worst.shields.length));
  assert.ok(map.threats.find((gate) => gate.id === "Gate F1").shields.some((shield) => shield.name.startsWith("Incident response retainer")));
  assert.ok(map.protect && map.start_threat);
});

test("every registered worry reaches its final gates and keeps its worst-case shields, wherever a map stops", () => {
  const R = PrescriptionRules;
  for (const { id } of R.listCategories().categories) {
    assert.ok(R.chainLinks(id), `${id} has no readable threat chain`);
    const data = R.getCategory(id);
    for (const audience of ["individual", "organization"]) {
      const fits = R.AUDIENCES[audience];
      const own = data.subject_type === "individual" || data.subject_type === "organization" ? data.subject_type : audience;
      const shields = [...R.knownShields(id).values()].flat();
      if (own !== audience || !shields.some((shield) => fits.includes(shield.actor))) continue;
      for (let levels = 2; levels <= 8; levels += 1) {
        const { map, check } = tidyLikeThePage(stoppedMap(id, audience, levels));
        assert.deepEqual(check, { ok: true }, `${id}, ${audience}, ${levels} levels`);
        const names = new Set(map.worst_cases.flatMap((worst) => worst.shields.map((shield) => shield.name)));
        const missing = data.worst_case_shields.filter((shield) => (!shield.actor || fits.includes(shield.actor)) && !names.has(shield.name));
        assert.deepEqual(missing.map((shield) => shield.name), [], `${id}, ${audience}, ${levels} levels: worst-case shields`);
      }
    }
  }
});

test("a map with only its entry gates is carried on to the end", () => {
  const car = tidyLikeThePage(stoppedMap("car_theft", "individual", 1));
  assert.deepEqual(car.check, { ok: true });
  assert.deepEqual(car.map.threats.map((gate) => gate.id), ["Gate A1", "Gate A2", "Gate A3", "Gate A4", "Gate A5", "Gate B", "Gate C"]);
  // Gate A5 leads to the same four shields as A1 to A3, and a shield is kept once, so it holds none here.
  assert.ok(car.map.threats.filter((gate) => !["Gate A5", "Gate C"].includes(gate.id)).every((gate) => gate.shields.length));
  const volcano = tidyLikeThePage(stoppedMap("volcanic_eruption", "organization", 1));
  assert.deepEqual(volcano.check, { ok: true });
  assert.ok(volcano.map.threats.some((gate) => gate.id === "Gate D"), "the branch to Gate D is drawn too");
  assert.ok(volcano.map.worst_cases.some((worst) => worst.shields.length));
});

test("a worst case the model wrote twice in different words is shown once", () => {
  const map = stoppedMap("ransomware", "organization", 8);
  const insurance = PrescriptionRules.getCategory("ransomware").worst_case_shields.map(({ name, summary, type, actor, via }) => ({ name, summary, type, actor, via }));
  const at = (gate) => insurance.filter((shield) => shield.via.includes(gate)).map(({ via, ...shield }) => shield);
  map.worst_cases = [
    { description: "Trust is gone (via Gate H1)", shields: at("Gate H1") },
    { description: "The company stops (via Gate H2)", shields: at("Gate H2").slice(0, 1) },
    { description: "Trust is lost", shields: at("Gate H1") },
    { description: "The business ends", shields: at("Gate H2") },
  ];
  const { map: tidy, check } = tidyLikeThePage(map);
  assert.deepEqual(check, { ok: true });
  assert.deepEqual(tidy.worst_cases.map((worst) => worst.description.match(/Gate [GH][123]/)[0]), ["Gate H1", "Gate H2", "Gate G3"]);
  assert.deepEqual(tidy.worst_cases.map((worst) => worst.shields.length), [1, 2, 1]);
});

/**
 * Draw a registered worry from the knowledge base with chosen starting points.
 *
 * :param id: The category ID.
 * :param audience: "individual" or "organization".
 * :param entries: The starting points, such as ["Gate A4"].
 * :return: The tidied map.
 */
function withEntries(id, audience, entries) {
  const draft = { category: id, audience, subject: "Your company", stop_rule: "x", start_threat: "y",
    threats: entries.map((entry) => ({ id: entry, description: PrescriptionRules.gateWords(id, entry, audience) || entry, next_threats: [], shields: [] })),
    worst_cases: [] };
  const map = PrescriptionRules.dropOffRoute(PrescriptionRules.placeShieldsFromKb(PrescriptionRules.linkFromKb(PrescriptionRules.completeChain(PrescriptionRules.addEntryGates(draft)))));
  return PrescriptionRules.mergeWorstCases(PrescriptionRules.fillMissingShields(PrescriptionRules.dedupeShields(map)));
}

test("insurance for a war or an earthquake stays out when a delivery company's systems fail", () => {
  const names = (map) => [...map.threats, ...map.worst_cases].flatMap((item) => item.shields || []).map((shield) => shield.name).join("\n");
  const outage = names(withEntries("business_disaster", "organization", ["Gate A4"]));
  assert.match(outage, /Contingent \(dependent\) business interruption/);
  assert.doesNotMatch(outage, /Political risk|natural-hazard cover|Parametric|disaster recovery loans/);
  const quake = names(withEntries("business_disaster", "organization", ["Gate A1"]));
  assert.match(quake, /natural-hazard cover/);
  assert.match(quake, /Parametric/);
  assert.doesNotMatch(quake, /Political risk|Contingent/);
  assert.match(names(withEntries("business_disaster", "organization", ["Gate A5"])), /Political risk/);
});

test("a shield that belongs to another starting point is taken out when the model copies it", () => {
  const map = withEntries("business_disaster", "organization", ["Gate A4"]);
  const name = Object.keys(KB.categories.business_disaster.structure.only_for).find((item) => item.startsWith("Political risk"));
  map.worst_cases[0].shields.push({ name, summary: "x" });
  assert.ok(!JSON.stringify(PrescriptionRules.dropOffRoute(map)).includes("Political risk"));
});

test("every shield named in only_for exists, and so do its starting points", () => {
  for (const [id, data] of Object.entries(KB.categories)) {
    for (const [name, entries] of Object.entries(data.structure?.only_for || {})) {
      assert.ok(PrescriptionRules.knownShields(id).has(name), `${id}: ${name}`);
      for (const entry of entries) {
        assert.ok(PrescriptionRules.chainLinks(id).has(`Gate ${entry}`), `${id}: ${entry}`);
      }
    }
  }
});

test("every worry, audience and set of starting points gives a sound prescription", async () => {
  const { MapQuality } = await import("../tools/map_quality.mjs");
  let count = 0;
  for (const category of PrescriptionRules.categoryIds()) {
    let audiences = 0;
    for (const audience of ["individual", "organization"]) {
      if (!PrescriptionRules.assemble({ category, audience }).ok) {
        continue;
      }
      audiences += 1;
      const points = PrescriptionRules.startingPoints(category, audience).map((point) => point.id);
      for (let bits = 1; bits < 2 ** points.length; bits += 1) {
        const starting_points = points.filter((_, index) => (bits >> index) & 1);
        const built = PrescriptionRules.assemble({ category, audience, subject: "You", protect: "Your savings", starting_points });
        assert.ok(built.ok, `${category} ${audience} ${starting_points}: ${built.reason}`);
        assert.deepEqual(MapQuality.problems(built.map), [], `${category} ${audience} ${starting_points}`);
        count += 1;
      }
    }
    assert.ok(audiences, `${category} fits no audience`);
  }
  assert.ok(count > 3000, `${count} prescriptions`);
});

test("the root cause and the situation keep to the chosen starting points", () => {
  const draw = (category, audience, starting_points) => PrescriptionRules.assemble({ category, audience, starting_points }).map;
  const carrier = draw("business_disaster", "organization", ["A4"]);
  assert.doesNotMatch(carrier.stop_rule, /earthquake|war/i);
  assert.equal(carrier.start_threat, "Operations stop");
  assert.match(draw("business_disaster", "organization", ["A1", "A5"]).stop_rule, /Earthquakes.*; Wars/);
  assert.equal(draw("home_accident", "individual", ["A4"]).start_threat, "A child falls from a window or balcony");
  assert.match(draw("ai_loss_of_control", "organization", ["A3"]).start_threat, /false information/);
  // All of them: the category's own sentence. None named: the common causes.
  const every = PrescriptionRules.startingPoints("home_fire", "individual").map((point) => point.id);
  assert.equal(draw("home_fire", "individual", every).stop_rule, KB.categories.home_fire.structure.stop_rule);
  assert.doesNotMatch(draw("home_fire", "individual", []).stop_rule, /lightning|solar/i);
});

test("the first gates of the earthquake worries are outside anyone's control, and the shields stand at the threats they prevent", () => {
  const at = (category, name) => {
    const { map } = PrescriptionRules.assemble({ category, audience: "individual", starting_points: ["all"], other_worries: [] });
    const shield = map.threats.flatMap((gate) => gate.shields || []).find((item) => item.name.startsWith(name));
    return map.threats.find((gate) => gate.id === /breaks the chain to (Gate [A-Z][0-9]*)/.exec(shield.summary)[1]).description;
  };
  for (const id of ["earthquake_shaking", "earthquake_collapse", "earthquake_fire", "mega_earthquake"]) {
    for (const point of Object.keys(KB.categories[id].key_shields).filter((gate) => gate.startsWith("Gate A"))) {
      assert.match(point, /ground .*shakes hard|tsunami reaches the coast/);
    }
    assert.match(KB.categories[id].structure.stop_rule, /earthquake.* \(cannot be controlled\)/i);
  }
  assert.match(at("earthquake_shaking", "Seismic retrofit"), /damages the building/);
  assert.match(at("earthquake_shaking", "Anchoring tall furniture"), /furniture and objects fall/);
  assert.match(at("earthquake_fire", "Automatic seismic gas"), /gas ignites/);
  assert.match(at("mega_earthquake", "Choosing a home"), /tsunami reaches the home/);
});

test("a first gate names only what nobody can control, and the starting points keep the words people choose by", () => {
  const { map } = PrescriptionRules.assemble({ category: "home_fire", audience: "individual", starting_points: ["A2"] });
  const gate = (id) => map.threats.find((item) => item.id === id);
  assert.match(gate("Gate A2").description, /attention lapses/);
  assert.match(gate("Gate B2").description, /pan of oil/);
  assert.equal(map.start_threat, "A fire starts and spreads in the home");
  assert.match(PrescriptionRules.startingPoints("home_fire", "individual").find((point) => point.id === "A2").words, /pan of oil/);
});

test("insurance for a tsunami is shown for the tsunami, and earthquake insurance for the shaking", () => {
  const names = (starting_points) => PrescriptionRules.assemble({ category: "mega_earthquake", audience: "individual", starting_points }).map.worst_cases.flatMap((worst) => worst.shields.map((shield) => shield.name)).join("; ");
  assert.match(names(["A2"]), /tsunami damage/);
  assert.doesNotMatch(names(["A2"]), /California Earthquake Authority/);
  assert.match(names(["A1"]), /California Earthquake Authority/);
  assert.doesNotMatch(names(["A1"]), /tsunami damage/);
});

test("a route reaches every end the knowledge base gives it, for life and for the home", () => {
  const ends = (category, starting_points) => PrescriptionRules.assemble({ category, audience: "individual", starting_points }).map.threats.filter((item) => item.is_final).map((item) => item.id);
  assert.deepEqual(ends("earthquake_collapse", ["A"]), ["Gate C2", "Gate E"]);
  assert.deepEqual(ends("earthquake_shaking", ["A"]), ["Gate C", "Gate D", "Gate D2"]);
  assert.deepEqual(ends("mega_earthquake", ["A2"]), ["Gate C", "Gate C2", "Gate C3"]);
  // Carbon monoxide in a buried car belongs to the car, not to a stopped train.
  assert.deepEqual(ends("stranded_away_from_home", ["A1"]), ["Gate C1", "Gate C3"]);
  assert.deepEqual(ends("stranded_away_from_home", ["A2"]), ["Gate C1", "Gate C2"]);
});

test("a choice the knowledge base does not have is refused with the right ones", () => {
  assert.match(PrescriptionRules.assemble({ category: "no_such", audience: "individual" }).reason, /not a registered worry/);
  assert.match(PrescriptionRules.assemble({ category: "home_fire", audience: "organization" }).reason, /no shields for an organization/);
  assert.match(PrescriptionRules.assemble({ category: "home_fire", audience: "everyone" }).reason, /audience must be/);
  const wrong = PrescriptionRules.assemble({ category: "home_fire", audience: "individual", starting_points: ["A9"] });
  assert.match(wrong.reason, /no starting point A9.*A1 \(/);
  // The threat is never the subject, and a relative may be.
  assert.equal(PrescriptionRules.assemble({ category: "phone_scam", audience: "individual", subject: "Scammers" }).map.subject, "You");
  assert.equal(PrescriptionRules.assemble({ category: "phone_scam", audience: "individual", subject: "My mother" }).map.subject, "Your mother");
});

test("each test worry names a worry that can be drawn and starting points that exist", async () => {
  const { readFile } = await import("node:fs/promises");
  const { cases } = JSON.parse(await readFile(new URL("../data/kb_test_cases.json", import.meta.url), "utf8"));
  for (const item of cases) {
    for (const category of Array.isArray(item.expect) ? item.expect.filter((id) => id !== "unregistered") : []) {
      assert.ok(PrescriptionRules.assemble({ category, audience: item.audience }).ok, `${item.id}: ${category} for ${item.audience}`);
      const points = PrescriptionRules.startingPoints(category, item.audience).map((point) => point.id);
      const entries = item.entries?.[category];
      assert.ok(entries || points.length < 2, `${item.id}: no starting points given for ${category}`);
      for (const entry of entries || []) {
        assert.ok(entry === "*" || points.includes(entry.replace("?", "")), `${item.id}: ${category} ${entry}`);
      }
    }
  }
});

test("what to do first stands apart from the shields and reaches the agent's answer", async () => {
  const { App } = await import("../js/app.js").catch(() => ({}));
  assert.match(PrescriptionRules.ifHappeningNow("sns_investment_fraud"), /^Send no more money/);
  assert.equal(PrescriptionRules.ifHappeningNow("cost_of_living"), "");
  assert.equal(PrescriptionRules.ifHappeningNow("unregistered"), "");
  if (App) {
    const map = PrescriptionRules.assemble({ category: "sns_investment_fraud", audience: "individual", starting_points: ["A2"] }).map;
    assert.equal(App.facts(map)[0][0], "If it is happening now");
  }
});

test("a worry that names no cause gets its common causes, and each default exists", () => {
  for (const [id, data] of Object.entries(KB.categories)) {
    const all = new Set(["individual", "organization"].flatMap((audience) => PrescriptionRules.startingPoints(id, audience).map((point) => point.id)));
    for (const start of data.structure?.default_starts || []) {
      assert.ok(all.has(start), `${id} has no starting point ${start}`);
    }
  }
  const drawn = (starting_points) => PrescriptionRules.assemble({ category: "traffic_accident", audience: "individual", starting_points }).starting_points;
  assert.deepEqual(drawn(["all"]), ["A1", "A2"]);
  assert.deepEqual(drawn(["A5"]), ["A5"]);
  assert.match(PrescriptionRules.ifHappeningNow("account_takeover", "organization"), /admin console/);
  assert.match(PrescriptionRules.ifHappeningNow("account_takeover", "individual"), /recovery page/);
});

test("what to do first keeps to the starting points it belongs to", () => {
  for (const start of ["A1", "A2", "A3", "A4", "A5", "A8", "A9"]) {
    assert.doesNotMatch(PrescriptionRules.ifHappeningNow("home_accident", "individual", [start]), /battery/, start);
  }
  assert.match(PrescriptionRules.ifHappeningNow("home_accident", "individual", ["A6", "A9"]), /battery.*roof/s);
  assert.match(PrescriptionRules.ifHappeningNow("business_disaster", "organization", ["A6"]), /high ground/);
  assert.equal(PrescriptionRules.ifHappeningNow("business_disaster", "organization", ["A4"]), "");
  // A typhoon or flood does not get the advice for shaking, and an earthquake does not get the
  // advice for a tornado.
  const flood = PrescriptionRules.ifHappeningNow("business_disaster", "organization", ["A2"]);
  assert.match(flood, /flood or storm-surge warning/);
  assert.doesNotMatch(flood, /shaking/);
  const quake = PrescriptionRules.ifHappeningNow("business_disaster", "organization", ["A1"]);
  assert.match(quake, /shaking/);
  assert.doesNotMatch(quake, /tornado/);
  assert.match(PrescriptionRules.ifHappeningNow("business_disaster", "organization", ["A1", "A2", "A3"]), /shaking.*tornado/s);
});

test("tidyDraft leaves every well-formed map as it is", () => {
  const form = (map) => map.threats.map((gate) => [gate.id, gate.next_threats, gate.is_final, (gate.shields || []).length]);
  for (const category of PrescriptionRules.categoryIds()) {
    for (const audience of ["individual", "organization"]) {
      const built = PrescriptionRules.assemble({ category, audience, subject: "You", protect: "x", starting_points: ["all"] });
      if (built.ok) {
        const draft = { ...built.map, category: "unregistered" };
        const links = (map) => form(map).map((row) => row.slice(0, 3));
        assert.deepEqual(links(PrescriptionRules.tidyDraft(draft)), links(draft), `${category} ${audience}`);
      }
    }
  }
});

test("tidyDraft mends numbers, links in words and steps on one level, and keeps two ends apart", () => {
  const gate = (id, next, final = false, description = id) => ({ id, description, next_threats: next, is_final: final, shields: [] });
  const tidy = (threats) => PrescriptionRules.tidyDraft({ category: "unregistered", threats, worst_cases: [] }).threats.map((item) => [item.id, item.next_threats, item.is_final]);
  assert.deepEqual(tidy([gate("Gate 1", ["Gate 2"]), gate("Gate 2", [], true)]), [["Gate A", ["Gate B"], false], ["Gate B", [], true]]);
  assert.deepEqual(tidy([gate("Gate A", ["the dog panics"]), gate("Gate B", [], true, "The dog panics.")]), [["Gate A", ["Gate B"], false], ["Gate B", [], true]]);
  assert.deepEqual(tidy([gate("Gate A1", ["Gate A2"]), gate("Gate A2", ["Gate A3"]), gate("Gate A3", [], true)]), [["Gate A", ["Gate B"], false], ["Gate B", ["Gate C"], false], ["Gate C", [], true]]);
  const ends = [gate("Gate A", ["Gate B1", "Gate B2"]), gate("Gate B1", [], true), gate("Gate B2", ["Gate C2"]), gate("Gate C2", [], true)];
  assert.deepEqual(tidy(ends), ends.map((item) => [item.id, item.next_threats, item.is_final]));
});

test("tidyDraft moves a shield that names its own gate to the gate before it", () => {
  const shield = { name: "Self-closing double gate", summary: "It closes by itself, which breaks the chain to Gate B.", new: true };
  const map = { category: "unregistered", worst_cases: [], threats: [
    { id: "Gate A", description: "a", next_threats: ["Gate B"], is_final: false, shields: [] },
    { id: "Gate B", description: "b", next_threats: [], is_final: true, shields: [shield] },
  ] };
  const tidy = PrescriptionRules.tidyDraft(map);
  assert.deepEqual(tidy.threats.map((gate) => gate.shields.length), [1, 0]);
});

test("tidyDraft says the root cause cannot be controlled and moves worst-case shields out of a final gate", () => {
  // From a live run: a lost-dog draft put recovery shields at its final gate and left out
  // "(cannot be controlled)" and every shield type.
  const gps = { name: "A GPS tracker for dogs", summary: "The dog is tracked in real time, which breaks the chain to the worst case.", new: true };
  const harness = { name: "A secure, escape-proof indoor area", summary: "The dog cannot escape, which breaks the chain to Gate C.", new: true };
  const map = { category: "unregistered", stop_rule: "The existence of loud fireworks.", worst_cases: [{ description: "your dog runs away from home and is never found", shields: [{ name: "Local lost-pet alerts", summary: "More people search.", new: true }] }], threats: [
    { id: "Gate A", description: "your dog panics", next_threats: ["Gate B"], is_final: false, shields: [] },
    { id: "Gate B", description: "your dog breaks free", next_threats: ["Gate C"], is_final: false, shields: [harness] },
    { id: "Gate C", description: "your dog runs away", next_threats: [], is_final: true, shields: [gps] },
  ] };
  const tidy = PrescriptionRules.tidyDraft(map);
  assert.equal(tidy.stop_rule, "The existence of loud fireworks (cannot be controlled)");
  assert.deepEqual(tidy.threats.find((gate) => gate.id === "Gate C").shields, []);
  assert.deepEqual(tidy.worst_cases[0].shields.map((shield) => [shield.name, shield.type]), [["Local lost-pet alerts", "recovery"], ["A GPS tracker for dogs", "recovery"]]);
  // The gate shield with no type word says it breaks the chain to a gate: defense, marked inferred.
  const inside = tidy.threats.find((gate) => gate.id === "Gate B").shields[0];
  assert.deepEqual([inside.type, inside.inferred], ["defense", true]);
});

test("tidyDraft moves recovery shields of final gates to their worst case and merges repeated worst cases", () => {
  // From live runs: a wind farm draft gave one worst case twice (once with "(via Gate D)"), and a
  // fruit-tree draft put crop insurance at its final gate and twice under the worst case.
  const insurance = (summary) => ({ name: "Business interruption insurance", summary, type: "recovery", new: true });
  const reserve = { name: "Business continuity reserve funds", summary: "Reserves replace assets, which breaks the chain to Gate D.", type: "recovery", new: true };
  const sensors = { name: "Structural health monitoring", summary: "Sensors raise the alarm, which breaks the chain to Gate C.", type: "detection", new: true };
  const map = { category: "unregistered", stop_rule: "Storm gusts", start_threat: "Gate A: a blade breaks off", worst_cases: [
    { description: "the organization suffers lasting financial losses", shields: [insurance("Insurance covers lost revenue.")] },
    { description: "the organization suffers lasting financial losses (via Gate C)", shields: [insurance("Insurance covers lost revenue during the outage.")] },
  ], threats: [
    { id: "Gate A", description: "a blade breaks off", next_threats: ["Gate B"], is_final: false, shields: [] },
    { id: "Gate B", description: "the blade strikes the plant", next_threats: ["Gate C"], is_final: false, shields: [sensors] },
    { id: "Gate C", description: "the organization suffers lasting financial losses", next_threats: [], is_final: true, shields: [reserve] },
  ] };
  const tidy = PrescriptionRules.tidyDraft(PrescriptionRules.fixSubject(map));
  assert.equal(tidy.worst_cases.length, 1);
  assert.equal(tidy.worst_cases[0].description, "the organization suffers lasting financial losses (via Gate C)");
  assert.deepEqual(tidy.worst_cases[0].shields.map((shield) => shield.name), ["Business interruption insurance", "Business continuity reserve funds"]);
  assert.deepEqual(tidy.threats.find((gate) => gate.id === "Gate C").shields, []);
  assert.equal(tidy.start_threat, "a blade breaks off");
  assert.equal(PrescriptionRules.fixSubject({ ...map, start_threat: "A: you are away" }).start_threat, "you are away");
});

test("tidyDraft leaves a root cause that already says it cannot be controlled", () => {
  const map = { category: "unregistered", stop_rule: "Scam networks (cannot be controlled)", worst_cases: [], threats: [
    { id: "Gate A", description: "a", next_threats: ["Gate B"], is_final: false, shields: [] },
    { id: "Gate B", description: "b", next_threats: [], is_final: true, shields: [] },
  ] };
  assert.equal(PrescriptionRules.tidyDraft(map).stop_rule, "Scam networks (cannot be controlled)");
});

test("a shield's type is inferred from its words, and lists joined by or are not outcomes", () => {
  const cases = {
    "A GPS tracker collar: the dog is tracked in real time": "detection",
    "Pet insurance: the cost of the search is paid back": "recovery",
    "A registered microchip: a finder can reunite the dog with you": "recovery",
    "A secure, reinforced fence: the dog is physically held in": "deterrence",
    "Safety netting under the roof: it catches a worker who falls": "defense",
    "Noise-cancelling ear muffs: the sound is muffled, so the dog stays calm": "deterrence",
    "Soft landing surfaces: soft turf below the window absorbs the fall": "defense",
    "A plan set up once, which breaks the chain to Gate C": "defense",
    "Thermal insulation around the tank: insulation slows the temperature drop": "defense",
    "A redundant backup heater: a second heater keeps the temperature": "deterrence",
    "Automatic humidification systems: the system restores moisture to the wood": "deterrence",
    "Offline backups: files are restored from a copy": "recovery",
    "Something set up once: it works": "",
  };
  for (const [text, type] of Object.entries(cases)) {
    assert.equal(PrescriptionRules.inferType(text), type, text);
  }
  assert.doesNotMatch(PrescriptionRules.withoutListOr("The debris strikes staff, visitors, or nearby residents, causing death"), /\bor\b/);
  assert.match(PrescriptionRules.withoutListOr("death or serious injury"), /\bor\b/);
});

test("a draft's fence or backup called defense is deterrence, unless it names a later gate", () => {
  // From live runs on 2026-12-30: the aquarium's backup heater, the zoo's fencing, the wind farm's exclusion zone.
  const typeOf = (name, target) => PrescriptionRules.tidyDraft({ category: "unregistered", stop_rule: "Parts wear out", start_threat: "a", worst_cases: [], threats: [
    { id: "Gate A", description: "a", next_threats: ["Gate B"], is_final: false, shields: [] },
    { id: "Gate B", description: "b", next_threats: ["Gate C"], is_final: false, shields: [{ type: "defense", new: true, name, summary: `It works by itself, which breaks the chain to ${target}.` }] },
    { id: "Gate C", description: "c", next_threats: [], is_final: true, shields: [] },
  ] }).threats.flatMap((gate) => gate.shields || [])[0].type;
  for (const name of ["Backup heater", "Secondary perimeter fencing", "Physical exclusion zones", "Physical enclosure barriers"]) {
    assert.equal(typeOf(name, "Gate B"), "deterrence", name);
    assert.equal(typeOf(name, "Gate C"), "defense", `${name} naming a later gate`);
  }
  for (const name of ["Automatic sprinklers", "Safety netting", "Life jacket"]) {
    assert.equal(typeOf(name, "Gate B"), "defense", name);
  }
});

test("tidyDraft keeps a worst case in its final gate's words and drops gate shields copied under it", () => {
  // From live runs: the cat draft added "resulting in death, serious injury, or ..." to its final
  // gate's words; the fruit-tree draft listed its bird netting at every gate and under the worst case.
  const netting = (gate) => ({ name: "Bird netting", summary: `Netting keeps birds off, which breaks the chain to ${gate}.`, new: true });
  const map = { category: "unregistered", stop_rule: "Birds", start_threat: "birds visit", worst_cases: [
    { description: "the birds eat the fruit, resulting in a lost harvest or financial ruin", shields: [netting("Gate C")] },
  ], threats: [
    { id: "Gate A", description: "birds visit", next_threats: ["Gate B"], is_final: false, shields: [netting("Gate B")] },
    { id: "Gate B", description: "birds land on the branches", next_threats: ["Gate C"], is_final: false, shields: [] },
    { id: "Gate C", description: "the birds eat the fruit", next_threats: [], is_final: true, shields: [] },
  ] };
  const tidy = PrescriptionRules.tidyDraft(map);
  assert.equal(tidy.worst_cases[0].description, "the birds eat the fruit");
  assert.deepEqual(tidy.worst_cases[0].shields, []);
  // Two places for one outcome are not two outcomes.
  assert.doesNotMatch(PrescriptionRules.withoutListOr("the cat lands on the street or in an area with traffic"), /\bor\b/);
});

test("tidyDraft keeps home and contents insurance only for a worry about the home", () => {
  // From a live run: the catalogue's home insurance was copied for a lost dog, fish, plants and fruit.
  const home = { name: "Home and contents insurance that covers the risk", summary: "Repair or replacement is paid for.", new: false };
  const draft = (protect, worst) => ({ category: "unregistered", protect, stop_rule: "x", start_threat: "a", worst_cases: [{ description: worst, shields: [home] }], threats: [
    { id: "Gate A", description: "a", next_threats: ["Gate B"], is_final: false, shields: [] },
    { id: "Gate B", description: worst, next_threats: [], is_final: true, shields: [] },
  ] });
  assert.deepEqual(PrescriptionRules.tidyDraft(draft("your dog", "your dog is lost")).worst_cases[0].shields, []);
  assert.equal(PrescriptionRules.tidyDraft(draft("your flat", "water damages your belongings")).worst_cases[0].shields.length, 1);
});

test("a shield names a gate the map has, and every final gate has its worst case", () => {
  // From live run 5: a dog's GPS collar broke "the chain to Gate D" with no Gate D, and a cat's map
  // had a worst case for the fall (Gate C1) but none for being hit by a car (Gate C2).
  const ghost = MapFixtures.asUnregistered(MapFixtures.phoneScam());
  ghost.threats[2].shields[0].summary = "It blocks scam ads, which breaks the chain to Gate F.";
  assert.match(PrescriptionRules.check(ghost).reason, /the map has no Gate F/);
  const two = MapFixtures.asUnregistered(MapFixtures.phoneScam());
  const last = two.threats.find((gate) => gate.id === "Gate E");
  last.next_threats = [];
  two.threats.find((gate) => gate.id === "Gate D2").next_threats = ["Gate F"];
  two.threats.push({ id: "Gate F", description: "The courier disappears with the card", next_threats: [], is_final: true, shields: [] });
  assert.match(PrescriptionRules.check(two).reason, /Gate F is a final gate, but no worst case follows it/);
  two.worst_cases.push({ description: "The courier disappears with the card (via Gate F)", shields: [] });
  assert.doesNotMatch(PrescriptionRules.check(two).reason || "", /no worst case follows it/);
  // One shared outcome that names no final gate is not asked for more.
  const shared = structuredClone(two);
  shared.worst_cases = [{ description: "The person loses their savings", shields: [] }];
  assert.doesNotMatch(PrescriptionRules.check(shared).reason || "", /no worst case follows it/);
});

test("tidyDraft moves a recovery shield that names a final gate to that worst case, once", () => {
  const vet = { name: "Pet insurance (Emergency care)", summary: "It pays for emergency care, which breaks the chain to Gate C1.", type: "recovery", new: true };
  const screens = { name: "Cat-proof window screens", summary: "They keep the cat in, which breaks the chain to Gate B1.", type: "defense", new: true };
  const map = { category: "unregistered", stop_rule: "Road traffic", start_threat: "A window is open", worst_cases: [
    { description: "Your cat is injured by the fall", shields: [{ name: "Pet insurance (Recovery)", summary: "It covers treatment.", type: "recovery", new: true }] },
  ], threats: [
    { id: "Gate A", description: "A window is open", next_threats: ["Gate B1"], is_final: false, shields: [screens] },
    { id: "Gate B1", description: "Your cat falls from the window", next_threats: ["Gate C1"], is_final: false, shields: [vet] },
    { id: "Gate C1", description: "Your cat is injured by the fall", next_threats: [], is_final: true, shields: [] },
  ] };
  const tidy = PrescriptionRules.tidyDraft(PrescriptionRules.fixSubject(map));
  assert.deepEqual(tidy.threats.find((gate) => gate.id === "Gate B1").shields, []);
  assert.deepEqual(tidy.worst_cases.map((item) => item.shields.map((shield) => shield.name)), [["Pet insurance (Recovery)"]]);
});

test("a pet's worry is not drawn from a people's category", () => {
  // From live run 6: a cat that may fall from a window was drawn as home_accident (a child's window).
  assert.equal(PrescriptionRules.animalOnly({ category: "home_accident", subject: "Your cat", protect: "your cat's life and health" }), true);
  assert.equal(PrescriptionRules.animalOnly({ category: "home_accident", subject: "You", protect: "your dog" }), true);
  assert.equal(PrescriptionRules.animalOnly({ category: "home_fire", subject: "You", protect: "your family and pets" }), false);
  assert.equal(PrescriptionRules.animalOnly({ category: "animal_disease", subject: "Your farm", protect: "your livestock" }), false);
  assert.equal(PrescriptionRules.animalOnly({ category: "phone_scam", subject: "You", protect: "your savings" }), false);
});

test("tidyDraft adds the worst case a final gate lacks, and two verbs joined by or are one outcome", () => {
  // From live run 7: u-2 was refused three times for Gate C2 with no worst case, and u-1 three
  // times for "unable to be located or identified by others".
  const map = { category: "unregistered", stop_rule: "Road traffic", start_threat: "Your cat reaches the window", worst_cases: [
    { description: "Your cat is injured by the fall", shields: [] },
  ], threats: [
    { id: "Gate A", description: "Your cat reaches the window", next_threats: ["Gate B1", "Gate B2"], is_final: false, shields: [] },
    { id: "Gate B1", description: "Your cat falls from the window", next_threats: ["Gate C1"], is_final: false, shields: [] },
    { id: "Gate B2", description: "Your cat gets outside", next_threats: ["Gate C2"], is_final: false, shields: [] },
    { id: "Gate C1", description: "Your cat is injured by the fall", next_threats: [], is_final: true, shields: [] },
    { id: "Gate C2", description: "Your cat is hit by a vehicle", next_threats: [], is_final: true, shields: [] },
  ] };
  const tidy = PrescriptionRules.tidyDraft(PrescriptionRules.fixSubject(map));
  assert.deepEqual(tidy.worst_cases.map((item) => item.description), ["Your cat is injured by the fall", "Your cat is hit by a vehicle (via Gate C2)"]);
  const shared = structuredClone(map);
  shared.worst_cases = [{ description: "Your cat is badly hurt", shields: [] }];
  assert.equal(PrescriptionRules.tidyDraft(shared).worst_cases.length, 1);
  assert.equal(PrescriptionRules.withoutListOr("Your dog is unable to be located or identified by others").includes(" or "), false);
  assert.match(PrescriptionRules.withoutListOr("severe damage to your reputation or financial ruin"), / or /);
});

test("tidyDraft moves a non-recovery shield out of a worst case and mends a via to a missing gate", () => {
  // From live run 8: u-1 put a GPS tracker (detection) under its worst case, and u-9 wrote
  // "The instruments crack (via Gate D)" on a map whose final gate is Gate C.
  const gps = { name: "GPS tracker for dogs", summary: "Its location goes to a phone, which breaks the chain to the worst case.", type: "detection", new: true };
  const chip = { name: "Registered microchip", summary: "A vet can identify the dog.", type: "recovery", new: true };
  const map = { category: "unregistered", stop_rule: "Fireworks", start_threat: "Fireworks go off", worst_cases: [
    { description: "The dog escapes and runs away (via Gate D)", shields: [chip, gps] },
  ], threats: [
    { id: "Gate A", description: "Fireworks go off", next_threats: ["Gate B"], is_final: false, shields: [] },
    { id: "Gate B", description: "The dog panics", next_threats: ["Gate C"], is_final: false, shields: [] },
    { id: "Gate C", description: "The dog escapes and runs away", next_threats: [], is_final: true, shields: [] },
  ] };
  const tidy = PrescriptionRules.tidyDraft(PrescriptionRules.fixSubject(map));
  assert.equal(tidy.worst_cases[0].description, "The dog escapes and runs away (via Gate C)");
  assert.deepEqual(tidy.worst_cases[0].shields.map((shield) => shield.name), ["Registered microchip"]);
  assert.deepEqual(tidy.threats.find((gate) => gate.id === "Gate C").shields.map((shield) => shield.name), ["GPS tracker for dogs"]);
});

test("each bec_fraud shield is shown under the gate whose threat it keeps from happening", () => {
  // A gate is a threat and a shield keeps that threat from happening, so it is shown under that gate.
  // In bec_fraud each shield was shown one gate late: DMARC under "one person can approve a payment".
  const built = PrescriptionRules.assemble({ category: "bec_fraud", audience: "organization", subject: "Your company", protect: "company funds", starting_points: ["A"], other_worries: [] });
  assert.ok(built.ok);
  const shownUnder = (name) => {
    const shield = built.map.threats.flatMap((gate) => gate.shields || []).find((item) => item.name.startsWith(name));
    return /breaks the chain to (Gate [A-Z][0-9]*)/.exec(shield.summary)[1];
  };
  assert.equal(shownUnder("FIDO2"), "Gate B1");
  assert.equal(shownUnder("SPF + DKIM + DMARC"), "Gate B2");
  assert.equal(shownUnder("Dual approval"), "Gate D");
  assert.equal(shownUnder("AI email analysis"), "Gate E");
  assert.equal(shownUnder("Approved-communication-tools"), "Gate F1");
  assert.equal(shownUnder("Payee verification"), "Gate H");
  // A draft shield that names a gate coming straight from the root cause is refused with that reason.
  const start = MapFixtures.asUnregistered(MapFixtures.phoneScam());
  start.threats[0].shields[0].summary = "It screens calls, which breaks the chain to Gate A1.";
  assert.match(PrescriptionRules.check(start).reason, /comes straight from the root cause: no shield keeps it from happening/);
});

test("shields whose words protect an earlier or later gate are shown under that gate", () => {
  // Read against each shield's own words on 2026-12-19: a gate is a threat, and a shield is shown
  // under the gate whose threat its words say it keeps from happening.
  const shownUnder = (category, audience, name) => {
    const built = PrescriptionRules.assemble({ category, audience, subject: "You", protect: "x", starting_points: ["all"], other_worries: [] });
    const shield = built.map.threats.flatMap((gate) => gate.shields || []).find((item) => item.name.startsWith(name));
    return /breaks the chain to (Gate [A-Z][0-9]*)/.exec(shield.summary)[1];
  };
  assert.equal(shownUnder("phone_scam", "individual", "Disabling remote-access tools"), "Gate D2");
  assert.equal(shownUnder("doorstep_scam", "individual", "Smart lock that family members"), "Gate B");
  assert.equal(shownUnder("doorstep_scam", "individual", "Low daily transfer limit"), "Gate C1");
  assert.equal(shownUnder("doorstep_scam", "individual", "Legal cooling-off rights"), "Gate E");
  assert.equal(shownUnder("earthquake_collapse", "individual", "Home fire sprinkler system"), "Gate D1");
  assert.equal(shownUnder("sns_leakage", "organization", "Screenshot blocking"), "Gate C");
  assert.equal(shownUnder("stalker", "individual", "Address confidentiality"), "Gate B1");
  assert.equal(shownUnder("child_safety", "individual", "A child's phone or watch"), "Gate B");
  assert.equal(shownUnder("money_mule", "individual", "App-install approval"), "Gate B");
});

test("the second reading: each shield under the threat its words say it prevents", () => {
  const shownUnder = (category, audience, name) => {
    const built = PrescriptionRules.assemble({ category, audience, subject: "You", protect: "x", starting_points: ["all"], other_worries: [] });
    const shield = built.map.threats.flatMap((gate) => gate.shields || []).find((item) => item.name.startsWith(name));
    return /breaks the chain to (Gate [A-Z][0-9]*)/.exec(shield.summary)[1];
  };
  assert.equal(shownUnder("sns_investment_fraud", "individual", "Installing apps only from official app stores"), "Gate B");
  assert.equal(shownUnder("sns_investment_fraud", "individual", "A trusted contact on brokerage accounts"), "Gate E");
  assert.equal(shownUnder("natural_disaster", "individual", "Choosing a home outside the tsunami hazard zone"), "Gate B");
  assert.equal(shownUnder("natural_disaster", "individual", "Signing up for official emergency alerts"), "Gate C1");
  assert.equal(shownUnder("storm_wind", "individual", "Roof strengthening"), "Gate B1");
  assert.equal(shownUnder("domestic_abuse", "individual", "Address protection for victims"), "Gate C2");
  assert.equal(shownUnder("ransomware", "organization", "SIEM"), "Gate D2");
});

test("a gate shield's copies under one name all keep the same gate from happening, so none is dropped", () => {
  for (const entry of PrescriptionRules.listCategories().categories) {
    for (const [name, matches] of PrescriptionRules.knownShields(entry.id)) {
      const gates = matches.filter((item) => item.at !== "worst")
        .map((item) => PrescriptionRules.shieldTargets(item).sort().join(" "));
      assert.ok(new Set(gates).size <= 1, `${entry.id}: "${name.slice(0, 60)}" keeps different gates from happening (${[...new Set(gates)].join(" | ")}); give each copy its own name`);
    }
  }
});

test("a worst-case shield filed under two worst cases is shown under both", () => {
  const { map } = PrescriptionRules.assemble({ category: "phishing", audience: "individual", subject: "You", protect: "Your savings", starting_points: [] });
  const refund = (item) => item.shields.some((shield) => shield.name.startsWith("Legal protection for unauthorized transfers"));
  assert.ok(map.worst_cases.find((item) => item.description.includes("(via Gate G1)") && refund(item)));
  assert.ok(map.worst_cases.find((item) => item.description.includes("(via Gate G22)") && refund(item)));
});

test("a category is out of date once it is older than its review cycle", () => {
  const state = PrescriptionRules.categoryReviewState("sns_investment_fraud", new Date("2026-12-20"));
  assert.equal(state.cycle, PrescriptionRules.VOLATILE_DAYS);
  assert.equal(state.due, false);
  const later = new Date(new Date(state.checked).getTime() + (state.cycle + 1) * 86400000);
  assert.equal(PrescriptionRules.categoryReviewState("sns_investment_fraud", later).due, true);
  assert.equal(PrescriptionRules.categoryReviewState("unregistered"), null);
});

test("in the advice for a worry that has already come true, a leak is told apart for neighbors and for the site", () => {
  const now = (audience) => PrescriptionRules.ifHappeningNow("environmental_pollution", audience, ["A3"]);
  assert.match(now("individual"), /^If your water may be contaminated/);
  assert.match(now("organization"), /^Stop the leak/);
  assert.equal(PrescriptionRules.ifHappeningNow("public_transport_accident", "organization", ["A2"]), "");
});
