// Judges what is inside a drawn prescription, not only which category it reached.
// Used by run_kb_tests.mjs (live and --replay) and by the automated tests. Needs no model.
import { PrescriptionRules } from "../js/rules.js";

/**
 * Looks for faults a visitor would notice in a prescription as the page shows it.
 */
export class MapQuality {
  /**
   * List the faults of a drawn map.
   *
   * :param map: The map the page shows (App.page.prescription).
   * :return: Short descriptions, empty when nothing is wrong.
   */
  static problems(map) {
    const R = PrescriptionRules;
    const found = [];
    const checked = R.check(structuredClone(map));
    if (!checked.ok) {
      found.push(`the page's own check refuses it: ${checked.reason.slice(0, 200)}`);
    }
    for (const field of ["subject", "protect", "stop_rule", "start_threat"]) {
      if (!String(map[field] || "").trim()) {
        found.push(`${field} is empty`);
      }
    }
    const repeated = (values) => [...new Set(values.filter((value, index) => values.indexOf(value) !== index))];
    const plain = (text) => String(text || "").replace(/\(via [^)]*\)/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    const gates = map.threats || [];
    const worst = map.worst_cases || [];
    for (const text of repeated(gates.map((gate) => plain(gate.description)))) {
      found.push(`two gates say the same: "${text.slice(0, 60)}"`);
    }
    for (const text of repeated(worst.map((item) => plain(item.description)))) {
      found.push(`a worst case appears twice: "${text.slice(0, 60)}"`);
    }
    if (map.category === R.UNREGISTERED) {
      // What a visitor of an AI draft sees at once: the method's four types, the STOP Rule's
      // wording, and recovery shields kept for the worst case.
      if (!/cannot be controlled/i.test(String(map.stop_rule || ""))) {
        found.push("the root cause does not say it cannot be controlled");
      }
      for (const gate of gates) {
        for (const shield of gate.shields || []) {
          if (!R.SHIELD_TYPES.includes(shield.type)) {
            found.push(`"${String(shield.name || "").slice(0, 50)}" at ${gate.id} has no type`);
          }
          if (gate.is_final && /\bworst case\b/i.test(String(shield.summary || ""))) {
            found.push(`"${String(shield.name || "").slice(0, 50)}" at ${gate.id} cuts off the worst case, so it belongs there`);
          } else if (gate.is_final && shield.type === "recovery") {
            found.push(`"${String(shield.name || "").slice(0, 50)}" at ${gate.id} is a recovery shield, so it belongs to the worst case`);
          }
          const target = /breaks the chain to (Gate [A-Z][0-9]*)/.exec(String(shield.summary || ""))?.[1];
          if (!gate.is_final && shield.type === "recovery" && gates.some((other) => other.id === target && other.is_final)) {
            found.push(`"${String(shield.name || "").slice(0, 50)}" before ${target} is a recovery shield, so it belongs to the worst case`);
          }
        }
      }
      if (/^\s*(?:[Gg]ate\s+)?[A-Z][0-9]*\s*:/.test(String(map.start_threat || ""))) {
        found.push(`the starting situation begins with a gate's letter: "${String(map.start_threat).slice(0, 40)}"`);
      }
      for (const item of gates.concat(worst)) {
        const names = (item.shields || []).map((shield) => R.nameKey(shield.name)).filter(Boolean);
        for (const name of repeated(names)) {
          const shown = (item.shields || []).find((shield) => R.nameKey(shield.name) === name).name;
          found.push(`"${String(shown).slice(0, 50)}" appears twice in ${item.id || "a worst case"}`);
        }
      }
      const atGates = new Set(gates.flatMap((gate) => (gate.shields || []).map((shield) => R.nameKey(shield.name))));
      for (const item of worst) {
        const finalWords = gates.filter((gate) => gate.is_final).map((gate) => plain(gate.description));
        if (finalWords.some((text) => text && plain(item.description) !== text && plain(item.description).startsWith(`${text} `))) {
          found.push(`worst case "${String(item.description).slice(0, 50)}" adds harm its final gate does not name`);
        }
        for (const shield of item.shields || []) {
          if (String(shield.name || "").trim() === "Home and contents insurance that covers the risk"
            && !/\b(?:home|house|flat|apartment|contents|belongings|property|furniture|burglar\w*|theft|stolen|fire|flood\w*|water damage|storm|roof)\b/i.test(`${map.protect || ""} ${item.description || ""}`)) {
            found.push(`home and contents insurance under "${String(item.description).slice(0, 40)}", which is not about the home`);
          }
          if (atGates.has(R.nameKey(shield.name))) {
            found.push(`"${String(shield.name || "").slice(0, 50)}" is a gate's shield, also listed under a worst case`);
          }
        }
      }
      for (const item of worst) {
        for (const shield of item.shields || []) {
          if (shield.type !== "recovery") {
            found.push(`"${String(shield.name || "").slice(0, 50)}" in a worst case is not a recovery shield`);
          }
        }
      }
      return found;
    }
    for (const gap of R.unfinished(map)) {
      found.push(`stops at ${gap.gate}; ${gap.next.map((item) => item.id).join(" and ")} missing`);
    }
    // Every gate and link the knowledge base has from these starting points, and nothing else.
    const entries = gates.map((gate) => gate.id).filter((id) => id[5] === "A");
    for (const step of R.route(map.category, map.audience, entries)) {
      const gate = gates.find((one) => one.id === step.id);
      const lost = step.next.filter((id) => !(gate?.next_threats || []).includes(id));
      if (!gate || lost.length) {
        found.push(gate ? `${step.id} does not lead on to ${lost.join(" and ")}` : `${step.id} is missing`);
      }
    }
    const chain = R.chainLinks(map.category) || new Map();
    for (const gate of gates) {
      if (!chain.has(gate.id)) {
        found.push(`${gate.id} is not a gate of ${map.category}`);
      } else if (!chain.get(gate.id).length && ((gate.next_threats || []).length || !gate.is_final)) {
        found.push(`${gate.id} is a final threat in the knowledge base, but the map goes on to ${(gate.next_threats || []).join(", ")}`);
      }
      for (const shield of gate.shields || []) {
        const targets = R.shieldTargets({ ...shield, at: "" });
        if (targets.length && !targets.some((id) => id[5] > gate.id[5])) {
          found.push(`"${String(shield.name).slice(0, 40)}" at ${gate.id} says it stops ${targets.join(", ")}`);
        }
      }
    }
    for (const item of worst) {
      const via = /\(via (Gate [A-Z][0-9]*)\)/.exec(String(item.description || ""))?.[1];
      const gate = via && gates.find((one) => one.id === via);
      if (via && !gate?.is_final) {
        found.push(`a worst case comes from ${via}, which is not a final gate of the map`);
      }
    }
    // A passenger has no shield against a train, plane or ship accident (a fall from a platform is Gate A4), only recovery after it: when the
    // knowledge base itself has none for the route and the audience, empty gates are right.
    const recoveryOnly = map.category === "public_transport_accident" && map.audience === "individual"
      && !gates.some((gate) => gate.id === "Gate A4") && worst.some((item) => (item.shields || []).length);
    if (!recoveryOnly && !gates.some((gate) => (gate.shields || []).length)) {
      found.push("no gate has any shield");
    }
    const fits = R.AUDIENCES[map.audience] || [];
    const drawn = new Set(gates.map((gate) => gate.id));
    const placed = new Set(gates.concat(worst).flatMap((item) => (item.shields || []).map((shield) => String(shield.name).trim())));
    const lost = [];
    for (const [name, copies] of R.knownShields(map.category)) {
      const wanted = copies.some((copy) => {
        const targets = R.shieldTargets(copy);
        return (!copy.actor || fits.includes(copy.actor)) && (copy.at === "worst" || drawn.has(copy.at)) && (!targets.length || targets.some((id) => drawn.has(id)));
      });
      if (wanted && !placed.has(name) && !R.otherEntry(map, name)) {
        lost.push(name.slice(0, 50));
      }
    }
    if (lost.length) {
      found.push(`${lost.length} knowledge-base shields missing: ${lost.slice(0, 3).join("; ")}`);
    }
    return found;
  }

  /**
   * Say what the page had to mend in the model's own draft. Not a fault: it shows how much the
   * result depends on the page.
   *
   * :param draft: The map as the model sent it.
   * :return: Short notes.
   */
  static mended(draft) {
    const R = PrescriptionRules;
    if (!draft || draft.category === R.UNREGISTERED || !Array.isArray(draft.threats)) {
      return [];
    }
    const gaps = R.unfinished(R.fixGateIds(draft));
    return gaps.length ? [`the model stopped at ${gaps.map((gap) => gap.gate).join(", ")}`] : [];
  }
}
