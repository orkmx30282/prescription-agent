// Writes a prescription as words. The page (js/app.js) and the action bridge
// (bridge/bridge-actions.js) both use it, so a visitor here and a visitor of another site get
// the same text. It never touches the page.
import { PrescriptionRules } from "./rules.js";

/**
 * Turns a prescription map into the lines a person reads.
 */
export class PrescriptionText {
  /**
   * Readable names for the knowledge base's categories.
   */
  static NAMES = {
    fake_remote_hire: "Fake remote worker (stolen or AI-made identity)",
    ai_agent_hijack: "AI assistant hijacked by hidden instructions",
    fake_ai_tool: "Fake AI app, extension or MCP server",
    slopsquatting: "Malware under package names AI invents (slopsquatting)",
    prepaid_supplier_failure: "Business you paid in advance goes bust",
    water_accident: "Drowning or a water accident (river, sea, pool)",
    vacant_house: "Empty house (arson, break-in, falling roof)",
    booking_no_show: "Customers who book and do not come",
    tractor_rollover: "Tractor tips over",
    road_collapse: "Road caves in over an old pipe",
    staff_shortage: "Too few staff to look after people",
    stroller_fall: "Stroller falls at a station",
    artwork_damage: "Artwork broken in an exhibition",
    home_defect: "Defects in a new home",
    wall_collapse: "Old wall falls onto the street",
    trademark_conflict: "Shop or brand name registered by others",
    inheritance_dispute: "Family dispute over an inheritance",
    wind_blown_structure: "Tent or sign blown over at an event",
    child_support_unpaid: "Child support is not paid",
    business_succession: "No one to take over the company",
    neighbor_dispute: "Trouble with a neighbor (noise)",
    carbon_monoxide: "Carbon monoxide (tent, vehicle, home)",
    lightning_strike: "Struck by lightning outdoors",
    attraction_accident: "Guest hurt on an attraction (zip line, trampoline)",
    wasp_nest: "Wasp or hornet nest near the home",
    event_cancellation: "Event called off because of the weather",
    crowd_crush: "Crowd crush at an event or a busy place",
    drone_accident: "Drone falls on someone",
    avalanche: "Avalanche",
    lost_outdoors: "Lost in the mountains or woods",
    dog_bite: "Own dog bites someone",
    lost_pet: "Lost or stolen pet",
    eviction_no_home: "Told to move out, with no new home to rent",
    rental_deposit_dispute: "Rental deposit kept at move-out",
    telecom_mis_selling: "Phone or internet contract pushed by a salesperson",
    debt_spiral: "Debts you cannot repay, a loan shark, or a loan guarantee",
    phishing: "Phishing email",
    smishing: "Scam text message (smishing)",
    impersonation_combined: "Callback scam (email or text, then a call)",
    phone_scam: "Phone scam",
    service_breach: "Data breach at a service you use",
    ransomware: "Ransomware and break-ins from outside",
    bec_fraud: "Business email compromise (BEC)",
    romance_fraud: "Romance scam",
    sns_investment_fraud: "Social media investment scam",
    money_mule: "Money mule recruitment",
    sns_leakage: "Leaks through social media posts",
    car_theft: "Car theft",
    bicycle_theft: "Bicycle theft",
    belongings_theft: "Stolen or lost phone, wallet or bag",
    stalker: "Stalking",
    child_safety: "Child safety",
    bullying: "Bullying and cyberbullying",
    child_social_media: "A child's heavy use of social media",
    home_invasion: "Home break-in",
    doorstep_scam: "Doorstep scam",
    financial_elderly: "Older person running out of money (retirement, memory loss)",
    aquaculture_loss: "Farmed fish or shellfish die (red tide, warm sea)",
    animal_disease: "Animal disease on a farm",
    bear_damage: "Bear encounters and damage",
    natural_disaster: "Tsunami",
    storm_wind: "Storm and high winds",
    storm_flood: "Heavy rain and flooding",
    volcanic_eruption: "Volcanic eruption",
    extreme_weather: "Extreme heat, cold, snow or drought",
    wildfire: "Wildfire",
    public_transport_accident: "Train, plane, ship or bus accident",
    nuclear_accident: "Nuclear accident",
    environmental_pollution: "Polluted water, air or soil",
    sexual_offence: "Sexual harassment or assault",
    payment_outage: "Bank or payment system outage",
    product_recall: "Defective or recalled product",
    workplace_harassment: "Harassment by bosses or colleagues",
    workplace_violence: "Violence or abuse toward staff",
    school_safety: "Child safety at a school or nursery",
    job_loss: "Losing a job or income",
    customer_bankruptcy: "Big customer goes bankrupt and cannot pay",
    client_nonpayment: "Client does not pay for finished work",
    cost_of_living: "The cost of living",
    business_cost_rise: "Rising business costs",
    rental_marketplace_scam: "Rental or marketplace scam",
    building_equipment: "Elevator, escalator or door accident",
    family_care: "Caring for an ageing relative",
    earthquake_shaking: "Earthquake shaking",
    earthquake_collapse: "Building collapse in an earthquake",
    earthquake_fire: "Fire after an earthquake",
    mega_earthquake: "Major earthquake",
    stranded_away_from_home: "Stranded away from home",
    cut_off_community: "Home or village cut off",
    fake_online_shop: "Fake online shop",
    subscription_trap: "Subscription trap",
    malware_infection: "Malware (stolen passwords, spyware, botnets)",
    it_vendor_risk: "Cyberattacks through IT vendors and contractors",
    ai_loss_of_control: "AI systems that act beyond human control",
    data_leak_org: "Data leaks by mistake or by insiders",
    account_takeover: "Account takeover",
    deepfake_scam: "Deepfake scam (cloned voice or face)",
    home_fire: "Home fire",
    workplace_fire: "Fire at a factory, warehouse, shop or office",
    industrial_major_accident: "Major industrial accidents (chemical plant explosions, toxic gas releases, battery storage fires)",
    workplace_injury: "Injury or illness at work",
    care_safety: "Patient safety in a hospital or care home",
    outbreak_business: "Infection outbreak or food poisoning at an organization",
    business_theft: "Theft from a business (shoplifting, break-in, crops)",
    service_outage: "Website or IT systems down (DDoS or outage)",
    online_defamation: "Online defamation or impersonation",
    fake_job_scam: "Fake job or side-job scam",
    embezzlement: "Embezzlement or fraud by staff",
    comms_outage: "Mobile or internet outage",
    account_suspension: "Account suspended by its provider (personal or shop)",
    digital_legacy: "Phones, accounts and online money after a death (digital legacy)",
    overseas_crisis: "Caught abroad in a war, unrest, terrorism or a disaster",
    domestic_abuse: "Domestic violence or abuse by a partner or family member",
    antisocial_dealings: "Dealing with organized crime or sanctioned parties",
    website_compromise: "Our website hacked, defaced or skimming cards",
    card_skimming: "Card skimmers at cash machines, pumps and shops",
    fraudulent_claims: "False claims and applications sent to an organization",
    gnss_space_disruption: "GPS jamming, spoofing or solar storms",
    online_extortion: "Extortion with real or AI-made images",
    home_lifeline_outage: "Power or water cut at home",
    landslide: "Landslide or debris flow above the home",
    vehicle_fire: "Car, bus or EV fire",
    vehicle_flood: "Car flooded in heavy rain or a flood",
    speculative_loss: "Losses from trading, prediction markets or betting",
    mail_check_fraud: "Mail theft and check fraud",
    home_water_leak: "Water leaks at home or in the building (burst pipes, appliance hoses, leaks to the flat below)",
    advance_fee_scam: "Advance-fee scams (loans, prizes, inheritances)",
    fake_demand_notice: "Fake bills, debt-collection threats and official-looking notices",
    crypto_asset_loss: "Crypto or brokerage assets lost to hacks, failures or quantum code-breaking",
    file_sharing_claim: "Settlement demands for file sharing on the home line",
    home_accident: "Accident at home (bath, falls, children)",
    business_disaster: "Disaster, supply stop, war or sanctions hitting an organization",
    traffic_accident: "Traffic accident",
    fleet_accident: "Accident with a company vehicle",
    deterrence: "Deterrence",
    defense: "Defense",
    detection: "Detection",
    recovery: "Recovery",
  };

  /**
   * Turn a category ID into a readable label.
   *
   * :param id: The category ID, such as "phone_scam".
   * :return: The label, such as "Phone scam".
   */
  static label(id) {
    if (Object.hasOwn(PrescriptionText.NAMES, id)) {
      return PrescriptionText.NAMES[id];
    }
    const text = String(id).replace(/_/g, " ");
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  /**
   * Work out each gate's level: the longest path from an A gate (app.py, build_flowchart_html).
   *
   * :param gates: The map's gates.
   * :return: The gate IDs in rows, top row first.
   */
  static rows(gates) {
    const depth = new Map();
    for (const gate of gates) {
      if (gate.id.startsWith("Gate A")) {
        depth.set(gate.id, 0);
      }
    }
    let changed = true;
    while (changed) {
      changed = false;
      for (const gate of gates) {
        if (!depth.has(gate.id)) {
          continue;
        }
        for (const next of gate.next_threats || []) {
          if ((depth.get(next) ?? -1) < depth.get(gate.id) + 1) {
            depth.set(next, depth.get(gate.id) + 1);
            changed = true;
          }
        }
      }
    }
    const rows = [];
    for (const gate of gates) {
      const level = depth.get(gate.id) ?? 0;
      (rows[level] ||= []).push(gate);
    }
    return rows.filter(Boolean);
  }

  /**
   * Shorten a list of gate IDs: "Gate A1 / A2 / A3".
   *
   * :param ids: The gate IDs.
   * :return: The text.
   */
  static idList(ids) {
    return ids.map((id, index) => (index ? id.replace(/^Gate /, "") : id)).join(" / ");
  }

  /**
   * Find the gates a shield keeps from happening. A shield placed at Gate X stops a later
   * threat: the one its name or summary names, or else Gate X's next gates.
   *
   * :param shield: The shield.
   * :param gate: The gate it is placed at.
   * :param ids: The IDs of the map's gates.
   * :return: The IDs of the gates it protects.
   */
  static targets(shield, gate, ids) {
    const found = [];
    const text = `${shield.name || ""} ${shield.summary || ""}`;
    for (const match of text.matchAll(/Gates? ([A-Z][0-9]*(?:(?:, | and | \/ |\/)[A-Z]?[0-9]*[A-Z]?[0-9]*)*)/g)) {
      for (const part of match[1].split(/, | and | \/ |\//)) {
        const id = `Gate ${part.trim()}`;
        if (ids.has(id) && id !== gate.id && !found.includes(id)) {
          found.push(id);
        }
      }
    }
    if (found.length) {
      return found;
    }
    const next = (gate.next_threats || []).filter((id) => ids.has(id));
    return next.length ? next : [gate.id];
  }

  /**
   * The facts above the gates, as [label, value] pairs. Empty ones are left out.
   *
   * :param map: The prescription map.
   * :param today: The date the knowledge base's age is measured from.
   * :return: The pairs.
   */
  static facts(map, today = new Date()) {
    const registered = map.category !== PrescriptionRules.UNREGISTERED;
    const audience = { individual: "An individual or family (shields you can set up yourself)", organization: "An organization (shields the organization sets up)" }[map.audience];
    // When the category is older than its review cycle, say so beside the date, without anyone
    // having to remember: the laws, programmes and products may have changed (docs/SUSTAINABILITY.md).
    const state = registered ? PrescriptionRules.categoryReviewState(map.category, today) : null;
    const old = state?.due ? ` (more than ${state.cycle} days ago: the laws, programmes and products named below may have changed; confirm them with official sources before acting)` : "";
    const checked = registered ? `${state.checked || "date not recorded"}${old}` : "";
    const now = registered ? PrescriptionRules.ifHappeningNow(map.category, map.audience, map.threats.map((gate) => gate.id.slice(5))) : "";
    return [["If it is happening now", now], ["For", audience], ["Who", map.subject], ["What to protect", map.protect],
      ["Root cause (STOP Rule)", map.stop_rule], ["The situation you face", map.start_threat],
      ["Worry type", registered ? PrescriptionText.label(map.category) : "Not in the knowledge base"],
      ["Knowledge base checked", checked]].filter(([, value]) => value);
  }

  /**
   * Group the shields by the gate they keep from happening. One product placed at two entry gates
   * under names that differ only in the brackets, with the same summary, is listed once.
   *
   * :param map: The prescription map.
   * :return: A Map from gate ID to its shields.
   */
  static shieldsByGate(map) {
    const ids = new Set(map.threats.map((gate) => gate.id));
    const stoppedBy = new Map();
    for (const gate of map.threats) {
      for (const shield of gate.shields || []) {
        for (const id of PrescriptionText.targets(shield, gate, ids)) {
          const list = stoppedBy.get(id) || [];
          const product = (item) => String(item.name || "").replace(/\s*\(.*$/s, "");
          if (!list.some((item) => item.name === shield.name || (product(item) === product(shield) && item.summary === shield.summary))) {
            list.push(shield);
          }
          stoppedBy.set(id, list);
        }
      }
    }
    return stoppedBy;
  }

  /**
   * The line above a gate's shields, or in their place.
   *
   * :param shields: The shields that keep the gate from happening.
   * :param hasParent: Whether another gate leads to it.
   * :return: The text.
   */
  static gateNote(shields, hasParent) {
    if (shields.length) {
      return "Shields that keep this from happening:";
    }
    return hasParent ? "No shield keeps this from happening." : "This comes straight from the root cause and is outside your control.";
  }

  /**
   * Two worst cases can have exactly the same recovery measures. They are written out once; the
   * later worst case gets a line that points back to them.
   *
   * :param worstCases: The map's worst cases.
   * :return: For each worst case, that line, or "" when its own measures are to be shown.
   */
  static sameRecovery(worstCases) {
    const first = new Map();
    return worstCases.map((item) => {
      const shields = item.shields || [];
      const key = JSON.stringify(shields.map((shield) => [shield.name, shield.summary]));
      if (!shields.length) return "";
      if (first.has(key)) return `The same ${shields.length === 1 ? "measure" : `${shields.length} measures`} as above, under "${first.get(key)}"`;
      first.set(key, item.description);
      return "";
    });
  }

  /**
   * Write a prescription as plain text, for pasting into a message or a document. It holds what
   * the panel shows and nothing from the chat or the model settings.
   *
   * :param map: The prescription map.
   * :return: The text.
   */
  static asText(map) {
    const same = PrescriptionText.sameRecovery(map.worst_cases);
    const line = (shield) => `- ${shield.type ? `[${PrescriptionText.label(shield.type)}${shield.inferred ? ", inferred" : ""}]` : "[Type not given]"} ${shield.name}: ${shield.summary}`
      + (shield.catalogue === true ? " (from the shield catalogue, added for this worry)" : "")
      + (shield.new === true ? " (not in the shield catalogue: check it before you rely on it)" : "");
    const stoppedBy = PrescriptionText.shieldsByGate(map);
    const parents = new Set(map.threats.flatMap((gate) => gate.next_threats || []));
    const parts = ["Your prescription", PrescriptionText.facts(map).map(([label, value]) => `${label}: ${value}`).join("\n")];
    if (map.category === PrescriptionRules.UNREGISTERED) {
      parts.push("AI-generated draft, not yet reviewed by a person: this worry is not in the knowledge base. Check the shields before you rely on them.");
    }
    for (const gate of PrescriptionText.rows(map.threats).flat()) {
      const shields = stoppedBy.get(gate.id) || [];
      const lines = [`${gate.id}${gate.is_final ? " (last gate)" : ""}: ${gate.description}`, PrescriptionText.gateNote(shields, parents.has(gate.id)), ...shields.map(line)];
      if ((gate.next_threats || []).length) {
        lines.push(`If this happens, the chain moves on to ${PrescriptionText.idList(gate.next_threats)}`);
      }
      parts.push(lines.join("\n"));
    }
    parts.push("Worst cases");
    map.worst_cases.forEach((item, index) => {
      parts.push([item.description, ...(same[index] ? [`- ${same[index]}`] : (item.shields || []).map(line))].join("\n"));
    });
    parts.push("Made with Prescriptions for Peace of Mind: https://prescriptions-peace-of-mind.netlify.app");
    return parts.join("\n\n");
  }
}
