import { PrescriptionRules } from "../js/rules.js";

// Prescription maps for the tests. phoneScam() follows the knowledge base's phone_scam
// category; each call returns a fresh copy, so a test can change it.

/**
 * Builds test maps.
 */
export class MapFixtures {
  /**
   * A shield with a type and an actor.
   *
   * :param type: The shield type.
   * :param name: The name.
   * :param next: The gate it cuts off.
   * :return: The shield.
   */
  static shield(type, name, next) {
    return { type: type, actor: "individual", name: name, summary: `${name} keeps working once it is set up, which breaks the chain to ${next}.` };
  }

  /**
   * A valid map for a scam phone call, with two starting points that converge.
   *
   * :return: The map.
   */
  /**
   * Turn a map into an unregistered one whose shields are all marked new (not in the catalogue).
   *
   * :param map: A map.
   * :return: The same map, changed.
   */
  static asUnregistered(map) {
    map.category = "unregistered";
    // The knowledge base keeps a last gate's shields with the gate before it; a draft lists them at their own gate.
    const last = map.threats.at(-1);
    for (const gate of map.threats.slice(0, -1)) {
      const moved = (gate.shields || []).filter((shield) => shield.type === "defense" && shield.summary.includes(`breaks the chain to ${last.id}.`));
      if (moved.length) {
        gate.shields = gate.shields.filter((shield) => !moved.includes(shield));
        last.shields = [...(last.shields || []), ...moved];
      }
    }
    for (const list of map.threats.map((item) => item.shields || []).concat(map.worst_cases.map((item) => item.shields || []))) {
      for (const shield of list) {
        shield.new = true;
      }
    }
    return map;
  }

  static phoneScam() {
    const kb = PrescriptionRules.getCategory("phone_scam");
    // The shields of one knowledge-base gate, found by the start of its key.
    // A shield that several ways in share is written at the first of them only.
    const placed = new Set();
    const at = (prefix, count = 99) => {
      const gate = kb.gates.find((item) => item.gate.startsWith(prefix));
      return structuredClone(gate.shields.slice(0, count)).map(({ via, ...shield }) => shield)
        .filter((shield) => !placed.has(shield.name) && placed.add(shield.name));
    };
    return {
      category: "phone_scam",
      audience: "individual",
      subject: "You",
      protect: "Your savings",
      stop_rule: "Scam networks run call centres and spoof caller ID (cannot be controlled)",
      start_threat: "A scam call reaches the person",
      threats: [
        { id: "Gate A1", description: "A caller poses as the person's bank", is_final: false, next_threats: ["Gate B"], shields: at("Gate A1") },
        { id: "Gate A2", description: "A caller poses as a relative in trouble", is_final: false, next_threats: ["Gate B"], shields: at("Gate A2") },
        { id: "Gate B", description: "The person trusts the caller", is_final: false, next_threats: ["Gate C"], shields: at("Gate B:") },
        { id: "Gate C", description: "The person panics because of urgency and secrecy", is_final: false, next_threats: ["Gate D1", "Gate D2"], shields: at("Gate C:") },
        { id: "Gate D1", description: "The person sends money", is_final: false, next_threats: ["Gate E"], shields: at("Gate D1") },
        { id: "Gate D2", description: "The person hands a card to a courier", is_final: false, next_threats: ["Gate E"], shields: at("Gate D2") },
        { id: "Gate E", description: "The savings are lost", is_final: true, next_threats: [], shields: [] },
      ],
      worst_cases: [
        { description: "The savings are lost (via Gate E)",
          shields: kb.worst_case_shields.map(({ via, ...shield }) => shield) },
      ],
    };
  }
}
