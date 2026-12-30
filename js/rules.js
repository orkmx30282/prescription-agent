// The site's own rules for a prescription map: the structure and axiom checks that
// app.py (the Gradio version) runs in validate_full, mechanical_cleanup and
// _PERSONAL_PATTERNS. This module has no DOM code, so the page, the actions and the
// bridge can all use it.
import { CATALOGUE, KB } from "./kb-data.js";

/**
 * Reads the knowledge base and checks prescription maps against the axioms.
 */
export class PrescriptionRules {
  /**
   * A gate ID: "Gate", a capital letter for the level, and an optional parallel number.
   */
  static GATE_ID = /^Gate ([A-Z])([0-9]*)$/;

  /**
   * Review cycles (docs/SUSTAINABILITY.md): a category whose shields name a law, regulation,
   * programme, product, app, service or subscription is reviewed every VOLATILE_DAYS days, because
   * those can change, be renamed or end; other categories every STABLE_DAYS days.
   * tools/check_kb.mjs uses the same rule.
   */
  static VOLATILE_DAYS = 90;
  static STABLE_DAYS = 365;
  static VOLATILE = new RegExp([
    "\\bAct\\b", "Regulations?\\b", "\\bCode\\b", "\\blaw\\b", "\\bscheme\\b", "\\bprogramme\\b", "\\bprogram\\b",
    "Framework", "reimbursement", "\\be\\.g\\.", "subscri", "Windows", "iPhone", "Android", "Gmail", "Outlook",
    "Google", "Microsoft", "Apple", "OneDrive", "LINE\\b", "Instagram", "Facebook", "Revolut", "Privacy\\.com",
    "\\bapp\\b", "\\(US\\b", "\\bUK\\b", "Australia",
  ].join("|"));

  /**
   * Wording that makes a shield depend on the person's attention or behaviour
   * (app.py, _PERSONAL_PATTERNS).
   */
  static PERSONAL = /\b(be careful|pay attention|watch out|stay alert|caution|educat\w*|awareness|raise awareness|train(?:ing)? (?:staff|employees|users|yourself)|manual|guideline|policy reminder|make it a rule|on your own|your own responsibility|check in advance|confirm beforehand|keep in mind|remember to|don't forget|always carry|you should|you must|users should|employees should|staff should)\b/i;

  /**
   * Reports and notifications do not break the chain, so they are not shields
   * (app.py, _REPORT_SHIELD_RE). Court orders stay (_LEGAL_ORDER_RE).
   */
  static REPORT = /(report(?:ing)? (?:it )?to|reporting obligation|mandatory report|notify(?:ing)? (?:the )?(?:police|regulator|authorit)|police report|file a report|filing a report|call(?:ing)? the hotline)/i;
  static LEGAL_ORDER = /(restraining order|protective order|protection order|injunction|non-molestation order|apprehended violence order|intervention order)/i;

  /**
   * The shield types of the paper.
   */
  static SHIELD_TYPES = ["deterrence", "defense", "detection", "recovery"];

  /**
   * Who can put a shield in place.
   */
  static ACTORS = ["individual", "organization", "both"];

  /**
   * The value of "category" for a worry that is not in the knowledge base.
   */
  static GATE_A = "Gate A is the outside cause itself, such as dry winter air or wild birds. If a device, a setting or a contract can keep an event from happening, that event is not Gate A: make it Gate B and write the shield there. A backup does not keep the first device from failing: write it at the next gate, whose threat it stops, such as the water getting cold.";
  static UNREGISTERED = "unregistered";

  /**
   * Who a map is for, and the shield actors that fit each.
   */
  static AUDIENCES = { individual: ["individual", "both"], organization: ["organization", "both"] };

  /**
   * Harms that only happen to an organization, which an individual's map leaves out.
   */
  static ORG_ONLY_HARM = /stepping stone|loss of (?:business )?trust|trust (?:in the organi[sz]ation )?(?:is lost|collapses)|confidential (?:business )?data is published|business (?:data|trust)|leak site/i;

  /**
   * Letters from scripts other than the Latin one: a model that drifts into another language.
   */
  static FOREIGN_SCRIPT = /[\u0400-\u04FF\u0590-\u06FF\u0900-\u0DFF\u0E00-\u0EFF\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/;

  /**
   * Return the registered category IDs.
   *
   * :return: The IDs, in knowledge-base order.
   */
  static categoryIds() {
    return Object.keys(KB.categories);
  }

  /**
   * List the registered worries, with what a classifier needs.
   *
   * :return: One entry per category.
   */
  static listCategories() {
    return {
      count: PrescriptionRules.categoryIds().length,
      notCovered: "A person's own medical and health worries (illness, symptoms, treatment of an illness or injury, medication) are not covered. Preventing accidents at home or on the road is covered, and so is a hospital's or care home's safety management as an organization (medication errors, device failures, falls).",
      // Only what is needed to pick a category: get_category returns each starting point in full
      // with the gate it leads to. The runtime refuses any action result over 65,536 characters,
      // so the list keeps each starting point up to its arrow and leaves out the check date.
      // A worry is told apart by what happens to whom and what is lost, not by a word it shares with
      // the cause, so each entry gives the knowledge base's one-sentence definition. compare_worries
      // gives the starting points and every threat in full.
      categories: Object.entries(KB.categories).map(([id, data]) => ({
        id: id,
        // One string, not an array: the same words in fewer characters, so new categories still fit.
        keywords: PrescriptionRules.shortKeywords(data.keywords || []).join(";"),
        definition: data.definition || "",
      })),
    };
  }

  /**
   * The same list as the agents read it: one line per worry. The field names, written once in
   * "format" and not 127 times, took about 4,000 of the characters the runtime allows, so new
   * categories still fit. No word is left out.
   *
   * :return: The count, what is not covered, how to read a line, and the lines.
   */
  static listForAgents() {
    const { count, notCovered, categories } = PrescriptionRules.listCategories();
    return {
      count,
      notCovered,
      format: "id | keywords | definition",
      categories: categories.map((entry) => `${entry.id} | ${entry.keywords} | ${entry.definition}`),
    };
  }

  /**
   * Leave out keywords whose words already stand inside a longer keyword of the same category
   * ("wrong attachment" inside "sent the wrong attachment"), so the list stays under its limit.
   * get_category still returns every keyword.
   *
   * :param keywords: The category's keywords.
   * :return: The keywords without those repeats.
   */
  static shortKeywords(keywords) {
    const lower = keywords.map((word) => word.toLowerCase());
    return keywords.filter((word, index) => !lower.some((other, at) => at !== index && other.length > lower[index].length && other.includes(lower[index])));
  }

  /**
   * Return one registered category in full.
   *
   * :param id: The category ID.
   * :return: The category, or {ok: false, reason} for an unknown ID.
   */
  static getCategory(id) {
    const data = KB.categories[id];
    if (!data) {
      return { ok: false, reason: `"${id}" is not a registered worry.` };
    }
    const copy = structuredClone(data);
    delete copy.key_shields;
    delete copy.worst_case_shields;
    return {
      ok: true,
      id: id,
      ...copy,
      gates: Object.entries(data.key_shields || {}).map(([gate, shields]) => ({
        gate: gate,
        shields: shields.map((text) => PrescriptionRules.parseShield(text)),
      })),
      worst_case_shields: (data.worst_case_shields || []).map((text) => PrescriptionRules.parseShield(text)),
    };
  }

  /**
   * Split a knowledge-base shield line such as
   * "(via Gate E) [Recovery][Individual] Name (detail: x): Summary." into its parts.
   *
   * :param text: The line.
   * :return: {type, actor, name, summary}, plus via when the line starts with one.
   */
  static parseShield(text) {
    let rest = String(text).trim();
    const shield = {};
    if (rest.startsWith("(")) {
      let depth = 0;
      for (let i = 0; i < rest.length; i += 1) {
        depth += rest[i] === "(" ? 1 : rest[i] === ")" ? -1 : 0;
        if (depth === 0) {
          shield.via = rest.slice(1, i);
          rest = rest.slice(i + 1).trim();
          break;
        }
      }
    }
    const tags = [];
    let tag = /^\[([^\]]+)\]\s*/.exec(rest);
    while (tag) {
      tags.push(tag[1].toLowerCase());
      rest = rest.slice(tag[0].length);
      tag = /^\[([^\]]+)\]\s*/.exec(rest);
    }
    shield.type = tags.find((item) => PrescriptionRules.SHIELD_TYPES.includes(item)) || "";
    shield.actor = tags.find((item) => PrescriptionRules.ACTORS.includes(item)) || "";
    let depth = 0;
    for (let i = 0; i < rest.length; i += 1) {
      depth += rest[i] === "(" ? 1 : rest[i] === ")" ? -1 : 0;
      if (depth === 0 && rest[i] === ":" && rest[i + 1] === " ") {
        shield.name = rest.slice(0, i).trim();
        shield.summary = rest.slice(i + 2).trim();
        return shield;
      }
    }
    shield.name = rest;
    shield.summary = "";
    return shield;
  }

  /**
   * Every shield one registered category holds, by name.
   *
   * :param id: The category ID.
   * :return: A Map from name to the list of {type, summary} it appears with.
   */
  static knownShields(id) {
    const known = new Map();
    const data = PrescriptionRules.getCategory(id);
    if (!data.ok) {
      return known;
    }
    const all = data.gates.flatMap((gate) => gate.shields.map((shield) => ({ ...shield, at: String(gate.gate).split(":")[0].trim() })))
      .concat(data.worst_case_shields.map((shield) => ({ ...shield, at: "worst" })));
    for (const shield of all) {
      if (!known.has(shield.name)) {
        known.set(shield.name, []);
      }
      known.get(shield.name).push(shield);
    }
    return known;
  }

  /**
   * Fill in a missing shield type or actor from the knowledge base, for a registered map
   * that has passed check. Smaller models sometimes leave these out.
   *
   * :param map: A map that passed check.
   * :return: A copy of the map with type and actor filled in where the knowledge base has them.
   */
  static fillFromKb(map) {
    const copy = structuredClone(map);
    if (!KB.categories[copy?.category]) {
      return copy;
    }
    const known = PrescriptionRules.knownShields(copy.category);
    const lists = (copy.threats || []).map((gate) => gate.shields || [])
      .concat((copy.worst_cases || []).map((item) => item.shields || []));
    for (const shields of lists) {
      for (const shield of shields) {
        const match = (known.get(String(shield.name || "").trim()) || [])
          .find((item) => item.summary === String(shield.summary || "").trim());
        if (!match) {
          continue;
        }
        if (!shield.type && match.type) {
          shield.type = match.type;
        }
        if (!shield.actor && match.actor) {
          shield.actor = match.actor;
        }
      }
    }
    // Title each worst case with its final gate's own words, so the model's wording cannot make it
    // sound worse than the knowledge base. The gate comes from the description, else from the
    // knowledge-base copy of its shields.
    const drawn = new Map((copy.threats || []).map((gate) => [String(gate.id || "").trim(), gate]));
    for (const item of copy.worst_cases || []) {
      let ids = [...String(item.description || "").matchAll(/Gate [A-Z][0-9]*/g)].map((found) => found[0]).filter((id) => drawn.has(id));
      if (!ids.length) {
        ids = (item.shields || []).flatMap((shield) => (known.get(String(shield.name || "").trim()) || [])
          .filter((entry) => entry.at === "worst")
          .flatMap((entry) => [...String(entry.via || "").matchAll(/Gate [A-Z][0-9]*/g)].map((found) => found[0])))
          .filter((id) => drawn.has(id));
      }
      ids = [...new Set(ids)];
      if (ids.length === 1 && String(drawn.get(ids[0]).description || "").trim()) {
        const words = String(drawn.get(ids[0]).description).trim().replace(/\s*\((?:starting|final) threat\)\s*$/i, "");
        item.description = `${words.charAt(0).toUpperCase()}${words.slice(1)} (via ${ids[0]})`;
      }
    }
    // Two worst cases the model worded differently can turn out to be the same final gate: show the
    // gate once, with the shields of both.
    const titled = new Map();
    for (const item of copy.worst_cases || []) {
      const key = String(item.description || "").trim().toLowerCase();
      const first = titled.get(key);
      if (!first) {
        titled.set(key, item);
        continue;
      }
      const names = new Set((first.shields || []).map((shield) => String(shield.name || "").trim()));
      first.shields = [...(first.shields || []), ...(item.shields || []).filter((shield) => !names.has(String(shield.name || "").trim()))];
    }
    if (Array.isArray(copy.worst_cases)) {
      copy.worst_cases = [...titled.values()];
    }
    return copy;
  }

  static BRACKETS = /[{}[\]「」『』`|\\]/;
  static PLACEHOLDER = /^(?:[\s[\]{}()"'.,:;\-–—]*|none|n\/a|no shields?|empty|null|no (?:effective |known |real )?shields? (?:is |are )?(?:available|exists?|possible|needed)\.?)$/i;

  /**
   * Take out shields that only stand for "nothing here", such as a shield named "[]" or "none".
   * Smaller models sometimes write one at a gate with no shields.
   *
   * :param map: The prescription map.
   * :return: A copy of the map without placeholder shields.
   */
  static dropPlaceholders(map) {
    const copy = structuredClone(map);
    const lists = (Array.isArray(copy?.threats) ? copy.threats : []).concat(Array.isArray(copy?.worst_cases) ? copy.worst_cases : []);
    for (const item of lists) {
      if (item && Array.isArray(item.shields)) {
        // A shield that is not an object, or lacks a real name or a summary, stands for nothing.
        item.shields = item.shields.filter((shield) => shield && typeof shield === "object"
          && !PrescriptionRules.PLACEHOLDER.test(String(shield.name ?? "").trim())
          && String(shield.name ?? "").trim() !== ""
          && String(shield.summary ?? "").trim() !== "");
      }
    }
    return copy;
  }

  /**
   * Put knowledge-base shields where the knowledge base keeps them. Smaller models often put a
   * worst-case shield (insurance, say) at the final gate, or a gate's shield under the worst cases.
   * Only shields whose every knowledge-base copy sits at one kind of place are moved: a worst-case
   * shield goes to the worst case that comes after its gate, and a gate shield found at another
   * gate or under the worst cases goes back to its gate when the map draws it.
   *
   * :param map: The prescription map.
   * :return: A copy of the map with misplaced shields moved.
   */
  static placeShieldsFromKb(map) {
    const copy = structuredClone(map);
    if (!KB.categories[copy?.category] || !Array.isArray(copy.threats)) {
      return copy;
    }
    const known = PrescriptionRules.knownShields(copy.category);
    const name = (shield) => String(shield?.name ?? "").trim();
    const has = (list, shield) => list.some((other) => name(other) === name(shield));
    if (!Array.isArray(copy.worst_cases)) {
      copy.worst_cases = [];
    }
    for (const gate of copy.threats) {
      if (!gate || !Array.isArray(gate.shields)) {
        continue;
      }
      const id = String(gate.id || "").trim();
      gate.shields = gate.shields.filter((shield) => {
        const matches = known.get(name(shield)) || [];
        const homes = [...new Set(matches.map((item) => item.at))];
        // A gate's shield at another gate goes to its own gate when the map draws that gate.
        if (homes.length === 1 && homes[0] !== "worst" && homes[0] !== id) {
          const home = copy.threats.find((other) => String(other?.id || "").trim() === homes[0]);
          if (!home) {
            // Its own gate is not drawn. It may stay only where it still stops a later gate.
            const later = PrescriptionRules.shieldTargets({ ...matches[0], at: "" }).filter((target) => target[5] > id[5]);
            return later.length > 0;
          }
          if (!Array.isArray(home.shields)) {
            home.shields = [];
          }
          if (!has(home.shields, shield)) {
            home.shields.push(shield);
          }
          return false;
        }
        if (!matches.length || !matches.every((item) => item.at === "worst")) {
          return true;
        }
        const via = String(matches.find((item) => item.via)?.via || "").match(/Gate [A-Z][0-9]*/)?.[0];
        let target = copy.worst_cases.find((worst) => String(worst?.description || "").includes(`(via ${id})`))
          || (via && copy.worst_cases.find((worst) => String(worst?.description || "").includes(`(via ${via})`)))
          || (copy.worst_cases.length === 1 ? copy.worst_cases[0] : null);
        if (!target) {
          target = { description: `${String(gate.description || id).trim()} (via ${id})`, shields: [] };
          copy.worst_cases.push(target);
        }
        if (!Array.isArray(target.shields)) {
          target.shields = [];
        }
        if (!has(target.shields, shield)) {
          target.shields.push(shield);
        }
        return false;
      });
    }
    const drawn = new Map(copy.threats.filter(Boolean).map((gate) => [String(gate.id || "").trim(), gate]));
    for (const worst of copy.worst_cases) {
      if (!worst || !Array.isArray(worst.shields)) {
        continue;
      }
      worst.shields = worst.shields.filter((shield) => {
        const matches = known.get(name(shield)) || [];
        const homes = [...new Set(matches.map((item) => item.at))];
        if (homes.length !== 1 || homes[0] === "worst" || !drawn.has(homes[0])) {
          return true;
        }
        const gate = drawn.get(homes[0]);
        if (!Array.isArray(gate.shields)) {
          gate.shields = [];
        }
        if (!has(gate.shields, shield)) {
          gate.shields.push(shield);
        }
        return false;
      });
    }
    return copy;
  }

  /**
   * The gates a knowledge-base shield protects: those its name or summary names, and its via gate.
   *
   * :param match: A shield from knownShields.
   * :return: Gate IDs such as "Gate C1".
   */
  static shieldTargets(match) {
    return [...`${match.name} ${match.summary}`.matchAll(/Gates? ([A-Z][0-9]*(?:(?:, | and | \/ |\/)[A-Z]?[0-9]*)*)/g)]
      .flatMap((found) => found[1].split(/, | and | \/ |\//)).map((part) => `Gate ${part.trim()}`)
      .concat((String(match.via || "").match(/Gate [A-Z][0-9]*/) || []).slice(0, 1))
      .filter((id) => PrescriptionRules.GATE_ID.test(id) && id !== match.at);
  }

  /**
   * Whether a shield belongs only to starting points the map does not draw, such as war insurance
   * when the worry is a delivery company's outage (structure.only_for).
   *
   * :param map: The prescription map.
   * :param name: The shield's name.
   * :return: True when the shield has no place on this map.
   */
  static otherEntry(map, name) {
    const entries = KB.categories[map?.category]?.structure?.only_for?.[String(name ?? "").trim()];
    const drawn = new Set((Array.isArray(map?.threats) ? map.threats : []).filter(Boolean).map((gate) => String(gate.id || "").trim()));
    return Boolean(entries) && !entries.some((id) => drawn.has(`Gate ${id}`));
  }

  /**
   * The starting points of a registered worry that can happen to one audience, in the words an agent
   * and a visitor choose by. A first gate may name only what nobody can control ("someone's
   * attention lapses"); structure.starting_point_words then keeps the words that tell the starting
   * points apart ("a pan of oil overheats").
   *
   * :param id: The category ID.
   * :param audience: "individual" or "organization".
   * :return: A list of {id, words}, such as {id: "A1", words: "a caller poses as a bank"}.
   */
  static startingPoints(id, audience) {
    const chosenBy = KB.categories[id]?.structure?.starting_point_words || {};
    return PrescriptionRules.firstGates(id, audience).map((point) => ({ id: point.id, words: chosenBy[point.id] || point.words }));
  }

  /**
   * The first gates of a registered worry, in the words the prescription shows.
   *
   * :param id: The category ID.
   * :param audience: "individual" or "organization".
   * :return: A list of {id, words}.
   */
  static firstGates(id, audience) {
    const data = KB.categories[id];
    const chain = data ? PrescriptionRules.chainLinks(id) : null;
    const routes = new Map((data?.entry_routes || []).map((route) => {
      const found = /^\s*([A-Z][0-9]*)\s*:\s*(.*?)(?:→|->|$)/.exec(String(route));
      return found ? [found[1], found[2].trim()] : ["", ""];
    }));
    return [...(chain?.keys() || [])].filter((gate) => gate[5] === "A").sort((first, second) => first.localeCompare(second, "en", { numeric: true })).map((gate) => {
      const short = gate.slice(5);
      const own = data.structure?.words_by_audience?.[short];
      // A gate the knowledge base drops for this audience is no starting point for it.
      const words = own && audience in own ? own[audience] : PrescriptionRules.gateWords(id, gate, audience) || routes.get(short);
      return { id: short, words: words || "" };
    }).filter((point) => point.words);
  }

  /**
   * The starting points drawn when a worry names no cause: its common ones, or all of them.
   *
   * :param id: The category ID.
   * :param audience: "individual" or "organization".
   * :return: The starting points, as startingPoints gives them.
   */
  /**
   * Whether a category's knowledge is older than its review cycle.
   *
   * :param data: A knowledge-base category.
   * :param today: The date to measure from.
   * :return: {checked, age, cycle, volatile, total, due}; checked is "" and due is true when no
   *     date is recorded.
   */
  static reviewState(data, today = new Date()) {
    const lines = Object.values(data?.key_shields || {}).flat().concat(data?.worst_case_shields || []);
    const volatile = lines.filter((line) => PrescriptionRules.VOLATILE.test(line));
    const checked = data?.last_checked ? String(data.last_checked).slice(0, 10) : "";
    const age = checked ? Math.floor((today - new Date(checked)) / 86400000) : null;
    const cycle = volatile.length ? PrescriptionRules.VOLATILE_DAYS : PrescriptionRules.STABLE_DAYS;
    return { checked, age, cycle, volatile, total: lines.length, due: age === null || age > cycle };
  }

  /**
   * The review state of a registered category (reviewState on its knowledge-base entry).
   *
   * :param id: The category ID.
   * :param today: The date to measure from.
   * :return: The state, or null for an unknown ID.
   */
  static categoryReviewState(id, today = new Date()) {
    return KB.categories[id] ? PrescriptionRules.reviewState(KB.categories[id], today) : null;
  }

  static usualStarts(id, audience) {
    const points = PrescriptionRules.startingPoints(id, audience);
    const usual = points.filter((point) => KB.categories[id]?.structure?.default_starts?.includes(point.id));
    return usual.length ? usual : points;
  }

  /**
   * What an agent needs to choose between a few worries: the note that says when another worry fits
   * better, and the starting points for each audience.
   *
   * :param ids: Up to three category IDs.
   * :return: {ok: true, worries} or {ok: false, reason}.
   */
  static compareWorries(ids) {
    const wrong = ids.filter((id) => !KB.categories[id]);
    if (wrong.length) {
      return { ok: false, reason: `Not registered: ${wrong.join(", ")}. Use the ids from website_list_categories.` };
    }
    return { ok: true, worries: ids.map((id) => ({
      id,
      note: KB.categories[id].note || "",
      starting_points: Object.fromEntries(Object.keys(PrescriptionRules.AUDIENCES).map((audience) => [audience, PrescriptionRules.startingPoints(id, audience)])),
      harms: Object.fromEntries(Object.keys(PrescriptionRules.AUDIENCES).map((audience) => [audience, PrescriptionRules.harms(id, audience)])),
    })) };
  }

  /**
   * The audience a category's list entry is written for: its only audience, or individuals.
   *
   * :param id: The category ID.
   * :return: "individual" or "organization".
   */
  static mainAudience(id) {
    const data = KB.categories[id];
    const only = data?.structure?.audiences;
    if (Array.isArray(only) && only.length === 1) {
      return only[0];
    }
    return data?.subject_type === "organization" ? "organization" : "individual";
  }

  /**
   * What a registered worry protects against, for one audience: every threat after its starting
   * points, with its gate id. The agent names the one the visitor fears, and a worry whose harms
   * do not include it is not the visitor's worry.
   *
   * :param id: The category ID.
   * :param audience: "individual" or "organization".
   * :return: [{id, threat, kind}], kind "starting threat", "threat" or "final threat"; [] for an
   *     unknown ID.
   */
  static harms(id, audience) {
    const data = KB.categories[id];
    if (!data) {
      return [];
    }
    const entries = PrescriptionRules.startingPoints(id, audience).map((point) => `Gate ${point.id}`);
    const marked = new Set([...String(data.structure?.threat_chain || "").matchAll(/([A-Z][0-9]*)\s*\(starting threat\)/g)].map((found) => `Gate ${found[1]}`));
    const kind = (gate) => (!gate.next.length ? "final threat" : marked.has(gate.id) ? "starting threat" : "threat");
    return PrescriptionRules.route(id, audience, entries)
      .filter((gate) => !entries.includes(gate.id))
      .map((gate) => ({ id: gate.id.slice(5), threat: gate.words, kind: kind(gate) }));
  }

  /**
   * The root cause in the knowledge base's words, kept to the chosen starting points: a charging car
   * is not caused by arson (structure.stop_rule_by_entry).
   *
   * :param id: The category ID.
   * :param entries: The chosen starting points, or an empty list for all.
   * :return: The text.
   */
  static rootCause(id, entries) {
    const { stop_rule: whole, stop_rule_by_entry: parts } = KB.categories[id].structure;
    const texts = [...new Set(entries.map((entry) => parts?.[entry]))];
    // A few categories (service_breach, building_equipment) give the whole root cause without saying
    // it cannot be controlled; the page says it for every category alike.
    const said = (text) => (/\bcan(?:not)?\b.*\b(?:control\w*|removed)\b/i.test(text) ? text : `${String(text).trim().replace(/[.\s]+$/, "")} (cannot be controlled)`);
    return !texts.length || texts.some((text) => !text) ? said(whole) : `${texts.join("; ")} (cannot be controlled)`;
  }

  /**
   * What to do first when the worry has already come true, such as paying no more money. It is an
   * action for the visitor, not a shield, so it stands apart from the gates.
   *
   * :param id: The category ID.
   * :param audience: "individual" or "organization".
   * :param entries: The starting points drawn, such as ["A6"]. A closed port needs no evacuation
   *     (structure.if_happening_now_for).
   * :return: The text, or "" when the category has none.
   */
  static ifHappeningNow(id, audience, entries = []) {
    const structure = KB.categories[id]?.structure;
    const only = structure?.if_happening_now_for;
    if (only && !entries.some((entry) => only.includes(entry))) {
      return "";
    }
    // A worry with several hazards (an earthquake, a flood, a landslide) has a sentence for each
    // starting point, so a typhoon does not get the advice for shaking.
    const byEntry = structure?.if_happening_now_by_entry;
    if (byEntry) {
      const forAudience = (item) => (item && typeof item === "object" ? item[audience] : item);
      const texts = [...new Set(entries.map((entry) => forAudience(byEntry[entry])).filter(Boolean))];
      if (texts.length) {
        // What holds for every starting point is said once, at the end.
        return [...texts, structure.if_happening_now_end].filter(Boolean).join(" ");
      }
    }
    const text = structure?.if_happening_now || "";
    return typeof text === "string" ? text : text[audience] || "";
  }

  /**
   * The situation the visitor faces, in the words of the gates the map draws. The knowledge base's
   * own sentence describes one gate; a route that does not pass it gets its first gate's words.
   *
   * :param map: A linked map.
   * :return: The text.
   */
  static startingSituation(map) {
    const structure = KB.categories[map.category].structure;
    const usual = (map.audience === "organization" && structure.start_threat_organization) || structure.start_threat;
    const entries = map.threats.filter((gate) => gate.id[5] === "A");
    const special = entries.map((gate) => structure.start_by_entry?.[gate.id.slice(5)]);
    if (special.length && special.every(Boolean)) {
      return special.join("; or ");
    }
    // Where the first gate names only what nobody can control (A2 → B2 → C), the situation is still
    // the threat after the visitor's own words for the starting point.
    const beyond = (gate) => {
      const short = gate.id.slice(5);
      const own = structure.starting_point_words?.[short] && map.threats.find((item) => item.id === `Gate B${short.slice(1)}` && gate.next_threats.includes(item.id));
      return own ? own.next_threats : gate.next_threats;
    };
    const marked = [...String(structure.threat_chain).matchAll(/([A-Z][0-9]*)\s*\(starting threat\)/g)].map((found) => `Gate ${found[1]}`);
    const drawn = marked.filter((gate) => map.threats.some((item) => item.id === gate));
    if (!marked.length || special.some(Boolean) || (drawn.length === marked.length && entries.every((gate) => beyond(gate).some((id) => drawn.includes(id))))) {
      return usual;
    }
    const first = [...new Set(entries.flatMap(beyond))];
    const words = first.map((id) => map.threats.find((gate) => gate.id === id)?.description).filter(Boolean).map((text) => text.replace(/\s*\((?:starting|final) threat\)\s*$/i, ""));
    const text = words.join("; or ");
    return text ? text.charAt(0).toUpperCase() + text.slice(1) : usual;
  }

  /**
   * Walk the knowledge base's chain from the chosen starting points to the end, leaving out the
   * gates that do not happen to the audience or belong to another starting point
   * (structure.gates_only_for).
   *
   * :param id: The category ID.
   * :param audience: "individual" or "organization".
   * :param entries: The starting gates, such as ["Gate A1"].
   * :return: [{id, words, next}], in order. A gate with an empty next is a final threat.
   */
  static route(id, audience, entries) {
    const chain = PrescriptionRules.chainLinks(id);
    const limits = KB.categories[id].structure.gates_only_for || {};
    const points = new Map(PrescriptionRules.firstGates(id, audience).map((point) => [`Gate ${point.id}`, point.words]));
    const words = (gate) => points.get(gate) || PrescriptionRules.gateWords(id, gate, audience);
    const open = (gate) => words(gate) && (!limits[gate.slice(5)] || limits[gate.slice(5)].some((entry) => entries.includes(`Gate ${entry}`)));
    const found = new Map();
    const waiting = [...entries];
    while (waiting.length) {
      const gate = waiting.shift();
      if (!found.has(gate)) {
        const next = (chain.get(gate) || []).filter(open);
        found.set(gate, { id: gate, words: words(gate).replace(/\s*\((?:starting|final) threat\)\s*$/i, ""), next });
        waiting.push(...next);
      }
    }
    return [...found.values()].sort((first, second) => first.id.localeCompare(second.id, "en", { numeric: true }));
  }

  /**
   * Where else to look when a category does not serve an audience: the other registered worries that
   * its own note names and that have shields for that audience.
   *
   * :param id: The category ID.
   * :param audience: "individual" or "organization".
   * :return: A sentence for the agent, or "" when the note names none.
   */
  static elsewhere(id, audience) {
    const fits = PrescriptionRules.AUDIENCES[audience] || [];
    const serves = (data) => (data.structure?.audiences || [audience]).includes(audience)
      && Object.values(data.key_shields || {}).flat().some((line) => fits.includes(PrescriptionRules.parseShield(line).actor || audience));
    const words = new Set(String(KB.categories[id]?.note || "").match(/[a-z]+(?:_[a-z]+)*/g) || []);
    const named = [...words].filter((word) => word !== id && Object.hasOwn(KB.categories, word) && serves(KB.categories[word]));
    return named.length ? ` For an ${audience}, the note of ${id} points to ${named.join(", ")}: compare the closest with compare_worries first.` : "";
  }

  /**
   * Build a registered worry's prescription from the knowledge base alone. The agent only chooses;
   * every gate, link, shield and worst case comes from here, so the same choice always gives the
   * same prescription and all of them can be checked without a model.
   *
   * :param choice: {category, audience, subject, protect, starting_points}. No starting points
   *     means the worry names none: all are drawn.
   * :return: {ok: true, map, starting_points} or {ok: false, reason}.
   */
  static assemble(choice) {
    const id = String(choice?.category || "").trim();
    const data = KB.categories[id];
    if (!data) {
      return { ok: false, reason: `"${id}" is not a registered worry. Use an id from website_list_categories, or website_show_prescription for a worry that is not registered.` };
    }
    const audience = choice.audience;
    if (!PrescriptionRules.AUDIENCES[audience]) {
      return { ok: false, reason: 'audience must be "individual" or "organization".' };
    }
    if (data.structure.audiences && !data.structure.audiences.includes(audience)) {
      return { ok: false, reason: `${id} is for ${data.structure.audiences.join(" and ")} only. Check the audience; if it is right, use another category that fits, or "unregistered".${PrescriptionRules.elsewhere(id, audience)}` };
    }
    const points = PrescriptionRules.startingPoints(id, audience);
    const asked = [...new Set((choice.starting_points || []).map((item) => /\bA[0-9]*\b/.exec(String(item))?.[0]).filter(Boolean))];
    const wrong = asked.filter((item) => !points.some((point) => point.id === item));
    if (wrong.length) {
      return { ok: false, reason: `${id} has no starting point ${wrong.join(", ")} for an ${audience}. Choose from: ${points.map((point) => `${point.id} (${point.words.slice(0, 110)})`).join("; ")}.` };
    }
    // When the worry names no cause, only its common causes are drawn: a driver's worry does not
    // get motorcycles and falling trees (structure.default_starts). The page offers the others.
    const chosen = asked.length ? points.filter((point) => asked.includes(point.id)) : PrescriptionRules.usualStarts(id, audience);
    const route = PrescriptionRules.route(id, audience, chosen.map((point) => `Gate ${point.id}`));
    let map = PrescriptionRules.fixSubject({
      category: id,
      audience,
      subject: String(choice.subject || ""),
      protect: String(choice.protect || ""),
      stop_rule: PrescriptionRules.rootCause(id, chosen.length === points.length ? [] : chosen.map((point) => point.id)),
      start_threat: data.structure.start_threat,
      threats: route.map((gate) => ({ id: gate.id, description: gate.words, is_final: !gate.next.length, next_threats: gate.next, shields: [] })),
      worst_cases: route.filter((gate) => !gate.next.length).map((gate) => ({ description: `${gate.words} (via ${gate.id})`, shields: [] })),
    });
    // The visitor is always the subject, whatever the model wrote.
    if (!/^(?:You|Your)\b/.test(map.subject)) {
      map.subject = audience === "organization" ? "Your organization" : "You";
    }
    map = PrescriptionRules.mergeWorstCases(PrescriptionRules.fillMissingShields(map));
    map.start_threat = PrescriptionRules.startingSituation(map);
    const check = PrescriptionRules.check(map);
    return check.ok ? { ok: true, map: PrescriptionRules.fillFromKb(map), starting_points: chosen.map((point) => point.id) } : check;
  }

  /**
   * Take out knowledge-base shields that protect only gates the map does not draw. The check
   * asks for exactly this ("leave this shield out if the worry does not take that route"), and
   * smaller models often keep such a shield after leaving its gate out.
   *
   * :param map: The prescription map.
   * :return: A copy of the map without shields for undrawn gates.
   */
  static dropOffRoute(map) {
    const copy = structuredClone(map);
    if (!KB.categories[copy?.category] || !Array.isArray(copy.threats)) {
      return copy;
    }
    const known = PrescriptionRules.knownShields(copy.category);
    const drawn = new Set(copy.threats.filter(Boolean).map((gate) => String(gate.id || "").trim()));
    const keep = (where) => (shield) => {
      const all = known.get(String(shield?.name ?? "").trim()) || [];
      const match = all.find((item) => PrescriptionRules.shieldTargets(item).some((id) => drawn.has(id))) || all[0];
      if (!match) {
        return true;
      }
      if (PrescriptionRules.otherEntry(copy, match.name)) {
        return false;
      }
      const named = PrescriptionRules.shieldTargets(match).filter((id) => id !== where);
      return !(named.length && !named.some((id) => drawn.has(id)));
    };
    for (const gate of copy.threats) {
      if (gate && Array.isArray(gate.shields)) {
        gate.shields = gate.shields.filter(keep(String(gate.id || "").trim()));
      }
    }
    for (const worst of Array.isArray(copy.worst_cases) ? copy.worst_cases : []) {
      if (worst && Array.isArray(worst.shields)) {
        worst.shields = worst.shields.filter(keep("worst"));
      }
    }
    return copy;
  }

  /**
   * Leave harms that only happen to an organization out of an individual's map, as the check asks:
   * such gates, the gates that only they lead to, and the worst cases that name them or come
   * through them. A gate left with no next gate becomes final.
   *
   * :param map: The prescription map.
   * :return: A copy of the map without organization-only gates when the visitor is an individual.
   */
  static dropOrgOnlyGates(map) {
    const copy = structuredClone(map);
    if (!Array.isArray(copy?.threats)) {
      return copy;
    }
    const gates = copy.threats.filter((gate) => gate && typeof gate === "object");
    // Where the knowledge base words a gate for each audience, use this audience's words; a gate
    // that does not happen to this audience goes.
    const own = KB.categories[copy.category]?.structure?.words_by_audience || {};
    const gone = new Set();
    for (const gate of gates) {
      const words = own[String(gate.id).replace(/^Gate /, "")];
      if (words && copy.audience in words) {
        if (words[copy.audience]) {
          gate.description = words[copy.audience];
        } else {
          gone.add(gate.id);
        }
      } else if (copy.audience === "individual" && PrescriptionRules.ORG_ONLY_HARM.test(String(gate.description || ""))) {
        gone.add(gate.id);
      }
    }
    if (!gone.size) {
      return copy;
    }
    // A gate that only removed gates lead to goes too.
    let changed = true;
    while (changed) {
      changed = false;
      for (const gate of gates) {
        if (gone.has(gate.id) || /^Gate A/.test(String(gate.id))) {
          continue;
        }
        const from = gates.filter((other) => Array.isArray(other.next_threats) && other.next_threats.includes(gate.id));
        if (from.length && from.every((other) => gone.has(other.id))) {
          gone.add(gate.id);
          changed = true;
        }
      }
    }
    copy.threats = copy.threats.filter((gate) => !gone.has(gate?.id));
    for (const gate of copy.threats) {
      if (gate && Array.isArray(gate.next_threats)) {
        gate.next_threats = gate.next_threats.filter((id) => !gone.has(id));
      }
    }
    if (Array.isArray(copy.worst_cases)) {
      copy.worst_cases = copy.worst_cases.filter((worst) => {
        const text = String(worst?.description || "");
        const via = /\(via (Gate [A-Z][0-9]*)\)/.exec(text);
        return !(copy.audience === "individual" && PrescriptionRules.ORG_ONLY_HARM.test(text)) && !(via && gone.has(via[1]));
      });
    }
    return copy;
  }

  /**
   * Take out shields the knowledge base or the shield catalogue gives to the other audience
   * (individual insurance on an organization's map, say). The check asks to leave them out, and
   * smaller models often copy every shield of a gate.
   *
   * :param map: The prescription map.
   * :return: A copy of the map without shields for the other audience.
   */
  static dropOtherAudience(map) {
    const copy = structuredClone(map);
    const fits = PrescriptionRules.AUDIENCES[copy?.audience];
    if (!fits) {
      return copy;
    }
    const known = KB.categories[copy.category] ? PrescriptionRules.knownShields(copy.category) : new Map();
    const fitsShield = (shield) => {
      const name = String(shield?.name ?? "").trim();
      const actor = known.get(name)?.[0]?.actor ?? CATALOGUE.shields.find((item) => item.name === name)?.actor;
      return !actor || fits.includes(actor);
    };
    const lists = (Array.isArray(copy.threats) ? copy.threats : []).concat(Array.isArray(copy.worst_cases) ? copy.worst_cases : []);
    for (const item of lists) {
      if (item && Array.isArray(item.shields)) {
        item.shields = item.shields.filter(fitsShield);
      }
    }
    return copy;
  }

  /**
   * Whether a short text holds the brackets of a broken tool call, which no visitor's words need.
   *
   * :param text: The text.
   * :return: True if it does.
   */
  static isBroken(text) {
    return typeof text === "string" && PrescriptionRules.BRACKETS.test(text);
  }

  /**
   * Mend a subject a smaller model left empty or garbled (":", say), or wrote from the visitor's
   * side ("My company", "Our school"). An empty one becomes "You" or "Your organization" by the
   * audience; "My"/"Our" becomes "Your". Any other subject is left for the check. What to protect
   * is written as the visitor's too: "their"/"my"/"our" at its start becomes "Your".
   *
   * :param map: The prescription map.
   * :return: A copy of the map with the subject mended where that is safe.
   */
  static fixSubject(map) {
    const copy = structuredClone(map);
    if (!copy || typeof copy !== "object") {
      return copy;
    }
    // A smaller model sometimes starts a field with stray markup or a mark from another script
    // ("/></p>Your pharmacy", "।Your stores"): drop what comes before the first letter or digit.
    for (const field of ["subject", "protect", "stop_rule", "start_threat"]) {
      if (typeof copy[field] === "string") {
        copy[field] = copy[field].replace(/<\/?[a-z][^>]*>/gi, "").replace(/^[^\p{L}\p{N}("'“‘]+/u, "");
      }
    }
    // Or it runs on into the next part of its own call ("You」}],"): keep what comes before the bracket.
    for (const field of ["subject", "protect"]) {
      if (PrescriptionRules.isBroken(copy[field])) {
        copy[field] = copy[field].split(PrescriptionRules.BRACKETS)[0].replace(/["'“”,:;\s]+$/u, "");
      }
    }
    // "Gate A: your home is chosen" in the starting situation repeats the gate's label: keep the words.
    if (typeof copy.start_threat === "string") {
      copy.start_threat = copy.start_threat.replace(/^\s*(?:[Gg]ate\s+)?[A-Z][0-9]*\s*[:：]\s*/, "");
    }
    // An empty root cause or starting situation of a registered worry is the knowledge base's own.
    const structure = KB.categories[copy.category]?.structure;
    for (const field of ["stop_rule", "start_threat"]) {
      if (structure?.[field] && !String(copy[field] ?? "").trim()) {
        copy[field] = structure[field];
      }
    }
    if (!String(copy.protect ?? "").trim()) {
      copy.protect = copy.audience === "organization" ? "Your people, operations and trust" : "Your safety, money and daily life";
    }
    // What to protect is the visitor's, like the subject: "their systems and data" becomes
    // "Your systems and data", and "her savings" for "Your mother" becomes "Your mother's savings".
    if (typeof copy.protect === "string") {
      const who = String(copy.subject ?? "").trim();
      const owner = /^Your\s+\S/.test(who) && copy.audience !== "organization" ? `${who}'s ` : "Your ";
      copy.protect = copy.protect.trim()
        .replace(/^(?:my|our|your)\s+/i, "Your ")
        .replace(/^(?:their|his|her)\s+/i, owner);
    }
    const subject = String(copy.subject ?? "").trim();
    if (!/\p{L}/u.test(subject)) {
      copy.subject = copy.audience === "organization" ? "Your organization" : "You";
    } else if (/^(?:My|Our)\s+\S/i.test(subject)) {
      copy.subject = subject.replace(/^(?:My|Our)\s+/i, "Your ");
    }
    return copy;
  }

  /**
   * Merge worst cases that the check would call duplicates: the same shields and the same gate.
   * The first one's description is kept; for a registered worry fillFromKb titles it later from
   * the final gate's words.
   *
   * :param map: The prescription map.
   * :return: A copy of the map with duplicate worst cases merged.
   */
  static mergeWorstCases(map) {
    const copy = structuredClone(map);
    if (!Array.isArray(copy?.worst_cases)) {
      return copy;
    }
    const shieldSet = (item) => (item?.shields || []).map((shield) => String(shield?.name || "").trim()).sort().join("|");
    const gatesIn = (text) => [...String(text || "").matchAll(/Gate [A-Z][0-9]*/g)].map((found) => found[0]).sort().join("|");
    const kept = [];
    for (const item of copy.worst_cases) {
      const same = kept.find((other) => shieldSet(item) && shieldSet(item) === shieldSet(other) && gatesIn(item?.description) === gatesIn(other?.description));
      if (!same) {
        kept.push(item);
      }
    }
    copy.worst_cases = kept;
    return copy;
  }

  /**
   * Give a knowledge-base shield the knowledge base's exact summary, and restore one whose name a
   * smaller model changed only in punctuation, spaces or capitals ("e.g.," for "e.g."), or lengthened with its own words in brackets, such as
   * "Endpoint protection platform (EPP, ...) (detection of malware before execution)". The
   * knowledge-base name is taken (for brackets, the longest one the name starts with, followed by
   * " ("), with the knowledge base's summary for that place when it has one. nameKey gives a name
   * with only its letters and digits, in lower case.
   *
   * :param map: The prescription map.
   * :return: A copy of the map with such names put back.
   */
  static nameKey(name) {
    return String(name || "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  }

  // A looser key that also drops short linking words ("home and work" for "home and at work").
  static STOP_WORDS = new Set(["a", "an", "the", "at", "of", "and", "or", "to", "in", "on", "for", "with", "by", "from", "as", "is", "are", "be"]);

  static looseKey(name) {
    return String(name || "").toLowerCase().split(/[^\p{L}\p{N}]+/u).filter((word) => word && !PrescriptionRules.STOP_WORDS.has(word)).join(" ");
  }

  static restoreKbNames(map) {
    const copy = structuredClone(map);
    let known;
    if (KB.categories[copy?.category]) {
      known = PrescriptionRules.knownShields(copy.category);
    } else if (copy?.category === PrescriptionRules.UNREGISTERED) {
      // An unregistered worry copies its shields from the shield catalogue.
      known = new Map(CATALOGUE.shields.map((item) => [item.name, [{ ...item, at: "catalogue" }]]));
    } else {
      return copy;
    }
    const names = [...known.keys()].sort((a, b) => b.length - a.length);
    const byKey = new Map(names.map((item) => [PrescriptionRules.nameKey(item), item]));
    const byLooseKey = new Map(names.map((item) => [PrescriptionRules.looseKey(item), item]));
    const mend = (where) => (shield) => {
      const name = String(shield?.name ?? "").trim();
      if (!name) {
        return shield;
      }
      if (known.has(name)) {
        // A knowledge-base shield always carries the knowledge base's summary: the model may only
        // copy it, so a reworded one gets the exact words back (from the copy at this place).
        const copies = known.get(name);
        const match = copies.find((item) => item.at === where) || copies[0];
        // The type is the knowledge base's (or the catalogue's) too: a smaller model may call a
        // detection shield "defense".
        const typed = shield.type && match.type && !copies.some((item) => !item.type || item.type === shield.type) ? { ...shield, type: match.type } : shield;
        // Catalogue shields have no summary of their own: keep the model's.
        if (copies.some((item) => item.summary === shield.summary) || typeof copies[0].summary !== "string") {
          return typed;
        }
        return { ...typed, summary: match.summary };
      }
      // A name that only drops the knowledge base's last bracket, such as "(Gate E)", is matched
      // when exactly one knowledge-base name continues it.
      const longer = names.filter((item) => item.startsWith(`${name} (`));
      const base = byKey.get(PrescriptionRules.nameKey(name)) || byLooseKey.get(PrescriptionRules.looseKey(name))
        || names.find((item) => name.startsWith(`${item} (`)) || (longer.length === 1 ? longer[0] : undefined);
      if (!base) {
        return shield;
      }
      const copies = known.get(base);
      const match = copies.find((item) => item.at === where) || copies[0];
      const type = shield.type && match.type && !copies.some((item) => !item.type || item.type === shield.type) ? match.type : shield.type;
      return typeof match.summary === "string" ? { ...shield, name: base, type, summary: match.summary } : { ...shield, name: base, type };
    };
    for (const gate of Array.isArray(copy.threats) ? copy.threats : []) {
      if (gate && Array.isArray(gate.shields)) {
        gate.shields = gate.shields.map(mend(String(gate.id || "").trim()));
      }
    }
    for (const worst of Array.isArray(copy.worst_cases) ? copy.worst_cases : []) {
      if (worst && Array.isArray(worst.shields)) {
        worst.shields = worst.shields.map(mend("worst"));
      }
    }
    return copy;
  }

  /**
   * Add the knowledge-base shields a smaller model left out, by the same test the check uses: a
   * shield for this audience whose gates the map draws belongs at its gate (when drawn) or under
   * the worst cases (the one after its via gate, else the first; one is made from the final gate
   * when none is drawn). Shields are copied with the knowledge base's name, summary, type and actor.
   *
   * :param map: The prescription map.
   * :return: A copy of the map with missing knowledge-base shields added.
   */
  static fillMissingShields(map) {
    const copy = structuredClone(map);
    const fits = PrescriptionRules.AUDIENCES[copy?.audience];
    if (!KB.categories[copy?.category] || !fits || !Array.isArray(copy.threats)) {
      return copy;
    }
    const known = PrescriptionRules.knownShields(copy.category);
    const drawn = new Map(copy.threats.filter(Boolean).map((gate) => [String(gate.id || "").trim(), gate]));
    const offRoute = (match) => {
      const targets = PrescriptionRules.shieldTargets(match);
      return targets.length > 0 && !targets.some((id) => drawn.has(id));
    };
    const named = (list, name) => (list || []).some((shield) => String(shield?.name ?? "").trim() === name);
    const asShield = (match) => ({ name: match.name, summary: match.summary, ...(match.type ? { type: match.type } : {}), ...(match.actor ? { actor: match.actor } : {}) });
    if (!Array.isArray(copy.worst_cases)) {
      copy.worst_cases = [];
    }
    for (const [name, matches] of known) {
      if (matches[0].actor && !fits.includes(matches[0].actor)) {
        continue;
      }
      if (matches.every((item) => offRoute(item)) || PrescriptionRules.otherEntry(map, name)) {
        continue;
      }
      // The same shield may sit at two entry gates: add it at the first one the map draws, once.
      const home = (matches.find((item) => item.at === "worst" || drawn.has(item.at)) || matches[0]).at;
      if (home !== "worst") {
        const gate = drawn.get(home);
        if (gate && !matches.some((item) => named(drawn.get(item.at)?.shields, name))) {
          gate.shields = [...(Array.isArray(gate.shields) ? gate.shields : []), asShield(matches[0])];
        }
        continue;
      }
      // A worst-case shield the knowledge base files under several worst cases with the same name
      // (a refund law after the link and again after the attachment) is added under each one drawn.
      const viaOf = (item) => String(item.via || "").match(/Gate [A-Z][0-9]*/)?.[0] || "";
      const worst = matches.filter((item) => item.at === "worst");
      const vias = [...new Set(worst.map(viaOf))];
      if (vias.length <= 1 && copy.worst_cases.some((item) => named(item?.shields, name))) {
        continue;
      }
      for (const via of vias) {
        if (vias.length > 1 && via && !drawn.has(via)) {
          continue;
        }
        const match = worst.find((item) => viaOf(item) === via) || matches[0];
        let target = via && copy.worst_cases.find((item) => String(item?.description || "").includes(`(via ${via})`));
        // A shield the knowledge base files under one drawn final gate belongs to that gate's own
        // worst case, not to another one.
        const viaGate = via && drawn.get(via);
        const viaIsFinal = viaGate && (viaGate.is_final === true || !(viaGate.next_threats || []).length);
        if (!target && !(viaIsFinal && copy.worst_cases.some((item) => /\(via Gate /.test(String(item?.description || ""))))) {
          target = copy.worst_cases[0];
        }
        if (!target) {
          const final = (viaIsFinal && viaGate) || (via && drawn.get(via)) || copy.threats.find((gate) => gate && (gate.is_final === true || !(gate.next_threats || []).length));
          if (!final) {
            continue;
          }
          target = { description: `${String(final.description || final.id).trim()} (via ${String(final.id).trim()})`, shields: [] };
          copy.worst_cases.push(target);
        }
        if (!named(target.shields, name)) {
          target.shields = [...(Array.isArray(target.shields) ? target.shields : []), asShield(match)];
        }
      }
    }
    return copy;
  }

  /**
   * Take out shields that a registered worry cannot have: neither a knowledge-base shield of the
   * category nor a shield-catalogue shield (by name). The check refuses them every time;
   * fillMissingShields then adds the knowledge base's own shields. Run after restoreKbNames.
   *
   * :param map: The prescription map.
   * :return: A copy of the map without unknown shields.
   */
  static dropUnknownShields(map) {
    const copy = structuredClone(map);
    if (!KB.categories[copy?.category]) {
      return copy;
    }
    const known = PrescriptionRules.knownShields(copy.category);
    const listed = new Set(CATALOGUE.shields.map((item) => item.name));
    const lists = (Array.isArray(copy.threats) ? copy.threats : []).concat(Array.isArray(copy.worst_cases) ? copy.worst_cases : []);
    for (const item of lists) {
      if (item && Array.isArray(item.shields)) {
        item.shields = item.shields.filter((shield) => {
          const name = String(shield?.name ?? "").trim();
          return known.has(name) || (shield?.catalogue === true && listed.has(name));
        });
      }
    }
    return copy;
  }

  /**
   * Remove the ways of naming one harm by its range of severity ("killed or seriously injured",
   * "death or lasting disability"), which the knowledge base itself uses, so the "or" rule only
   * catches two different outcomes joined together.
   *
   * :param text: A worst case's description.
   * :return: The text without such phrases.
   */
  static withoutSeverityRange(text) {
    const harm = "(?:killed|kill|die|dies|died|dead|death|deaths|fatal|fatally|drown|drowns|drowned|injured|injury|injuries|hurt|harmed|harm|disabled|disability|maimed|poisoned|sick|ill)";
    const degree = "(?:(?:seriously|severely|critically|badly|permanently|fatally|lasting|serious|severe|critical|permanent|long-term|lifelong)\\s+)?";
    return String(text || "").replace(new RegExp(`\\b${degree}${harm}\\s+or\\s+${degree}${harm}\\b`, "gi"), "");
  }

  /**
   * Write gate IDs the way the check expects: "A1", "gate a1" or "Gate-A1" become "Gate A1", in
   * gate IDs, links and the "(via ...)" of worst cases.
   *
   * :param map: The prescription map.
   * :return: A copy of the map with gate IDs mended.
   */
  static fixGateIds(map) {
    const copy = structuredClone(map);
    const mend = (value) => {
      const found = /^\s*(?:gate[\s\-_]*)?([a-z])\s*([0-9]*)\s*$/i.exec(String(value ?? ""));
      return found ? `Gate ${found[1].toUpperCase()}${found[2]}` : value;
    };
    for (const gate of Array.isArray(copy?.threats) ? copy.threats : []) {
      if (!gate) {
        continue;
      }
      gate.id = mend(gate.id);
      if (Array.isArray(gate.next_threats)) {
        gate.next_threats = gate.next_threats.map(mend);
      }
    }
    for (const worst of Array.isArray(copy?.worst_cases) ? copy.worst_cases : []) {
      if (worst && typeof worst.description === "string") {
        worst.description = worst.description.replace(/\(via\s+(?:gate[\s\-_]*)?([a-z])([0-9]*)\)/gi, (all, letter, number) => `(via Gate ${letter.toUpperCase()}${number})`);
      }
    }
    return copy;
  }

  /**
   * Add the entry gates a map left out. When no A gate is drawn, the knowledge base's A gates that
   * lead to a drawn gate (by the threat chain or the entry routes) are added, with the knowledge
   * base's own words for them; linkFromKb then links them.
   *
   * :param map: The prescription map.
   * :return: A copy of the map with its entry gates.
   */
  static addEntryGates(map) {
    const copy = structuredClone(map);
    const data = KB.categories[copy?.category];
    if (!data || !Array.isArray(copy.threats)) {
      return copy;
    }
    const ids = copy.threats.filter(Boolean).map((gate) => String(gate.id || "").trim());
    const chain = PrescriptionRules.chainLinks(copy.category);
    const isEntry = (id) => PrescriptionRules.parseId(id)?.letter === "A";
    // Some entry gates may be drawn and others left out: a gate that only undrawn A gates lead to
    // would have no starting point.
    const orphans = new Set(ids.filter((id) => {
      const before = [...(chain || [])].filter(([, next]) => next.includes(id)).map(([from]) => from);
      return !isEntry(id) && before.length && before.every((from) => isEntry(from) && !ids.includes(from))
        && !copy.threats.some((gate) => (gate?.next_threats || []).some((next) => String(next).trim() === id));
    }));
    const someDrawn = ids.some(isEntry);
    if (someDrawn && !orphans.size) {
      return copy;
    }
    const words = new Map();
    for (const key of Object.keys(data.key_shields || {})) {
      const [id, ...rest] = key.split(":");
      words.set(id.trim(), rest.join(":").trim());
    }
    const leadsTo = new Map();
    for (const route of data.entry_routes || []) {
      const [head, ...tail] = String(route).split(/→|->/);
      const found = /^\s*([A-Z][0-9]*)\s*:\s*(.*)$/.exec(head);
      if (!found) {
        continue;
      }
      const id = `Gate ${found[1]}`;
      if (!words.has(id)) {
        words.set(id, found[2].trim());
      }
      leadsTo.set(id, [...tail.join(" ").replace(/\([^)]*\)/g, "").matchAll(/\b([A-Z][0-9]*)\b/g)].map((item) => `Gate ${item[1]}`));
    }
    for (const [id, next] of chain || []) {
      if (PrescriptionRules.parseId(id)?.letter === "A" && !leadsTo.has(id)) {
        leadsTo.set(id, next);
      }
    }
    // An entry route that names no next gate is linked by level.
    let added = [...leadsTo].filter(([id, next]) => words.get(id) && (!next.length || next.some((target) => ids.includes(target))));
    if (someDrawn) {
      added = added.filter(([id]) => !ids.includes(id) && chain.get(id)?.some((target) => orphans.has(target)));
    } else if (!leadsTo.size) {
      // Without a chain or entry routes, every A gate the knowledge base names is added and linked
      // by level.
      added = [...words.keys()].filter((id) => PrescriptionRules.parseId(id)?.letter === "A").map((id) => [id, []]);
    }
    const own = data.structure?.words_by_audience || {};
    const forAudience = (id) => {
      const listed = own[id.replace(/^Gate /, "")];
      return listed && copy.audience in listed ? listed[copy.audience] : words.get(id);
    };
    added = added.filter(([id]) => forAudience(id));
    copy.threats = added.map(([id]) => ({ id, description: forAudience(id), next_threats: [], shields: [] })).concat(copy.threats);
    return copy;
  }

  /**
   * The knowledge base's words for a gate of a registered worry, for one audience.
   *
   * :param id: The category ID.
   * :param gate: The gate ID, such as "Gate G1".
   * :param audience: "individual" or "organization".
   * :return: The words, or "" when the gate does not happen to this audience.
   */
  static gateWords(id, gate, audience) {
    const data = KB.categories[id];
    const key = Object.keys(data?.key_shields || {}).find((item) => item.split(":")[0].trim() === gate);
    const short = gate.replace(/^Gate /, "");
    const own = data?.structure?.words_by_audience?.[short];
    if (own && audience in own) {
      return own[audience] || "";
    }
    const listed = data?.structure?.gates_without_shields?.[short];
    const words = key ? key.slice(key.indexOf(":") + 1).trim() : typeof listed === "object" ? listed?.[audience] : listed;
    return !words || (audience === "individual" && PrescriptionRules.ORG_ONLY_HARM.test(words)) ? "" : words;
  }

  /**
   * Give a gate whose ID the knowledge base does not have ("Gate A" where it has A1 to A3) the ID of
   * the gate at that level whose words are closest. Links follow. An ID is left as it is when no
   * gate shares two words with it or the closest one is drawn already.
   *
   * :param map: The prescription map.
   * :return: A copy of the map with the knowledge base's gate IDs.
   */
  static knownGateIds(map) {
    const copy = structuredClone(map);
    const chain = KB.categories[copy?.category] ? PrescriptionRules.chainLinks(copy.category) : null;
    if (!chain || !Array.isArray(copy.threats)) {
      return copy;
    }
    const routes = new Map((KB.categories[copy.category].entry_routes || []).map((route) => {
      const found = /^\s*([A-Z][0-9]*)\s*:\s*(.*?)(?:→|->|$)/.exec(String(route));
      return found ? [`Gate ${found[1]}`, found[2]] : ["", ""];
    }));
    const words = (text) => new Set(String(text || "").toLowerCase().match(/[a-z]{4,}/g) || []);
    const drawn = new Set(copy.threats.filter(Boolean).map((gate) => String(gate.id || "").trim()));
    const renamed = new Map();
    for (const gate of copy.threats) {
      const id = String(gate?.id || "").trim();
      if (!PrescriptionRules.GATE_ID.test(id) || chain.has(id)) {
        continue;
      }
      const own = words(gate.description);
      const scored = [...chain.keys()].filter((item) => item[5] === id[5] && !drawn.has(item)).map((item) => {
        const text = PrescriptionRules.gateWords(copy.category, item, copy.audience) || routes.get(item);
        return [item, [...words(text)].filter((word) => own.has(word)).length];
      }).sort((first, second) => second[1] - first[1]);
      if (scored.length && scored[0][1] >= 2) {
        renamed.set(id, scored[0][0]);
        drawn.add(scored[0][0]);
        gate.id = scored[0][0];
      }
    }
    if (renamed.size) {
      const swap = (text) => String(text || "").replace(/Gate [A-Z][0-9]*/g, (id) => renamed.get(id) || id);
      for (const gate of copy.threats) {
        if (Array.isArray(gate?.next_threats)) {
          gate.next_threats = gate.next_threats.map(swap);
        }
      }
      for (const worst of Array.isArray(copy.worst_cases) ? copy.worst_cases : []) {
        if (worst) {
          worst.description = swap(worst.description);
        }
      }
    }
    return copy;
  }

  /**
   * Find where a registered worry's map stops before the knowledge base's chain ends: a gate that
   * leads to no drawn gate, though the chain leads on and the next gates happen to the audience.
   *
   * :param map: The prescription map.
   * :param added: IDs of gates completeChain added itself; these lead to every next gate, since
   *     nobody chose only some of the branches.
   * :return: [{gate, next: [{id, words}]}], empty when the map reaches the end.
   */
  static unfinished(map, added = new Set()) {
    const chain = KB.categories[map?.category] ? PrescriptionRules.chainLinks(map.category) : null;
    if (!chain || !Array.isArray(map.threats)) {
      return [];
    }
    const finals = new Set((KB.categories[map.category].structure.final_gates || []).map((id) => `Gate ${id}`));
    const drawn = new Set(map.threats.filter(Boolean).map((gate) => String(gate.id || "").trim()));
    const found = [];
    for (const gate of map.threats) {
      const id = String(gate?.id || "").trim();
      const after = chain.get(id) || [];
      const goesOn = after.some((next) => drawn.has(next)) || (gate?.next_threats || []).some((next) => drawn.has(String(next).trim()));
      const whole = added.has(id) && after.some((item) => !drawn.has(item) && PrescriptionRules.gateWords(map.category, item, map.audience));
      if (finals.has(id) || (goesOn && !whole)) {
        continue;
      }
      const next = after.map((item) => ({ id: item, words: PrescriptionRules.gateWords(map.category, item, map.audience) })).filter((item) => item.words);
      if (next.length) {
        found.push({ gate: id, next });
      }
    }
    return found;
  }

  /**
   * Carry a registered worry's map on to the end of the knowledge base's chain. A smaller model
   * sometimes stops a gate or two early; the shields of the missing gates and worst cases were then
   * dropped as off the route, and the map passed with empty worst cases. The gates are added with
   * the knowledge base's own words, and each final gate gets its worst case; fillMissingShields
   * then adds the shields.
   *
   * :param map: The prescription map.
   * :return: A copy of the map that reaches its final gates.
   */
  static completeChain(map) {
    const copy = structuredClone(map);
    const stopped = new Set();
    const added = new Set();
    const chain = KB.categories[copy?.category] ? PrescriptionRules.chainLinks(copy.category) : null;
    if (chain && Array.isArray(copy.threats)) {
      const ids = () => copy.threats.filter(Boolean).map((gate) => String(gate.id || "").trim());
      for (const gate of copy.threats) {
        // A final gate of the knowledge base leads nowhere, whatever the model wrote.
        if (gate && chain.has(String(gate.id).trim()) && !chain.get(String(gate.id).trim()).length) {
          gate.next_threats = [];
          gate.is_final = true;
        }
      }
      // A gate that only undrawn gates lead to gets the one before it (D drawn without C2).
      for (let again = true; again;) {
        again = false;
        for (const id of ids()) {
          const before = [...chain].filter(([, next]) => next.includes(id)).map(([from]) => from);
          if (id[5] === "A" || !before.length || before.some((from) => ids().includes(from)) || before.every((from) => from[5] === "A")) {
            continue;
          }
          const from = before.find((item) => PrescriptionRules.gateWords(copy.category, item, copy.audience));
          if (from) {
            copy.threats.push({ id: from, description: PrescriptionRules.gateWords(copy.category, from, copy.audience), next_threats: [id], shields: [], is_final: false });
            again = true;
          }
        }
      }
      // Losing the home is a second end beside loss of life. A model that draws one end only would
      // lose the insurance with the other.
      for (const short of KB.categories[copy.category].structure.always_draw || []) {
        const id = `Gate ${short}`;
        const before = copy.threats.filter((gate) => gate && (chain.get(String(gate.id).trim()) || []).includes(id));
        const text = PrescriptionRules.gateWords(copy.category, id, copy.audience);
        if (!ids().includes(id) && before.length && text) {
          for (const gate of before) {
            gate.next_threats = [...(Array.isArray(gate.next_threats) ? gate.next_threats : []), id];
            gate.is_final = false;
          }
          copy.threats.push({ id, description: text, next_threats: [], shields: [], is_final: true });
          added.add(id);
        }
      }
      copy.threats.sort((first, second) => String(first?.id).localeCompare(String(second?.id), "en", { numeric: true }));
    }
    for (let gaps = PrescriptionRules.unfinished(copy, added); gaps.length; gaps = PrescriptionRules.unfinished(copy, added)) {
      for (const gap of gaps) {
        const gate = copy.threats.find((item) => String(item?.id || "").trim() === gap.gate);
        gate.next_threats = gap.next.map((item) => item.id);
        gate.is_final = false;
        stopped.add(gap.gate);
        for (const item of gap.next) {
          if (!copy.threats.some((other) => String(other?.id || "").trim() === item.id)) {
            copy.threats.push({ id: item.id, description: item.words, next_threats: [], shields: [] });
            added.add(item.id);
          }
        }
      }
    }
    if (!added.size) {
      return copy;
    }
    const plain = (text) => String(text || "").toLowerCase().replace(/\(via [^)]*\)/g, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
    // An added gate may lead to a gate that was drawn already; linkFromKb links those afterwards.
    const here = new Set(copy.threats.filter(Boolean).map((gate) => String(gate.id || "").trim()));
    const ends = copy.threats.filter((gate) => added.has(gate?.id) && !gate.next_threats.length && !(chain?.get(gate.id) || []).some((id) => here.has(id)));
    const extra = [];
    const kept = [];
    for (const worst of (Array.isArray(copy.worst_cases) ? copy.worst_cases : []).filter(Boolean)) {
      const named = [...String(worst.description || "").matchAll(/Gate [A-Z][0-9]*/g)].map((found) => found[0]);
      const same = ends.find((gate) => plain(gate.description) === plain(worst.description));
      if (same) {
        worst.description = `${same.description} (via ${same.id})`;
        kept.push(worst);
      } else if (named.length && !named.some((id) => stopped.has(id))) {
        kept.push(worst);
      } else {
        // It describes the gate the map stopped at, which is no longer the end.
        extra.push(...(Array.isArray(worst.shields) ? worst.shields : []));
      }
    }
    for (const gate of ends) {
      if (!kept.some((worst) => String(worst.description || "").includes(`(via ${gate.id})`))) {
        kept.push({ description: `${gate.description} (via ${gate.id})`, shields: [] });
      }
    }
    // Knowledge-base shields come back at their own place; keep the others (from the catalogue).
    const known = PrescriptionRules.knownShields(copy.category);
    kept[0].shields = [...(Array.isArray(kept[0].shields) ? kept[0].shields : []), ...extra.filter((shield) => shield?.name && !known.has(String(shield.name).trim()))];
    copy.worst_cases = kept;
    return copy;
  }

  /**
   * The gate whose threat a shield says it stops, or the gate it is listed at when it names none.
   */
  static stopsAt(shield, gate) {
    return /breaks the chain to (Gate [A-Z][0-9]*)/.exec(String(shield?.summary || ""))?.[1] || String(gate?.id || "");
  }

  /**
   * Whether a gate is on the same level as the earlier ones and is none of them, such as Gate C2 beside Gate C1.
   */
  static sideBySide(target, earlier) {
    const letter = PrescriptionRules.parseId(target)?.letter;
    return Boolean(letter) && earlier.every((id) => id !== target && PrescriptionRules.parseId(id)?.letter === letter);
  }

  /**
   * Keep only the first copy of a shield that a map puts at several gates under the same name. The
   * check refuses a repeated name; the knowledge base never repeats one, so a repeat is the
   * model's. Run after placeShieldsFromKb, which puts knowledge-base shields at their own gate.
   *
   * In a draft for an unregistered worry, one shield may protect gates side by side (struck, killed).
   *
   * :param map: The prescription map.
   * :return: A copy of the map without repeated shield names across gates.
   */
  static dedupeShields(map) {
    const copy = structuredClone(map);
    const seen = new Map();
    for (const gate of Array.isArray(copy?.threats) ? copy.threats : []) {
      if (gate && Array.isArray(gate.shields)) {
        gate.shields = gate.shields.filter((shield) => {
          const name = String(shield?.name ?? "").trim();
          const earlier = seen.get(name) || [];
          const target = PrescriptionRules.stopsAt(shield, gate);
          if (earlier.length && !(copy.category === PrescriptionRules.UNREGISTERED && PrescriptionRules.sideBySide(target, earlier))) {
            return false;
          }
          seen.set(name, [...earlier, target]);
          return true;
        });
      }
    }
    return copy;
  }

  /**
   * Read a category's threat chain, such as "A1 / A2 → B → C1 → D1 / C2 → D2; A3 → C2", into links.
   * A slash between gates of one level lists alternatives; a slash before a gate of another level
   * starts a new path, which comes from the last gate group one level before it.
   *
   * :param id: The category ID.
   * :return: A Map from gate ID to the gate IDs it leads to, or null when the chain is missing or
   *     leaves out a gate that has shields.
   */
  static chainLinks(id) {
    const data = KB.categories[id];
    const chain = String(data?.structure?.threat_chain || "");
    if (!chain) {
      return null;
    }
    const links = new Map();
    const level = (gate) => gate.charCodeAt(0);
    for (const part of chain.replace(/\([^)]*\)/g, "").split(";")) {
      const done = [];
      let previous = null;
      for (const chunk of part.split(/→|->/)) {
        const ids = chunk.split("/").map((piece) => (/\b([A-J][0-9]*)\b/.exec(piece) || [])[1]).filter(Boolean);
        let group = [];
        let first = true;
        const close = () => {
          if (!group.length) {
            return;
          }
          const from = first ? previous : [...done].reverse().find((item) => level(item[0]) === level(group[0]) - 1) || null;
          for (const gate of group) {
            if (!links.has(gate)) {
              links.set(gate, []);
            }
            for (const source of from || []) {
              if (!links.has(source)) {
                links.set(source, []);
              }
              if (!links.get(source).includes(gate)) {
                links.get(source).push(gate);
              }
            }
          }
          done.push(group);
          previous = group;
          first = false;
          group = [];
        };
        for (const gate of ids) {
          if (group.length && gate[0] !== group[0][0]) {
            close();
          }
          group.push(gate);
        }
        close();
      }
    }
    const kbGates = Object.keys(data.key_shields || {}).map((gate) => gate.split(":")[0].replace(/^Gate /, ""));
    const named = [...links.keys()];
    if (kbGates.some((gate) => !links.has(gate))) {
      return null;
    }
    // "C1 / C2 → D" reads as if both led to D. A gate the knowledge base lists as final leads nowhere.
    for (const gate of data.structure.final_gates || []) {
      if (links.has(gate)) {
        links.set(gate, []);
      }
    }
    return new Map(named.map((gate) => [`Gate ${gate}`, links.get(gate).map((next) => `Gate ${next}`)]));
  }

  /**
   * The drawn gates one level after a gate: the nearest later level the map draws (a chain may
   * skip a level, as earthquake_shaking's B3 → D does).
   *
   * :param id: The gate ID.
   * :param ids: The IDs of the map's gates.
   * :return: The IDs of the gates that follow it.
   */
  static nextLevel(id, ids) {
    const own = PrescriptionRules.parseId(id);
    if (!own) {
      return [];
    }
    const levels = ids.map((target) => PrescriptionRules.parseId(target)?.letter.charCodeAt(0)).filter((code) => code > own.letter.charCodeAt(0));
    const nearest = levels.length ? Math.min(...levels) : -1;
    const later = ids.filter((target) => PrescriptionRules.parseId(target)?.letter.charCodeAt(0) === nearest);
    // A later gate with its own number follows the gate with that number; a later gate whose
    // number no gate at this level has follows every gate at this level.
    const numbers = ids.map((other) => PrescriptionRules.parseId(other)).filter((other) => other && other.letter === own.letter).map((other) => other.number);
    const same = later.filter((target) => {
      const number = PrescriptionRules.parseId(target).number;
      return number === own.number || !numbers.includes(number);
    });
    return same.length ? same : later;
  }

  /**
   * Whether a registered worry is asked for an animal only (a cat, a dog, bees), not for people.
   * Only animal_disease is about animals; the other categories' gates speak of people.
   *
   * :param choice: {category, subject, protect}.
   * :return: true when the subject or what to protect is an animal and names no person or home.
   */
  static animalOnly(choice) {
    if (["animal_disease", "lost_pet", "dog_bite"].includes(choice?.category)) {
      return false;
    }
    const words = `${choice?.subject || ""} ${choice?.protect || ""}`;
    const animal = /\b(?:pets?|dogs?|pupp(?:y|ies)|cats?|kittens?|horses?|birds?|parrots?|fish|hamsters?|rabbits?|tortoises?|turtles?|bees?|hives?|colon(?:y|ies) of bees|livestock|cattle|cows?|sheep|goats?|pigs?|chickens?|hens?)\b/i;
    const people = /\b(?:family|children|child|kids?|people|person|staff|visitors?|customers?|home|house|flat|apartment|savings|money)\b/i;
    return animal.test(words) && !people.test(words);
  }

  /**
   * Shields that stand ready beforehand and keep the threat of their own gate from happening: a
   * fence, an enclosure, an exclusion zone, a backup, a spare. They are deterrence. A safety net and
   * a fire barrier work after the fall or the fire, so they are not among them.
   */
  static SET_BEFORE = /\b(?:(?<!fire )(?<!fire-rated )barriers?|fences?|fencing|enclosures?|cages?|bird[- ]netting|(?<!safety )netting|exclusion zones?|perimeters?|handrails?|guard ?rails?|back-?ups?|spares?|redundan\w*|standby|second(?:ary)?)\b/i;

  /**
   * Infer the method's type of a shield from its words, for a draft whose model gave none.
   * Recovery, detection and defense are looked for first, by the words that mark them;
   * deterrence by words for keeping the threat from happening. No match gives "".
   *
   * :param text: The shield's name and summary.
   * :return: "recovery", "detection", "defense", "deterrence" or "".
   */
  static inferType(text) {
    const words = String(text || "").toLowerCase();
    const kinds = [
      ["recovery", /\b(insurance|insured|compensat\w*|refund\w*|reimburs\w*|recover\w*|restor\w* (?:from|after|the original|what|lost|data|files|service|access|operations)|reunit\w*|microchip\w*|claim\w*)\b/],
      ["detection", /\b(alert\w*|alarm\w*|notif\w*|detect\w*|monitor\w*|sensor\w*|track\w*|gps|camera\w*|warn\w*)\b/],
      ["deterrence", PrescriptionRules.SET_BEFORE],
      ["defense", /\b(barrier\w*|fenc\w*|lock\w*|guard\w*|screen\w*|net\w*|enclos\w*|reinforc\w*|confine\w*|wall\w*|cage\w*|cover\w*|shelter\w*|bolt\w*|soft\w*|cushion\w*|absorb\w*|padd\w*|mat|mats|insulat\w*|buffer\w*|dampen\w*)\b/],
      ["deterrence", /\b(prevent\w*|keep\w*|stop\w*|block\w*|filter\w*|limit\w*|avoid\w*|reduc\w*|calm\w*|sooth\w*|silenc\w*|cancel\w*|muffl\w*|deter\w*|discourag\w*|repel\w*|control\w*|regulat\w*|humidif\w*|automatic\w*|redundan\w*|backup\w*|spare)\b/],
    ];
    // A shield that says only that it breaks the chain to a gate stops the threat there: defense.
    return kinds.find(([, pattern]) => pattern.test(words))?.[0] || (/\bbreaks? the chain\b/.test(words) ? "defense" : "");
  }

  /**
   * Take out an "or" that does not join two outcomes: one the knowledge base's own final threats
   * use, and one before the verb, which joins the people or things it happens to.
   *
   * :param text: A worst case's words.
   * :return: The words with such an "or" replaced.
   */
  static withoutAllowedOr(text) {
    let rest = String(text || "");
    // The knowledge base's own final threats ("business bankruptcy or closure") set the standard:
    // a pair of words joined by "or" there is one outcome, so a draft may use it too.
    for (const pair of PrescriptionRules.knowledgeBaseOrPairs()) {
      rest = rest.replace(new RegExp(`\\b${pair[0]}\\s+or\\s+${pair[1]}\\b`, "gi"), "PAIR");
    }
    // "Staff or visitors are killed": "or" before the verb joins the people it happens to, not two
    // outcomes.
    const verb = /\b(?:is|are|was|were|be|been|becomes?|gets?|got|loses?|lost|dies?|died|can|cannot|must|has|have|had|goes|go|went|falls?|fell|faces?|faced|suffers?|suffered|pays?|paid|stops?|stopped|closes?|closed|fails?|failed)\b/i.exec(rest);
    if (verb) rest = rest.slice(0, verb.index).replace(/\bor\b/gi, "JOINED") + rest.slice(verb.index);
    return rest;
  }

  /**
   * One of two outcomes joined by "or", as an example for the agent: "attacks or injures a person"
   * gives "injures a person", and "cold stress or temperature shock" gives "cold stress".
   *
   * :param text: The worst case.
   * :return: The text with one outcome, or "" when it still joins two.
   */
  static oneOutcome(text) {
    const joins = PrescriptionRules.joinsOutcomes;
    let rest = String(text || "").replace(/\s*\(via [^)]*\)\s*$/i, "").trim();
    // Not after "for", "of" and the like: "liable for injuries or sustains a loss" joins a noun and a verb.
    rest = rest.replace(/(\w+ )?\b(\w+(s|ed|en|ing)) or (\w+)\b/gi, (all, before = "", first, ending, second) => (
      second.toLowerCase().endsWith(ending.toLowerCase()) && !/^(?:for|of|from|by|with|to|in|on|at) $/i.test(before) ? `${before}${second}` : all));
    if (joins(rest)) {
      rest = rest.slice(0, rest.toLowerCase().lastIndexOf(" or ")).trim();
    }
    return rest.split(/\s+/).length >= 3 && !joins(rest) ? rest : "";
  }

  /**
   * The pairs of words joined by "or" in the knowledge base's own final threats, such as
   * ["bankruptcy", "closure"].
   *
   * :return: [[word, word]], worked out once.
   */
  static knowledgeBaseOrPairs() {
    if (PrescriptionRules.orPairs) return PrescriptionRules.orPairs;
    const seen = new Set();
    for (const id of Object.keys(KB.categories)) {
      for (const audience of ["individual", "organization"]) {
        for (const harm of PrescriptionRules.harms(id, audience)) {
          if (harm.kind !== "final threat") continue;
          for (const found of String(harm.threat).toLowerCase().matchAll(/\b([a-z]{4,})\s+or\s+([a-z]{4,})\b/g)) seen.add(`${found[1]} ${found[2]}`);
        }
      }
    }
    PrescriptionRules.orPairs = [...seen].map((pair) => pair.split(" "));
    return PrescriptionRules.orPairs;
  }

  /**
   * Take out lists of people or things joined by "or" ("staff, visitors, or nearby residents"),
   * so that only an "or" between outcomes is left to find.
   *
   * :param text: A worst case's words.
   * :return: The words with such lists replaced.
   */
  static withoutListOr(text) {
    // "on the street or in an area with traffic" gives two places for one outcome, not two outcomes.
    return String(text || "").replace(/(?:[^,.;]+,\s*)+[^,.;]+?,?\s+or\s+[^,.;]+/gi, "LIST")
      .replace(/\s+or\s+(?=(?:in|on|at|into|onto|near|inside|outside|under|from)\s)/gi, " PLACE ")
      // "unable to be located or identified" gives two verbs for one outcome, not two outcomes.
      .replace(/\b\w+(?:ed|en)\s+or\s+\w+(?:ed|en)\b/gi, "VERBS");
  }

  /**
   * File each deterrence shield of a draft at the gate the agent wrote it at. Agents list a shield at
   * the gate whose threat it keeps from happening, but often end its summary with the next gate, and
   * the page goes by the gate the summary names. A shield at an A gate stays: it stops the next one.
   * Defense shields are not moved: App.askWhichGate asks the agent about them once.
   *
   * :param map: The prescription map, with its links in order.
   * :return: A copy of the map in which such a shield names its own gate.
   */
  static nameOwnGate(map) {
    const copy = structuredClone(map);
    if (copy?.category !== PrescriptionRules.UNREGISTERED || !Array.isArray(copy.threats)) {
      return copy;
    }
    for (const { gate, shield } of PrescriptionRules.shieldsNamingNext(copy).filter((item) => item.kind === "deterrence")) {
      const summary = String(shield.summary || "").trim().replace(/[.\s]+$/, "")
        .replace(/,?\s*(?:(?:which|that|and|so it) )?breaks the chain to (?:Gate [A-Z][0-9]*|the worst case)$/i, "");
      shield.summary = `${summary}, which breaks the chain to ${gate.id}.`;
    }
    return copy;
  }

  /**
   * Find the gate shields of a draft that sit at Gate B or later and do not name that gate: they
   * name a gate it leads to, the worst case, or no gate at all.
   *
   * :param map: The prescription map.
   * :return: [{gate, shield, kind, target}], kind being the shield's type, given or read from its words.
   */
  static shieldsNamingNext(map) {
    const gates = (Array.isArray(map?.threats) ? map.threats : []).filter((gate) => gate && typeof gate === "object");
    const found = [];
    for (const gate of gates) {
      const letter = PrescriptionRules.parseId(gate.id)?.letter;
      if (!letter || letter === "A") {
        continue;
      }
      for (const shield of Array.isArray(gate.shields) ? gate.shields : []) {
        const summary = String(shield?.summary || "");
        const named = [...summary.matchAll(/Gates? [A-Z][0-9]*/g)].map((match) => match[0]);
        const target = /breaks the chain to (Gate [A-Z][0-9]*|the worst case)/i.exec(summary)?.[1] || "";
        const later = /^Gate/.test(target) && PrescriptionRules.parseId(target)?.letter > letter;
        if (named.includes(gate.id) || !(later || !named.length)) {
          continue;
        }
        const words = `${shield.name || ""} ${summary}`;
        const kind = String(shield.type || PrescriptionRules.inferType(words) || "defense").trim().toLowerCase();
        found.push({ gate, shield, kind, target });
      }
    }
    return found;
  }

  /**
   * Find the gate shields of a draft whose own words show they do not keep their gate's threat from
   * happening: a backup that starts once the first device has failed, listed at a gate that is that
   * failure, and a shield that only makes the harm smaller. One that "reduces the risk of injury" makes
   * the threat less likely, so it is not one of these.
   *
   * :param map: The prescription map.
   * :return: [{gate, shield, why}], why being "backup" or "smaller".
   */
  static shieldsAfterThreat(map) {
    const found = [];
    for (const gate of Array.isArray(map?.threats) ? map.threats : []) {
      const letter = PrescriptionRules.parseId(gate?.id)?.letter;
      if (!letter || letter === "A") {
        continue;
      }
      for (const shield of Array.isArray(gate.shields) ? gate.shields : []) {
        const summary = String(shield?.summary || "");
        const words = `${shield?.name || ""} ${summary}`;
        if (/\b(?:back-?up|secondary|spare|redundant|standby|second)\b/i.test(words)
          && /\b(?:if|when|once|after)\b[^.]*\b(?:fails?|stops?|breaks? down|malfunctions?)\b/i.test(summary)
          && /\b(?:fails?|stops?|breaks? down|malfunctions?|shuts? (?:down|off))\b/i.test(String(gate.description || ""))) {
          found.push({ gate, shield, why: "backup" });
        } else if (/\b(?:limits?|reduces?|minimi[sz]es?|lessens?|mitigates?)\b(?![^.,]*\b(?:risks?|chances?|likelihood|probability|odds)\b)[^.,]*\b(?:damage|harm|loss(?:es)?|injur(?:y|ies)|severity|impact)\b/i.test(summary)) {
          found.push({ gate, shield, why: "smaller" });
        }
      }
    }
    return found;
  }

  /**
   * Find the gates of a draft that look wrong in themselves: a Gate A that is an event a device, a
   * setting or a contract might keep from happening ("an animal escapes its enclosure"), and a gate
   * that joins two threats ("is hurt or the plant is damaged").
   *
   * :param map: The prescription map.
   * :return: [{gate, why}], why being "preventable" or "two".
   */
  static doubtfulGates(map) {
    const found = [];
    for (const gate of Array.isArray(map?.threats) ? map.threats : []) {
      const letter = PrescriptionRules.parseId(gate?.id)?.letter;
      const words = String(gate?.description || "");
      if (letter === "A" && PrescriptionRules.OWN_FAILURE.test(words) && !/\b(?:tries|try|trying|attempts?|attempting) to\b/i.test(words)) {
        found.push({ gate, why: "preventable" });
      } else if (letter && letter !== "A" && PrescriptionRules.twoThreats(words)) {
        found.push({ gate, why: "two" });
      }
    }
    return found;
  }

  /**
   * Something of the subject's own that fails or gets out, rather than an outside cause.
   */
  static OWN_FAILURE = /\b(?:escap(?:e|es|ed|ing)|fails?|failed|failure|breaks?|broken|breaking|malfunctions?|leaks?|leaking|collapses?|cracks?|(?:un|not )detected|unnoticed)\b/i;

  /**
   * Whether a gate's words hold two threats. One harm to two things ("damage to the tower or nearby
   * equipment") and one harm to two groups ("staff and visitors are struck") are one threat.
   */
  static twoThreats(text) {
    const words = String(text || "").replace(/\b(to|of|with|by|from|against) (?:[\w-]+ ){1,4}or (?!\w+s (?:to|the|a|an|on|into|off)\b)(?!.*\bto be\b)(?:[\w-]+ ){0,3}[\w-]+$/i, "$1 THINGS");
    const and = /\band (?:[\w-]+ ){0,4}?(?:is|are|causes?|injures?|kills?|destroys?|damages?|faces?|loses?|closes?|attacks?)\b/i.exec(words);
    return PrescriptionRules.joinsOutcomes(words) || (Boolean(and) && words.slice(0, and.index).trim().split(/\s+/).length >= 3)
      || PrescriptionRules.AND_THEN.test(words);
  }

  /**
   * A loss that leads to two others: "destroyed, leading to a total loss and business bankruptcy".
   */
  static AND_THEN = /\bleading to\b.*\band\b/i;

  /**
   * Whether a text joins two outcomes with "or", apart from the pairs the knowledge base uses as one.
   */
  static joinsOutcomes(text) {
    return /\bor\b/i.test(PrescriptionRules.withoutAllowedOr(PrescriptionRules.withoutListOr(PrescriptionRules.withoutSeverityRange(text))));
  }

  /**
   * Mend the form of a draft the agent wrote for an unregistered worry: gates numbered instead of
   * lettered, links written as words or left out, a link back, two steps on one level, is_final
   * that does not match the links, and a shield placed at the very gate it keeps from happening.
   * The threats, the shields and their words stay as the agent wrote them.
   *
   * :param map: The prescription map.
   * :return: A copy of the map with its form mended.
   */
  static tidyDraft(map) {
    const copy = structuredClone(map);
    if (copy?.category !== PrescriptionRules.UNREGISTERED || !Array.isArray(copy.threats)) {
      return copy;
    }
    const gates = copy.threats.filter((gate) => gate && typeof gate === "object");
    copy.threats = gates;
    const texts = (change) => {
      for (const item of gates.concat(Array.isArray(copy.worst_cases) ? copy.worst_cases : [])) {
        if (item && gates.includes(item) === false && typeof item.description === "string") {
          item.description = change(item.description);
        }
        for (const shield of Array.isArray(item?.shields) ? item.shields : []) {
          if (shield && typeof shield.summary === "string") {
            shield.summary = change(shield.summary);
          }
        }
      }
    };
    // Gate 1, Gate 2... become Gate A, Gate B...
    const digits = gates.map((gate) => /^\s*(?:gate[\s\-_]*)?([0-9]{1,2})\s*$/i.exec(String(gate.id ?? ""))?.[1]);
    const numbered = digits.length > 0 && digits.every(Boolean) && new Set(digits).size === digits.length && digits.length <= 26;
    const letters = new Map(numbered ? [...digits].sort((one, two) => one - two).map((digit, index) => [digit, `Gate ${String.fromCharCode(65 + index)}`]) : []);
    if (numbered) {
      gates.forEach((gate, index) => {
        gate.id = letters.get(digits[index]);
      });
      texts((text) => text.replace(/\bGate ([0-9]{1,2})\b/g, (all, digit) => letters.get(digit) || all));
    }
    const ids = gates.map((gate) => String(gate.id || "").trim());
    const words = (text) => String(text ?? "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    // A link may come as an object, as "Gate B: the dog panics" or as the next gate's words.
    const target = (link) => {
      const text = String((link && typeof link === "object" ? link.id ?? link.gate : link) ?? "").trim();
      const digit = /^(?:gate[\s\-_]*)?([0-9]{1,2})$/i.exec(text)?.[1];
      if (digit && letters.has(digit)) {
        return letters.get(digit);
      }
      const named = /^(?:gate[\s\-_]*)?([a-z][0-9]*)(?=$|\s*[:(–—-])/i.exec(text)?.[1];
      if (named && ids.includes(`Gate ${named.toUpperCase()}`)) {
        return `Gate ${named.toUpperCase()}`;
      }
      const at = words(text) ? gates.findIndex((gate) => words(gate.description) === words(text)) : -1;
      return at >= 0 ? ids[at] : "";
    };
    const level = (id) => PrescriptionRules.parseId(id)?.letter.charCodeAt(0) ?? 0;
    const number = (id) => Number(PrescriptionRules.parseId(id)?.number || 0);
    const before = (one, two) => level(one) < level(two) || (level(one) === level(two) && number(one) < number(two));
    for (const gate of gates) {
      const links = Array.isArray(gate.next_threats) ? gate.next_threats : gate.next_threats ? [gate.next_threats] : [];
      // Links to the gate itself, to an earlier gate or to a gate that is not drawn lead nowhere.
      gate.next_threats = [...new Set(links.map(target))].filter((id) => id && before(gate.id, id));
    }
    // A gate that is not marked final but leads nowhere goes on to the next level.
    for (const gate of gates) {
      if (!gate.next_threats.length && gate.is_final !== true) {
        gate.next_threats = PrescriptionRules.nextLevel(gate.id, ids);
      }
    }
    // A later gate that nothing leads to follows the gates one level before it.
    for (const id of ids) {
      if (!PrescriptionRules.parseId(id) || level(id) === 65 || gates.some((gate) => gate.next_threats.includes(id))) {
        continue;
      }
      const parents = gates.filter((gate) => PrescriptionRules.nextLevel(gate.id, ids).includes(id));
      for (const gate of parents) {
        gate.next_threats.push(id);
      }
    }
    // Two steps on one level (Gate A1 → Gate A2): letter the gates again by their place in the chain.
    if (new Set(ids).size === ids.length && ids.every((id) => PrescriptionRules.parseId(id))
      && gates.some((gate) => gate.next_threats.some((id) => level(id) === level(gate.id)))) {
      const depth = new Map(ids.map((id) => [id, 0]));
      for (const gate of [...gates].sort((one, two) => (before(one.id, two.id) ? -1 : 1))) {
        for (const id of gate.next_threats) {
          depth.set(id, Math.max(depth.get(id), depth.get(gate.id) + 1));
        }
      }
      const renamed = new Map();
      for (const id of ids) {
        const row = ids.filter((other) => depth.get(other) === depth.get(id));
        renamed.set(id, `Gate ${String.fromCharCode(65 + depth.get(id))}${row.length > 1 ? row.indexOf(id) + 1 : ""}`);
      }
      for (const gate of gates) {
        gate.id = renamed.get(String(gate.id).trim());
        gate.next_threats = gate.next_threats.map((id) => renamed.get(id));
      }
      texts((text) => text.replace(/\bGate [A-Z][0-9]*\b/g, (id) => renamed.get(id) || id));
    }
    for (const gate of gates) {
      gate.is_final = gate.next_threats.length === 0;
    }
    // The root cause is the STOP Rule: say, as the knowledge base does, that it cannot be controlled.
    if (typeof copy.stop_rule === "string" && copy.stop_rule.trim() && !/cannot be controlled/i.test(copy.stop_rule)) {
      copy.stop_rule = `${copy.stop_rule.trim().replace(/[.\s]+$/, "")} (cannot be controlled)`;
    }
    // A shield at a final gate that says it cuts off the worst case is a recovery shield of that worst case.
    if (!Array.isArray(copy.worst_cases)) {
      copy.worst_cases = [];
    }
    for (const gate of gates.filter((item) => item.is_final && Array.isArray(item.shields))) {
      const later = gate.shields.filter((shield) => /\bworst case\b/i.test(String(shield?.summary || ""))
        && !/breaks the chain to Gate [A-Z]/.test(String(shield?.summary || "")));
      if (!later.length) {
        continue;
      }
      let worst = copy.worst_cases.find((item) => String(item?.description || "").includes(`(via ${gate.id})`))
        || (copy.worst_cases.length === 1 ? copy.worst_cases[0] : null);
      if (!worst) {
        worst = { description: `${gate.description} (via ${gate.id})`, shields: [] };
        copy.worst_cases.push(worst);
      }
      gate.shields = gate.shields.filter((shield) => !later.includes(shield));
      worst.shields = (Array.isArray(worst.shields) ? worst.shields : []).concat(later.map((shield) => ({ ...shield, type: shield.type || "recovery" })));
    }
    // A type may come capitalised, spelt another way, or as a "[Defense]" tag at the start of the name.
    const typeWords = { deterrence: "deterrence", deterrent: "deterrence", deter: "deterrence", prevention: "deterrence",
      defense: "defense", defence: "defense", protection: "defense", detection: "detection", detect: "detection",
      monitoring: "detection", alert: "detection", recovery: "recovery", recover: "recovery" };
    for (const shield of gates.concat(copy.worst_cases).flatMap((item) => (Array.isArray(item?.shields) ? item.shields : []))) {
      if (!shield || typeof shield !== "object") {
        continue;
      }
      const tag = /^\s*\[([A-Za-z]+)\]\s*/.exec(String(shield.name || ""));
      if (tag && typeWords[tag[1].toLowerCase()]) {
        shield.type = shield.type || typeWords[tag[1].toLowerCase()];
        shield.name = String(shield.name).slice(tag[0].length);
      }
      const given = typeWords[String(shield.type || "").trim().toLowerCase().replace(/[^a-z]/g, "")];
      shield.type = given || (PrescriptionRules.SHIELD_TYPES.includes(shield.type) ? shield.type : "");
    }
    // A catalogue shield takes the catalogue's type, and a worst case's shield is a recovery shield.
    for (const shield of gates.flatMap((gate) => gate.shields || [])) {
      const listed = shield && !shield.type ? CATALOGUE.shields.find((item) => item.name === shield.name) : null;
      if (listed?.type) {
        shield.type = listed.type;
      }
    }
    for (const worst of copy.worst_cases) {
      for (const shield of Array.isArray(worst?.shields) ? worst.shields : []) {
        if (shield && typeof shield === "object" && !shield.type) {
          shield.type = CATALOGUE.shields.find((item) => item.name === shield.name)?.type || "recovery";
        }
      }
    }
    // A gate shield still without a type gets one inferred from its words, marked as inferred.
    for (const shield of gates.flatMap((gate) => (Array.isArray(gate.shields) ? gate.shields : []))) {
      if (shield && typeof shield === "object" && !shield.type) {
        const inferred = PrescriptionRules.inferType(`${shield.name || ""} ${shield.summary || ""}`);
        // A gate shield keeps the next threat from happening, so with no telling words it is defense.
        shield.type = inferred || "defense";
        shield.inferred = true;
      }
    }
    // Models often call a fence or a backup defense. It stands ready beforehand and keeps the threat of the
    // gate it is listed at from happening, so it is deterrence. One that names a later gate is asked about.
    if (copy.category === PrescriptionRules.UNREGISTERED) {
      for (const gate of gates) {
        const letter = PrescriptionRules.parseId(gate.id)?.letter || "";
        for (const shield of Array.isArray(gate.shields) ? gate.shields : []) {
          const named = PrescriptionRules.parseId(/breaks the chain to (Gate [A-Z][0-9]*)/i.exec(String(shield?.summary || ""))?.[1])?.letter || "";
          if (shield?.type === "defense" && PrescriptionRules.SET_BEFORE.test(String(shield.name || "")) && named <= letter) {
            shield.type = "deterrence";
          }
        }
      }
    }
    // A recovery shield at a final gate (insurance, a replacement) works after the harm: it belongs
    // to that gate's worst case, found by its "(via ...)" or its words, or made from the gate.
    const plain = (text) => words(String(text || "").replace(/\s*\(via [^)]*\)\s*$/i, ""));
    const worstOf = (gate) => copy.worst_cases.find((item) => String(item?.description || "").includes(`(via ${gate.id})`))
      || copy.worst_cases.find((item) => plain(item?.description) && plain(item?.description) === plain(gate.description))
      || (copy.worst_cases.length === 1 && gates.filter((item) => item.is_final).length === 1 ? copy.worst_cases[0] : null);
    for (const gate of gates.filter((item) => item.is_final && Array.isArray(item.shields))) {
      const recovery = gate.shields.filter((shield) => shield?.type === "recovery");
      if (!recovery.length) {
        continue;
      }
      let worst = worstOf(gate);
      if (!worst) {
        worst = { description: `${gate.description} (via ${gate.id})`, shields: [] };
        copy.worst_cases.push(worst);
      }
      gate.shields = gate.shields.filter((shield) => !recovery.includes(shield));
      worst.shields = (Array.isArray(worst.shields) ? worst.shields : []).concat(recovery);
    }
    // A recovery shield before a final gate that says it breaks the chain to that gate (pet insurance
    // "for emergency care" at the gate before the injury) also works after the harm: same place.
    for (const gate of gates.filter((item) => !item.is_final && Array.isArray(item.shields))) {
      for (const shield of gate.shields.filter((item) => item?.type === "recovery")) {
        const target = /breaks the chain to (Gate [A-Z][0-9]*)/.exec(String(shield.summary || ""))?.[1];
        const final = gates.find((item) => item.id === target && item.is_final);
        if (!final) {
          continue;
        }
        let worst = worstOf(final);
        if (!worst) {
          worst = { description: `${final.description} (via ${final.id})`, shields: [] };
          copy.worst_cases.push(worst);
        }
        gate.shields = gate.shields.filter((item) => item !== shield);
        worst.shields = (Array.isArray(worst.shields) ? worst.shields : []).concat([shield]);
      }
    }
    // Worst cases with the same words are one worst case: keep the first, with the shields of both.
    const merged = [];
    for (const item of copy.worst_cases) {
      const same = item && merged.find((other) => plain(other?.description) && plain(other.description) === plain(item.description));
      if (same) {
        same.shields = (Array.isArray(same.shields) ? same.shields : []).concat(Array.isArray(item.shields) ? item.shields : []);
        if (!/\(via /.test(String(same.description || "")) && /\(via /.test(String(item.description || ""))) {
          same.description = item.description;
        }
      } else {
        merged.push(item);
      }
    }
    copy.worst_cases = merged;
    // A worst case's shield works after the harm, so it does not say that it breaks the chain to a gate.
    for (const shield of copy.worst_cases.flatMap((item) => (Array.isArray(item?.shields) ? item.shields : []))) {
      if (shield && typeof shield.summary === "string") {
        shield.summary = shield.summary.replace(/,?\s*(?:which|that|and) breaks the chain to Gate [A-Z][0-9]*/g, "");
      }
    }
    // A worst case titled with its final gate's words and more ("..., resulting in death, serious
    // injury or financial ruin") adds harm the gate does not name: keep the gate's own words.
    const shortened = new Set();
    for (const item of copy.worst_cases) {
      const via = /\s*\(via [^)]*\)\s*$/i.exec(String(item?.description || ""))?.[0] || "";
      const gate = item && gates.find((one) => one.is_final && plain(one.description) && plain(item.description) !== plain(one.description)
        && plain(item.description).startsWith(`${plain(one.description)} `));
      if (gate) {
        item.description = `${String(gate.description).trim()}${via}`;
        shortened.add(item);
      }
    }
    // Two worst cases that now have the same words ("..., resulting in death" and "..., resulting in
    // permanent disability") are one: keep the first, with the shields of both.
    copy.worst_cases = copy.worst_cases.filter((item, index, all) => {
      const first = all.slice(0, index).find((other) => plain(other?.description) === plain(item?.description));
      if (!first || !(shortened.has(first) || shortened.has(item))) {
        return true;
      }
      const names = new Set((first.shields || []).map((shield) => PrescriptionRules.nameKey(shield?.name)));
      first.shields = [...(first.shields || []), ...(item.shields || []).filter((shield) => !names.has(PrescriptionRules.nameKey(shield?.name)))];
      return false;
    });
    // "(via Gate D)" when the map has no Gate D: with one final gate it means that gate; otherwise
    // the note is dropped, since it would name a gate the visitor cannot find.
    const gateIds = new Set(gates.map((gate) => gate.id));
    const onlyFinal = gates.filter((gate) => gate.is_final);
    for (const item of copy.worst_cases) {
      const via = /\s*\(via (Gate [A-Z][0-9]*)\)\s*$/i.exec(String(item?.description || ""));
      if (via && !gateIds.has(via[1])) {
        const rest = String(item.description).slice(0, via.index).trim();
        item.description = onlyFinal.length === 1 ? `${rest} (via ${onlyFinal[0].id})` : rest;
      }
    }
    // Worst cases written gate by gate must cover every final gate: a final gate that none follows
    // gets one in its own words (a small model, asked for it, often sends the same draft again).
    // One shared outcome that names no final gate ("severe injury") is left as it is.
    const finals = gates.filter((gate) => gate.is_final);
    const bare = (text) => PrescriptionRules.looseKey(String(text || "").replace(/\s*\(via [^)]*\)\s*$/i, ""));
    const follows = (gate) => copy.worst_cases.some((item) => String(item?.description || "").includes(`(via ${gate.id})`)
      || (bare(gate.description) && bare(item?.description).startsWith(bare(gate.description))));
    if (finals.some(follows)) {
      for (const gate of finals.filter((one) => !follows(one))) {
        copy.worst_cases.push({ description: `${String(gate.description || "").trim()} (via ${gate.id})`, shields: [] });
      }
    }
    // A gate's shield copied under a worst case is not a recovery shield: it stays at its gate only.
    const atGates = new Set(gates.flatMap((gate) => (Array.isArray(gate.shields) ? gate.shields : []).map((shield) => PrescriptionRules.nameKey(shield?.name))).filter(Boolean));
    for (const item of copy.worst_cases) {
      if (Array.isArray(item?.shields)) {
        item.shields = item.shields.filter((shield) => !atGates.has(PrescriptionRules.nameKey(shield?.name)));
      }
    }
    // A worst case keeps recovery shields only: a detection, defense or deterrence shield written under
    // it (a GPS tracker) works before the harm, so it goes to the final gate the worst case follows.
    for (const item of copy.worst_cases) {
      if (!Array.isArray(item?.shields)) {
        continue;
      }
      const via = /\(via (Gate [A-Z][0-9]*)\)\s*$/i.exec(String(item.description || ""))?.[1];
      const final = gates.find((gate) => gate.is_final && gate.id === via)
        || gates.find((gate) => gate.is_final && plain(gate.description) && plain(gate.description) === plain(item.description))
        || (onlyFinal.length === 1 ? onlyFinal[0] : null);
      if (!final) {
        continue;
      }
      const before = item.shields.filter((shield) => shield?.type && shield.type !== "recovery" && PrescriptionRules.SHIELD_TYPES.includes(shield.type));
      if (!before.length) {
        continue;
      }
      item.shields = item.shields.filter((shield) => !before.includes(shield));
      const there = new Set((Array.isArray(final.shields) ? final.shields : []).map((shield) => PrescriptionRules.nameKey(shield?.name)));
      final.shields = (Array.isArray(final.shields) ? final.shields : []).concat(before.filter((shield) => !there.has(PrescriptionRules.nameKey(shield?.name))));
    }
    // The catalogue's home and contents insurance pays for a home and what is in it: it does not cover
    // a lost pet, fish, plants or a harvest, so it stays only where the worry is about the home.
    const HOME = /\b(?:home|house|flat|apartment|contents|belongings|property|furniture|burglar\w*|theft|stolen|fire|flood\w*|water damage|storm|roof)\b/i;
    const HOME_INSURANCE = "Home and contents insurance that covers the risk";
    for (const item of copy.worst_cases) {
      if (Array.isArray(item?.shields) && !HOME.test(`${copy.protect || ""} ${item.description || ""}`)) {
        item.shields = item.shields.filter((shield) => String(shield?.name || "").trim() !== HOME_INSURANCE);
      }
    }
    // One shield name once in each worst case: the model often writes the same insurance twice,
    // sometimes with a different note in brackets ("Pet insurance (Recovery)").
    for (const item of copy.worst_cases) {
      if (Array.isArray(item?.shields)) {
        const seen = new Set();
        item.shields = item.shields.filter((shield) => {
          const key = PrescriptionRules.nameKey(String(shield?.name || "").replace(/\s*\([^)]*\)\s*$/, ""));
          if (key && seen.has(key)) {
            return false;
          }
          seen.add(key);
          return true;
        });
      }
    }
    // A shield listed at the gate whose threat it keeps from happening ("breaks the chain to Gate C" at
    // Gate C) is filed under the gate that leads there, which is how the page shows it under Gate C.
    for (const gate of gates) {
      const parent = gates.find((other) => other.next_threats.includes(gate.id));
      if (!parent || !Array.isArray(gate.shields)) {
        continue;
      }
      const own = gate.shields.filter((shield) => /breaks the chain to (Gate [A-Z][0-9]*)/.exec(String(shield?.summary || ""))?.[1] === gate.id);
      if (own.length) {
        gate.shields = gate.shields.filter((shield) => !own.includes(shield));
        parent.shields = (Array.isArray(parent.shields) ? parent.shields : []).concat(own);
      }
    }
    return copy;
  }

  /**
   * Fill in the links a smaller model left out. A drawn gate with no next_threats gets the drawn
   * gates the knowledge base's threat chain leads it to; when the chain cannot be read, it gets the
   * drawn gates one level later (those with its own number when there are any). Gates that already
   * have links are left as they are.
   *
   * :param map: The prescription map.
   * :return: A copy of the map with missing links and is_final filled in.
   */
  static linkFromKb(map) {
    const copy = structuredClone(map);
    if (!Array.isArray(copy?.threats) || (!KB.categories[copy.category] && copy.category !== PrescriptionRules.UNREGISTERED)) {
      return copy;
    }
    // An unregistered worry has no threat chain, so its gates are linked by level.
    const chain = KB.categories[copy.category] ? PrescriptionRules.chainLinks(copy.category) : null;
    // A link to a gate the map does not draw is dropped first (the model often keeps one after
    // leaving that gate out); a gate left with no links is then filled in below.
    const drawnIds = new Set(copy.threats.filter(Boolean).map((gate) => String(gate.id || "").trim()));
    for (const gate of copy.threats) {
      if (gate && Array.isArray(gate.next_threats)) {
        gate.next_threats = gate.next_threats.filter((target) => drawnIds.has(String(target).trim()));
      }
    }
    // Without a chain, a category's entry routes ("A1: ... → C2 (...)") still say where each entry
    // gate leads.
    const entries = new Map();
    for (const route of chain ? [] : KB.categories[copy.category]?.entry_routes || []) {
      const [head, ...rest] = String(route).split(/→|->/);
      const from = /^\s*([A-Z][0-9]*)\s*:/.exec(head)?.[1];
      const to = rest.length ? [...rest.join(" ").replace(/\([^)]*\)/g, "").matchAll(/\b([A-Z][0-9]*)\b/g)].map((found) => `Gate ${found[1]}`) : [];
      if (from && to.length) {
        entries.set(`Gate ${from}`, to);
      }
    }
    const ids = copy.threats.map((gate) => String(gate?.id || "").trim());
    // The drawn gates a gate leads to, by the threat chain or else by level.
    const successors = (id) => {
      const own = PrescriptionRules.parseId(id);
      if (!own) {
        return [];
      }
      if (chain && chain.has(id)) {
        return chain.get(id).filter((target) => ids.includes(target));
      }
      if (entries.has(id)) {
        return entries.get(id).filter((target) => ids.includes(target));
      }
      return PrescriptionRules.nextLevel(id, ids);
    };
    for (const gate of copy.threats) {
      if (!gate || (Array.isArray(gate.next_threats) && gate.next_threats.length)) {
        continue;
      }
      const next = successors(String(gate.id || "").trim());
      gate.next_threats = next;
      gate.is_final = next.length === 0;
    }
    // A gate after the first level that no drawn gate leads to gets its links from the gates the
    // chain puts before it (a model often lists only one of two branches).
    const incoming = (id) => copy.threats.some((gate) => Array.isArray(gate?.next_threats) && gate.next_threats.some((target) => String(target).trim() === id));
    for (const id of ids) {
      const own = PrescriptionRules.parseId(id);
      if (!own || own.letter === "A" || incoming(id)) {
        continue;
      }
      for (const gate of copy.threats) {
        const from = String(gate?.id || "").trim();
        if (from !== id && successors(from).includes(id)) {
          gate.next_threats = [...(Array.isArray(gate.next_threats) ? gate.next_threats : []), id];
          gate.is_final = false;
        }
      }
    }
    return copy;
  }


  /**
   * Return the catalogue of general shields for worries that are not in the knowledge base.
   *
   * :param domain: Optional domain to keep, such as "money and cards".
   * :return: {domains, shields: [{domain, name, type, actor, stops}]}.
   */
  static getCatalogue(domain) {
    const shields = CATALOGUE.shields.filter((item) => !domain || item.domain === domain);
    return {
      domains: [...new Set(CATALOGUE.shields.map((item) => item.domain))],
      shields: shields.map((item) => ({ ...item })),
    };
  }

  /**
   * Return the common axioms.
   *
   * :return: A copy of the axioms.
   */
  static getAxioms() {
    return structuredClone(KB.common_axioms);
  }

  /**
   * Split a gate ID into its level letter and number.
   *
   * :param id: The gate ID.
   * :return: {letter, number}, or null when it is not a gate ID.
   */
  static parseId(id) {
    const match = PrescriptionRules.GATE_ID.exec(String(id || ""));
    return match ? { letter: match[1], number: match[2] } : null;
  }

  /**
   * Check a whole prescription map. Changes nothing.
   *
   * :param map: The prescription map.
   * :return: {ok: true} or {ok: false, reason, problems}.
   */
  static check(map) {
    const problems = [];
    const gates = Array.isArray(map?.threats) ? map.threats : [];
    if (!String(map?.stop_rule || "").trim()) {
      problems.push("stop_rule is empty.");
    }
    if (map?.category !== PrescriptionRules.UNREGISTERED && !KB.categories[map?.category]) {
      problems.push(`category "${map?.category}" is neither a registered worry nor "${PrescriptionRules.UNREGISTERED}".`);
    }
    if (!/^(?:You|Your)\b/.test(String(map?.subject || "").trim())) {
      problems.push(`subject ("${String(map?.subject || "").slice(0, 40)}") must be the visitor: "You" or "Your ..." (such as "Your company" or "Your agency"). For news about someone else, map the same threat for the visitor or the visitor's organization.`);
    }
    const fits = PrescriptionRules.AUDIENCES[map?.audience];
    if (!fits) {
      problems.push('audience must be "individual" (a person or family) or "organization" (a company, school or group).');
    }
    if (gates.length < 2) {
      problems.push("A map needs at least two gates.");
    }
    const texts = [["subject", map?.subject], ["protect", map?.protect], ["stop_rule", map?.stop_rule], ["start_threat", map?.start_threat]]
      .concat(gates.map((gate) => [gate.id, gate.description]))
      .concat((Array.isArray(map?.worst_cases) ? map.worst_cases : []).map((item, index) => [`Worst case ${index + 1}`, item.description]));
    for (const [where, text] of texts) {
      if (PrescriptionRules.FOREIGN_SCRIPT.test(String(text || ""))) {
        problems.push(`${where} has words in another language. Write it in plain English.`);
      }
    }
    (map?.category === PrescriptionRules.UNREGISTERED && Array.isArray(map?.worst_cases) ? map.worst_cases : []).forEach((item, index) => {
      if (PrescriptionRules.joinsOutcomes(item?.description)) {
        const example = PrescriptionRules.oneOutcome(item.description);
        problems.push(`Worst case ${index + 1} ("${String(item.description).slice(0, 60)}") joins outcomes with "or". Give one realistic outcome per worst case; split it if both are real.${example ? ` Write one, for example: "${example}".` : ""}`);
      }
    });
    const worstList = Array.isArray(map?.worst_cases) ? map.worst_cases : [];
    const shieldSet = (item) => (item?.shields || []).map((shield) => String(shield.name || "").trim()).sort().join("|");
    const gatesIn = (text) => [...String(text || "").matchAll(/Gate [A-Z][0-9]*/g)].map((found) => found[0]).sort().join("|");
    worstList.forEach((item, index) => {
      for (let other = 0; other < index; other += 1) {
        if (shieldSet(item) && shieldSet(item) === shieldSet(worstList[other]) && gatesIn(item.description) === gatesIn(worstList[other].description)) {
          problems.push(`Worst cases ${other + 1} and ${index + 1} have the same shields and come from the same gate. Merge them into one worst case that names the shared outcome without "or", such as "severe injury away from home".`);
        }
      }
    });
    if (map?.category === PrescriptionRules.UNREGISTERED) {
      for (const gate of gates) {
        for (const shield of gate.shields || []) {
          if (!PrescriptionRules.SHIELD_TYPES.includes(shield?.type)) {
            problems.push(`"${String(shield?.name || "").slice(0, 60)}" at ${gate.id} has no type. Give every shield one type of the method: deterrence, defense, detection or recovery.`);
          }
        }
      }
      const order = (id) => {
        const found = /^Gate ([A-Z])/.exec(id);
        return found ? found[1].charCodeAt(0) : 0;
      };
      // "Gate B" may stand for Gates B1 and B2; a letter no gate has is a gate the map lacks.
      const ids = new Set(gates.flatMap((gate) => [gate.id, String(gate.id || "").replace(/[0-9]+$/, "")]));
      for (const gate of gates) {
        for (const shield of gate.shields || []) {
          const target = /breaks the chain to (Gate [A-Z][0-9]*)/.exec(String(shield.summary || ""));
          if (target && !ids.has(target[1])) {
            problems.push(`"${String(shield.name || "").slice(0, 60)}" at ${gate.id} says it breaks the chain to ${target[1]}, but the map has no ${target[1]}. Name the gate it really stops; a shield that works only after the final gate belongs to the worst case.`);
          } else if (target && target[1] === gate.id && !gates.some((other) => (other.next_threats || []).includes(gate.id))) {
            problems.push(`"${String(shield.name || "").slice(0, 60)}" names ${gate.id}, which comes straight from the root cause: no shield keeps it from happening. ${PrescriptionRules.GATE_A}`);
          } else if (target && target[1] !== gate.id && order(target[1]) <= order(gate.id)) {
            problems.push(`"${String(shield.name || "").slice(0, 60)}" is listed at ${gate.id} but names ${target[1]}, an earlier gate. List each shield at the gate whose threat it keeps from happening, and name that gate.`);
          }
        }
      }
      // Worst cases written gate by gate must cover every final gate: one that names none of them
      // (a shared outcome such as "severe injury") is not asked for more.
      const finals = gates.filter((gate) => gate.is_final);
      const bare = (text) => PrescriptionRules.looseKey(String(text || "").replace(/\s*\(via [^)]*\)\s*$/i, ""));
      const follows = (gate) => worstList.some((item) => String(item?.description || "").includes(`(via ${gate.id})`)
        || (bare(gate.description) && bare(item?.description).startsWith(bare(gate.description))));
      if (finals.some(follows)) {
        for (const gate of finals.filter((one) => !follows(one))) {
          problems.push(`${gate.id} is a final gate, but no worst case follows it. Add its worst case in its words ("${String(gate.description || "").slice(0, 60)}"), with the recovery shields that fit it.`);
        }
      }
    }
    const harms = texts.map(([, text]) => String(text || "")).join(" ");
    if (!/bankrupt/i.test(harms)) {
      const shieldTexts = gates.flatMap((gate) => gate.shields || []).concat((Array.isArray(map?.worst_cases) ? map.worst_cases : []).flatMap((item) => item.shields || []));
      if (shieldTexts.some((shield) => /bankrupt/i.test(String(shield.summary || "")) && !/bankrupt/i.test(String(shield.name || "")))) {
        problems.push("A shield summary says bankruptcy, but no gate or worst case is bankruptcy. Name the worst case the shield really cuts off.");
      }
    }
    if (map?.audience === "individual") {
      for (const [where, text] of texts.slice(4)) {
        if (PrescriptionRules.ORG_ONLY_HARM.test(String(text || ""))) {
          problems.push(`${where} ("${String(text).slice(0, 60)}") only happens to an organization. Leave it out of an individual's map, and make the gate before it final if nothing else follows.`);
        }
      }
    }
    const byId = new Map();
    for (const gate of gates) {
      if (!PrescriptionRules.parseId(gate.id)) {
        problems.push(`"${gate.id}" is not a gate ID such as "Gate A", "Gate B1" or "Gate D23".`);
      } else if (byId.has(gate.id)) {
        problems.push(`${gate.id} appears twice.`);
      }
      byId.set(gate.id, gate);
    }
    const parents = new Map();
    for (const gate of gates) {
      const here = PrescriptionRules.parseId(gate.id);
      const nexts = gate.next_threats || [];
      if (gate.is_final && nexts.length) {
        problems.push(`${gate.id} is final, so its next_threats must be empty.`);
      }
      if (!gate.is_final && !nexts.length) {
        problems.push(`${gate.id} has no next_threats, so it must be final (is_final true).`);
      }
      for (const next of nexts) {
        const there = PrescriptionRules.parseId(next);
        if (!byId.has(next)) {
          problems.push(`${gate.id} leads to ${next}, which is not in the map.`);
        } else if (here && there && there.letter <= here.letter) {
          problems.push(`${gate.id} leads to ${next}: a gate can lead only to a later level (a letter after ${here.letter}).`);
        }
        parents.set(next, (parents.get(next) || 0) + 1);
      }
    }
    for (const gate of gates) {
      const here = PrescriptionRules.parseId(gate.id);
      if (here && here.letter !== "A" && !parents.has(gate.id)) {
        problems.push(`No gate leads to ${gate.id}. Only A gates are starting points.`);
      }
    }
    if (!gates.some((gate) => PrescriptionRules.parseId(gate.id)?.letter === "A")) {
      problems.push("The map has no A gate to start from.");
    }
    const ownShields = KB.categories[map?.category] && fits
      ? Object.values(KB.categories[map.category].key_shields || {}).flat().filter((line) => fits.includes(PrescriptionRules.parseShield(line).actor || map.audience))
      : null;
    if (ownShields && !ownShields.length) {
      problems.unshift(`${map.category} has no shields for an ${map.audience}. Check the audience; if it is right, use another category that fits, or "${PrescriptionRules.UNREGISTERED}".${PrescriptionRules.elsewhere(map.category, map.audience)}`);
    }
    for (const gap of PrescriptionRules.unfinished(map)) {
      // First in the list: the reason shows only the first problems, and this one matters most.
      problems.unshift(`The map stops at ${gap.gate}, but the knowledge base leads on to ${gap.next.map((item) => `${item.id} (${item.words})`).join(" and ")}. Draw the chain to its final gates.`);
    }
    const worst = Array.isArray(map?.worst_cases) ? map.worst_cases : [];
    if (!worst.length) {
      problems.push("The map has no worst case.");
    }
    const seen = new Map();
    const stops = new Map();
    const known = KB.categories[map?.category] ? PrescriptionRules.knownShields(map.category) : null;
    const places = gates.map((gate) => [gate.id, gate.shields || []]);
    worst.forEach((item, index) => places.push([`Worst case ${index + 1}`, item.shields || []]));
    for (const [where, shields] of places) {
      for (const shield of shields) {
        const name = String(shield.name || "").trim();
        const words = `${name} ${shield.summary || ""}`;
        if (!name || !String(shield.summary || "").trim()) {
          problems.push(`A shield at ${where} has no name or summary.`);
          continue;
        }
        const target = PrescriptionRules.stopsAt(shield, { id: where });
        const beside = map?.category === PrescriptionRules.UNREGISTERED && PrescriptionRules.sideBySide(target, stops.get(name) || [""]);
        stops.set(name, [...(stops.get(name) || []), target]);
        if (where.startsWith("Gate") && seen.has(name) && !beside) {
          problems.push(`"${name}" is at ${seen.get(name)} and ${where}. Name it "Product (its function at that gate)" so each name differs.`);
        }
        seen.set(name, where);
        // A shield copied from the knowledge base was vetted when it was written, so words
        // such as "education department" in its name do not make it a personal measure.
        if (!(known && known.has(name)) && PrescriptionRules.PERSONAL.test(words)) {
          problems.push(`"${name}" at ${where} depends on the person's attention or behaviour, so it is not a shield.`);
        }
        if (PrescriptionRules.REPORT.test(name) && !PrescriptionRules.LEGAL_ORDER.test(name)) {
          problems.push(`"${name}" at ${where} is a report or notification, which is not a shield.`);
        }
        if (!known && map?.category === PrescriptionRules.UNREGISTERED) {
          const listed = CATALOGUE.shields.find((item) => item.name === name);
          if (!listed && shield.new !== true) {
            problems.push(`"${name}" at ${where} is not in the shield catalogue. Use a catalogue shield's name word for word, or set new: true if no catalogue shield fits.`);
          } else if (listed && shield.type && shield.type !== listed.type) {
            problems.push(`"${name}" at ${where} has type ${shield.type}, but the catalogue gives ${listed.type}.`);
          } else if (listed && !shield.actor) {
            shield.actor = listed.actor;
          }
        }
        const kbActor = known?.get(name)?.[0]?.actor ?? (map?.category === PrescriptionRules.UNREGISTERED ? CATALOGUE.shields.find((item) => item.name === name)?.actor : undefined);
        const actor = kbActor || shield.actor;
        if (fits && actor && !fits.includes(actor)) {
          problems.push(`"${name}" at ${where} is for ${actor === "organization" ? "organizations" : "individuals"}, but this map is for ${map.audience === "organization" ? "an organization" : "an individual"}. Leave it out.`);
          continue;
        }
        const extra = known && !known.get(name) && shield.catalogue === true ? CATALOGUE.shields.find((item) => item.name === name) : null;
        if (extra) {
          if (shield.type && shield.type !== extra.type) {
            problems.push(`"${name}" at ${where} has type ${shield.type}, but the catalogue gives ${extra.type}.`);
          }
          if (fits && !fits.includes(extra.actor)) {
            problems.push(`"${name}" at ${where} is for ${extra.actor === "organization" ? "organizations" : "individuals"}. Leave it out.`);
          }
          if (!shield.actor) {
            shield.actor = extra.actor;
          }
          continue;
        }
        if (known) {
          const matches = known.get(name);
          if (!matches) {
            problems.push(`"${name}" at ${where} is not a shield of ${map.category}${shield.catalogue === true ? " or of the shield catalogue" : ""}. Copy name and summary exactly as get_category gives them, or add a catalogue shield with catalogue: true.`);
          } else if (!matches.some((item) => item.summary === String(shield.summary).trim())) {
            problems.push(`The summary of "${name}" at ${where} differs from the knowledge base. Copy it exactly.`);
          } else if (!matches.some((item) => item.at === (where.startsWith("Gate") ? where : "worst")) && (where.startsWith("Gate") ? gates.some((gate) => gate.id === matches[0].at) || matches[0].at === "worst" : true)) {
            const home = matches[0].at === "worst" ? "the worst cases" : matches[0].at;
            problems.push(`"${name}" sits at ${home} in the knowledge base, not at ${where}. Move it there.`);
          } else if (shield.type && !matches.some((item) => !item.type || item.type === shield.type)) {
            problems.push(`"${name}" at ${where} has type ${shield.type}, but the knowledge base gives ${matches[0].type}.`);
          }
        }
      }
    }
    if (known) {
      const mapIds = new Set(gates.map((gate) => gate.id));
      // The gates a knowledge-base shield protects: those its name or summary names, and its via gate.
      const targetsOf = (match) => PrescriptionRules.shieldTargets(match);
      // A shield whose gates are all left out guards a route the map does not draw.
      const offRoute = (match) => {
        const targets = targetsOf(match);
        return targets.length > 0 && !targets.some((id) => mapIds.has(id));
      };
      const absent = new Set();
      for (const [where, shields] of places) {
        for (const shield of shields) {
          // A name can sit at more than one place (the same insurance via two final gates):
          // judge it by the copy whose gates the map draws.
          const all = known.get(String(shield.name || "").trim()) || [];
          const match = all.find((item) => targetsOf(item).some((id) => mapIds.has(id))) || all[0];
          if (!match) {
            continue;
          }
          const named = targetsOf(match).filter((id) => id !== where);
          if (named.length && !named.some((id) => mapIds.has(id))) {
            const id = named[0];
            if (!absent.has(`${id}|${match.name}`)) {
              absent.add(`${id}|${match.name}`);
              problems.push(`"${match.name.slice(0, 60)}" at ${where} protects ${named.join(", ")}, which the map does not draw. Keep that route as the knowledge base has it, or leave this shield out if the worry does not take that route.`);
            }
          }
        }
      }
      const short = (name) => (name.length > 60 ? `${name.slice(0, 57)}...` : name);
      const used = new Map();
      for (const [where, shields] of places) {
        used.set(where, new Set(shields.map((shield) => String(shield.name || "").trim())));
      }
      const inWorst = new Set(worst.flatMap((item) => (item.shields || []).map((shield) => String(shield.name || "").trim())));
      const missing = new Map();
      for (const [name, matches] of known) {
        if (fits && matches[0].actor && !fits.includes(matches[0].actor)) {
          continue;
        }
        const home = matches[0].at;
        if (matches.every((item) => offRoute(item)) || PrescriptionRules.otherEntry(map, name)) {
          continue;
        }
        const there = home === "worst" ? inWorst : used.get(home);
        if (there && !there.has(name)) {
          missing.set(home, (missing.get(home) || []).concat(`"${short(name)}"`));
        }
      }
      for (const [home, names] of missing) {
        const where = home === "worst" ? "The worst cases" : home;
        problems.push(`${where} leave${home === "worst" ? "" : "s"} out the knowledge base's shields: ${names.join(", ")}. Copy every one exactly as get_category gives it.`);
      }
    }
    if (problems.length) {
      return { ok: false, reason: problems.slice(0, 8).join(" "), problems: problems };
    }
    return { ok: true };
  }
}

PrescriptionRules.orPairs = null;
