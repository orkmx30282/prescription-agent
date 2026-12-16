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
      return found;
    }
    for (const gap of R.unfinished(map)) {
      found.push(`stops at ${gap.gate}; ${gap.next.map((item) => item.id).join(" and ")} missing`);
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
      if (wanted && !placed.has(name)) {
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
