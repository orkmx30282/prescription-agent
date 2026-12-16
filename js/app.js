// The page script. It keeps one page object, App.page, which the page's own controls,
// the assistant's actions (site-actions.js) and the mount (site.js) all use.
import { PrescriptionRules } from "./rules.js";

/**
 * The page: a knowledge-base browser and the prescription map panel.
 */
export class App {
  /** Refused drafts in a row after which the site tells the agent to stop. */
  static MAX_REFUSED = 3;

  /**
   * Find the page's elements and draw the starting state.
   */
  constructor() {
    this.select = document.getElementById("category-select");
    this.kbPanel = document.getElementById("kb-panel");
    this.mapEmpty = document.getElementById("map-empty");
    this.mapBanner = document.getElementById("map-banner");
    this.mapMeta = document.getElementById("map-meta");
    this.mapGates = document.getElementById("map-gates");
    this.mapWorst = document.getElementById("map-worst");
    this.mapWorstHeading = document.getElementById("map-worst-heading");
    this.clearButton = document.getElementById("clear-map");
    this.copyButton = document.getElementById("copy-map");
    this.copyStatus = document.getElementById("copy-status");
    this.prescription = null;
    this.version = 0;
    this.refused = 0;
    this.askEntries = true;
    this.askedEntries = "";
    this.browsing = "";
    for (const entry of PrescriptionRules.listCategories().categories) {
      this.select.append(new Option(App.label(entry.id), entry.id));
    }
    this.renderMap();
  }

  /**
   * Readable names for the knowledge base's categories.
   */
  static NAMES = {
    phishing: "Phishing email",
    smishing: "Scam text message (smishing)",
    impersonation_combined: "Callback scam (email or text, then a call)",
    phone_scam: "Phone scam",
    service_breach: "Data breach at a service you use",
    ransomware: "Ransomware",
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
    financial_elderly: "Running out of money in retirement",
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
    business_theft: "Shoplifting or break-in at a business",
    service_outage: "Website or IT systems down (DDoS or outage)",
    online_defamation: "Online defamation or impersonation",
    fake_job_scam: "Fake job or side-job scam",
    embezzlement: "Embezzlement or fraud by staff",
    comms_outage: "Mobile or internet outage",
    account_suspension: "Account suspended by its provider",
    digital_legacy: "Phones, accounts and online money after a death (digital legacy)",
    overseas_crisis: "Caught abroad in a war, unrest, terrorism or a disaster",
    domestic_abuse: "Domestic violence or abuse by a partner or family member",
    antisocial_dealings: "Dealing with organized crime or sanctioned parties",
    website_compromise: "Our website hacked, defaced or skimming cards",
    card_skimming: "Card skimmers at cash machines, pumps and shops",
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
    if (Object.hasOwn(App.NAMES, id)) {
      return App.NAMES[id];
    }
    const text = String(id).replace(/_/g, " ");
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  /**
   * Return the page's state as plain data.
   *
   * :return: The map on the page, its version and the category the browser shows.
   */
  getState() {
    return {
      version: this.version,
      browsing: this.browsing,
      prescription: this.prescription ? structuredClone(this.prescription) : null,
    };
  }

  /**
   * Show one registered category's gates and shields in the knowledge-base browser.
   *
   * :param id: The category ID.
   * :return: {ok: true, browsing} or {ok: false, reason}.
   */
  browseCategory(id) {
    const data = PrescriptionRules.getCategory(id);
    if (!data.ok) {
      return data;
    }
    this.browsing = id;
    this.select.value = id;
    const nodes = [];
    const head = document.createElement("h3");
    head.textContent = App.label(id);
    nodes.push(head);
    if (data.structure?.stop_rule) {
      const stop = document.createElement("p");
      stop.textContent = `Root cause (STOP Rule): ${data.structure.stop_rule}`;
      nodes.push(stop);
    }
    for (const gate of data.gates) {
      const block = document.createElement("div");
      block.className = "kb-gate";
      const title = document.createElement("h4");
      title.textContent = gate.gate;
      block.append(title);
      const list = document.createElement("ul");
      gate.shields.forEach((shield, index) => list.append(App.shieldItem(shield, index + 1)));
      if (!gate.shields.length) {
        const item = document.createElement("li");
        item.textContent = "No effective shield exists for this gate.";
        list.append(item);
      }
      block.append(list);
      nodes.push(block);
    }
    if (data.worst_case_shields.length) {
      const title = document.createElement("h4");
      title.textContent = "Last lines of defence";
      const list = document.createElement("ul");
      data.worst_case_shields.forEach((shield, index) => list.append(App.shieldItem(shield, index + 1)));
      nodes.push(title, list);
    }
    this.kbPanel.replaceChildren(...nodes);
    return { ok: true, browsing: id };
  }

  /**
   * Check a prescription map with the site's rules and, if it passes, draw it.
   *
   * :param map: The prescription map.
   * :return: {ok: true, version, gates, shields} or {ok: false, reason, problems}.
   */
  showPrescription(map) {
    // Smaller models often write a placeholder shield such as "[]", leave out the links between
    // gates, put a worst-case shield at a gate, keep shields for gates they left out and copy
    // shields meant for the other audience; tidy these from the knowledge base.
    const question = this.askEntries ? PrescriptionRules.entryQuestion(PrescriptionRules.fixGateIds(map)) : "";
    if (question && this.askedEntries !== map.category) {
      // Asked once for each worry, and not counted as a refused draft.
      this.askedEntries = map.category;
      return { ok: false, reason: question };
    }
    map = PrescriptionRules.dropOrgOnlyGates(PrescriptionRules.dropOtherAudience(PrescriptionRules.dropUnknownShields(PrescriptionRules.dropPlaceholders(PrescriptionRules.restoreKbNames(PrescriptionRules.knownGateIds(PrescriptionRules.fixGateIds(PrescriptionRules.fixSubject(map))))))));
    map = PrescriptionRules.dropOffRoute(PrescriptionRules.placeShieldsFromKb(PrescriptionRules.linkFromKb(PrescriptionRules.completeChain(PrescriptionRules.addEntryGates(map)))));
    map = PrescriptionRules.mergeWorstCases(PrescriptionRules.fillMissingShields(PrescriptionRules.dedupeShields(map)));
    const check = PrescriptionRules.check(map);
    if (!check.ok) {
      this.refused += 1;
      if (this.refused >= App.MAX_REFUSED) {
        check.reason += ` This is refused draft ${this.refused}. Stop trying: draw nothing, tell the visitor the main problems in two short lines, and suggest a larger model in the AI model settings.`;
      }
      return check;
    }
    this.refused = 0;
    this.askedEntries = "";
    this.prescription = PrescriptionRules.fillFromKb(map);
    this.version += 1;
    this.renderMap();
    App.showMapHeading();
    const shields = map.threats.reduce((sum, gate) => sum + (gate.shields || []).length, 0);
    return { ok: true, version: this.version, gates: map.threats.length, shields: shields };
  }

  /**
   * Take the map off the page.
   *
   * :return: The new state.
   */
  clearPrescription() {
    if (this.prescription) {
      this.prescription = null;
      this.version += 1;
      this.renderMap();
    }
    return this.getState();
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
   * Make the arrow drawn above a row: which gates, once breached, lead into it.
   *
   * :param row: The gates of the row below the arrow.
   * :param gates: All the map's gates.
   * :return: The arrow element.
   */
  static arrow(row, gates) {
    const below = row.map((gate) => gate.id);
    const above = gates.filter((gate) => (gate.next_threats || []).some((id) => below.includes(id))).map((gate) => gate.id);
    const arrow = document.createElement("div");
    arrow.className = "map-arrow";
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = `▼ If ${App.idList(above)} ${above.length > 1 ? "happen" : "happens"}, the chain moves on to ${App.idList(below)}`;
    return arrow;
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
   * Bring the new map into view, so a visitor on a phone sees that it was drawn.
   */
  static showMapHeading() {
    const heading = document.getElementById("map-heading");
    if (heading && typeof heading.scrollIntoView === "function") {
      const still = typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      heading.scrollIntoView({ behavior: still ? "auto" : "smooth", block: "start" });
    }
  }

  /**
   * Make one shield line.
   *
   * :param shield: The shield.
   * :param number: Its number at the gate.
   * :return: The list item.
   */
  static shieldItem(shield, number) {
    const item = document.createElement("li");
    const tag = document.createElement("span");
    tag.className = `shield-type type-${shield.type || "none"}`;
    tag.textContent = shield.type ? `[${App.label(shield.type)}]` : `[Shield ${number}]`;
    const name = document.createElement("strong");
    name.textContent = ` ${shield.name}`;
    const summary = document.createElement("span");
    summary.textContent = `: ${shield.summary}`;
    item.append(tag, name, summary);
    if (shield.catalogue === true) {
      const mark = document.createElement("em");
      mark.className = "shield-new";
      mark.textContent = " (from the shield catalogue, added for this worry)";
      item.append(mark);
    }
    if (shield.new === true) {
      const mark = document.createElement("em");
      mark.className = "shield-new";
      mark.textContent = " (not in the shield catalogue: check it before you rely on it)";
      item.append(mark);
    }
    return item;
  }

  /**
   * The facts above the gates, as [label, value] pairs. Empty ones are left out.
   *
   * :param map: The prescription map.
   * :return: The pairs.
   */
  static facts(map) {
    const registered = map.category !== PrescriptionRules.UNREGISTERED;
    const audience = { individual: "An individual or family (shields you can set up yourself)", organization: "An organization (shields the organization sets up)" }[map.audience];
    const checked = registered ? String(PrescriptionRules.getCategory(map.category).last_checked || "").slice(0, 10) || "date not recorded" : "";
    return [["For", audience], ["Who", map.subject], ["What to protect", map.protect],
      ["Root cause (STOP Rule)", map.stop_rule], ["The situation you face", map.start_threat],
      ["Worry type", registered ? App.label(map.category) : "Not in the knowledge base"],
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
        for (const id of App.targets(shield, gate, ids)) {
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
   * Write a prescription as plain text, for pasting into a message or a document. It holds what
   * the panel shows and nothing from the chat or the model settings.
   *
   * :param map: The prescription map.
   * :return: The text.
   */
  static asText(map) {
    const line = (shield, index) => `- ${shield.type ? `[${App.label(shield.type)}]` : `[Shield ${index + 1}]`} ${shield.name}: ${shield.summary}`
      + (shield.catalogue === true ? " (from the shield catalogue, added for this worry)" : "")
      + (shield.new === true ? " (not in the shield catalogue: check it before you rely on it)" : "");
    const stoppedBy = App.shieldsByGate(map);
    const parents = new Set(map.threats.flatMap((gate) => gate.next_threats || []));
    const parts = ["Your prescription", App.facts(map).map(([label, value]) => `${label}: ${value}`).join("\n")];
    if (map.category === PrescriptionRules.UNREGISTERED) {
      parts.push("This worry is not in the knowledge base. Check the shields before you rely on them.");
    }
    for (const gate of App.rows(map.threats).flat()) {
      const shields = stoppedBy.get(gate.id) || [];
      const lines = [`${gate.id}${gate.is_final ? " (final threat)" : ""}: ${gate.description}`, App.gateNote(shields, parents.has(gate.id)), ...shields.map(line)];
      if ((gate.next_threats || []).length) {
        lines.push(`If this happens, the chain moves on to ${App.idList(gate.next_threats)}`);
      }
      parts.push(lines.join("\n"));
    }
    parts.push("Worst cases");
    for (const item of map.worst_cases) {
      parts.push([item.description, ...(item.shields || []).map(line)].join("\n"));
    }
    parts.push("Made with Prescriptions for Peace of Mind: https://prescriptions-peace-of-mind.netlify.app");
    return parts.join("\n\n");
  }

  /**
   * Copy the prescription on the page as plain text and say whether it worked.
   *
   * :return: Whether the text reached the clipboard.
   */
  async copyPrescription() {
    if (!this.prescription) {
      return false;
    }
    let copied = true;
    try {
      await navigator.clipboard.writeText(App.asText(this.prescription));
    } catch {
      copied = false;
    }
    if (this.copyStatus) {
      this.copyStatus.textContent = copied ? "Copied. You can paste it anywhere." : "The browser did not allow copying. Select the prescription and press Ctrl+C.";
    }
    return copied;
  }

  /**
   * Draw the map panel from this.prescription.
   */
  renderMap() {
    const map = this.prescription;
    this.mapEmpty.hidden = Boolean(map);
    this.clearButton.hidden = !map;
    if (this.copyButton) {
      this.copyButton.hidden = !map;
    }
    if (this.copyStatus) {
      this.copyStatus.textContent = "";
    }
    this.mapBanner.hidden = !(map && map.category === PrescriptionRules.UNREGISTERED);
    this.mapWorstHeading.hidden = !map;
    if (!map) {
      this.mapMeta.replaceChildren();
      this.mapGates.replaceChildren();
      this.mapWorst.replaceChildren();
      return;
    }
    const meta = [];
    for (const [label, value] of App.facts(map)) {
      const line = document.createElement("p");
      const term = document.createElement("strong");
      term.textContent = `${label}: `;
      const text = document.createElement("span");
      text.textContent = value;
      line.append(term, text);
      meta.push(line);
    }
    this.mapMeta.replaceChildren(...meta);
    const stoppedBy = App.shieldsByGate(map);
    const parents = new Set(map.threats.flatMap((gate) => gate.next_threats || []));
    const rows = [];
    for (const row of App.rows(map.threats)) {
      if (rows.length) {
        rows.push(App.arrow(row, map.threats));
      }
      const line = document.createElement("div");
      line.className = "map-row";
      for (const gate of row) {
        const card = document.createElement("article");
        card.className = gate.is_final ? "gate final" : "gate";
        card.setAttribute("data-level", gate.id.charAt(5));
        const title = document.createElement("h4");
        title.textContent = `${gate.id}${gate.is_final ? " (final threat)" : ""}`;
        const text = document.createElement("p");
        text.textContent = gate.description;
        const shields = stoppedBy.get(gate.id) || [];
        const note = App.gateNote(shields, parents.has(gate.id));
        const label = document.createElement("p");
        label.className = "stops";
        const list = document.createElement("ul");
        label.textContent = note;
        shields.forEach((shield, index) => list.append(App.shieldItem(shield, index + 1)));
        card.append(title, text, label);
        if (shields.length) {
          card.append(list);
        }
        if ((gate.next_threats || []).length) {
          const next = document.createElement("p");
          next.className = "next";
          next.textContent = `If this happens, the chain moves on to ${App.idList(gate.next_threats)}`;
          card.append(next);
        }
        line.append(card);
      }
      rows.push(line);
    }
    this.mapGates.replaceChildren(...rows);
    const worst = [];
    for (const item of map.worst_cases) {
      const card = document.createElement("article");
      card.className = "worst";
      const text = document.createElement("p");
      text.textContent = item.description;
      const list = document.createElement("ul");
      (item.shields || []).forEach((shield, index) => list.append(App.shieldItem(shield, index + 1)));
      card.append(text, list);
      worst.push(card);
    }
    this.mapWorst.replaceChildren(...worst);
  }

  /**
   * Connect the page's own controls to the page object.
   */
  bind() {
    this.select.addEventListener("change", () => this.browseCategory(this.select.value));
    this.clearButton.addEventListener("click", () => this.clearPrescription());
    this.copyButton?.addEventListener("click", () => this.copyPrescription());
  }
}

App.page = new App();
App.page.bind();
