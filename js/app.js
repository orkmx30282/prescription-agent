// The page script. It keeps one page object, App.page, which the page's own controls,
// the assistant's actions (site-actions.js) and the mount (site.js) all use.
import { PrescriptionRules } from "./rules.js";
import { WorrySearch } from "./worry-search.js";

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
    this.copyTextButton = document.getElementById("copy-map-text");
    this.copyStatus = document.getElementById("copy-status");
    this.findForm = document.getElementById("find-form");
    this.findText = document.getElementById("find-text");
    this.findStatus = document.getElementById("find-status");
    this.findList = document.getElementById("find-list");
    this.findMore = document.getElementById("find-more");
    this.search = null;
    this.prescription = null;
    this.version = 0;
    this.refused = 0;
    this.choicePanel = document.getElementById("map-choice");
    this.choicePoints = document.getElementById("map-choice-points");
    this.choiceList = document.getElementById("map-choice-list");
    this.choiceHint = document.getElementById("map-choice-hint");
    this.choiceOthers = document.getElementById("map-choice-others");
    this.choiceOtherList = document.getElementById("map-choice-other-list");
    this.choiceStatus = document.getElementById("map-choice-status");
    this.choice = null;
    this.askStart = true;
    this.askGate = true;
    this.askedGate = false;
    this.askedStart = "";
    this.askedAll = "";
    this.brokenCalls = 0;
    this.readCatalogue = false;
    this.choiceShown = "";
    this.choiceBoxes = new Map();
    this.browsing = "";
    for (const [name, ids] of App.groups()) {
      const group = document.createElement("optgroup");
      group.setAttribute("label", name);
      ids.forEach((id) => group.append(new Option(App.label(id), id)));
      this.select.append(group);
    }
    this.renderMap();
  }

  /**
   * The worries of the full list by subject, so that a visitor can find one among more than a hundred.
   */
  static GROUPS = {
    "Scams and fraud": "phishing smishing impersonation_combined phone_scam romance_fraud sns_investment_fraud money_mule doorstep_scam fake_online_shop subscription_trap deepfake_scam fake_job_scam rental_marketplace_scam advance_fee_scam fake_demand_notice mail_check_fraud card_skimming online_extortion telecom_mis_selling",
    "Online accounts, devices and data": "service_breach sns_leakage account_takeover malware_infection online_defamation comms_outage account_suspension payment_outage crypto_asset_loss file_sharing_claim digital_legacy ai_agent_hijack fake_ai_tool slopsquatting ai_loss_of_control gnss_space_disruption",
    "Crime and personal safety": "car_theft bicycle_theft belongings_theft home_invasion stalker domestic_abuse sexual_offence child_safety bullying school_safety",
    "Disasters and weather": "natural_disaster storm_wind storm_flood landslide earthquake_shaking earthquake_collapse earthquake_fire mega_earthquake volcanic_eruption extreme_weather wildfire avalanche lightning_strike stranded_away_from_home vehicle_flood overseas_crisis nuclear_accident environmental_pollution",
    "Accidents and animals": "traffic_accident home_fire vehicle_fire home_accident carbon_monoxide water_accident public_transport_accident building_equipment attraction_accident crowd_crush drone_accident stroller_fall wall_collapse road_collapse lost_outdoors product_recall bear_damage wasp_nest dog_bite lost_pet",
    "Home, family and money": "family_care financial_elderly child_social_media child_support_unpaid inheritance_dispute neighbor_dispute home_lifeline_outage home_water_leak home_defect vacant_house eviction_no_home rental_deposit_dispute cost_of_living debt_spiral job_loss speculative_loss prepaid_supplier_failure",
    "Work, business and organizations": "ransomware bec_fraud data_leak_org it_vendor_risk service_outage website_compromise fake_remote_hire fraudulent_claims embezzlement business_theft antisocial_dealings business_disaster workplace_fire industrial_major_accident workplace_injury workplace_harassment workplace_violence fleet_accident tractor_rollover care_safety outbreak_business staff_shortage customer_bankruptcy client_nonpayment business_cost_rise business_succession booking_no_show event_cancellation wind_blown_structure artwork_damage trademark_conflict animal_disease aquaculture_loss",
  };

  /**
   * The groups with their category IDs in alphabetical order of name. A category that no group names
   * comes last, under "Other".
   *
   * :return: [[name, [id]]].
   */
  static groups() {
    const all = new Set(PrescriptionRules.categoryIds());
    const byName = (one, two) => App.label(one).localeCompare(App.label(two), "en");
    const rows = Object.entries(App.GROUPS).map(([name, ids]) => [name, ids.split(" ").filter((id) => all.delete(id)).sort(byName)]);
    return [...rows, ["Other", [...all].sort(byName)]].filter(([, ids]) => ids.length);
  }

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
      choice: this.prescription && this.choice ? structuredClone(this.choice) : null,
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
    nodes.push(this.drawButtons(id));
    for (const gate of App.gatesToBrowse(data)) {
      const block = document.createElement("div");
      block.className = "kb-gate";
      const title = document.createElement("h4");
      title.textContent = gate.gate;
      const list = document.createElement("ul");
      gate.shields.forEach((shield, index) => list.append(App.shieldItem(shield, index + 1)));
      if (!gate.shields.length) {
        const item = document.createElement("li");
        item.textContent = App.gateNote([], !gate.id.startsWith("Gate A"));
        list.append(item);
      }
      block.append(title, list);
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
   * A category's gates with each shield at the gate it keeps from happening, as the prescription
   * shows them. The knowledge base stores a shield at the gate before.
   *
   * :param data: PrescriptionRules.getCategory's answer.
   * :return: [{id, gate, shields}] in order, gate being the ID and the threat.
   */
  static gatesToBrowse(data) {
    const links = PrescriptionRules.chainLinks(data.id) || new Map();
    const words = new Map(data.gates.map((gate) => [String(gate.gate).split(":")[0].trim(), gate]));
    const ids = [...new Set([...words.keys(), ...links.keys(), ...[...links.values()].flat()])];
    const place = (id) => PrescriptionRules.parseId(id) || { letter: "Z", number: "" };
    ids.sort((one, two) => place(one).letter.localeCompare(place(two).letter) || Number(place(one).number || 0) - Number(place(two).number || 0));
    const main = PrescriptionRules.mainAudience(data.id);
    const audiences = [main, main === "organization" ? "individual" : "organization"];
    const wordsOf = (id) => {
      for (const audience of audiences) {
        const found = PrescriptionRules.gateWords(data.id, id, audience)
          || PrescriptionRules.firstGates(data.id, audience).find((point) => `Gate ${point.id}` === id)?.words;
        if (found) return found;
      }
      return "";
    };
    const stoppedBy = App.shieldsByGate({ threats: ids.map((id) => ({ id, shields: words.get(id)?.shields || [], next_threats: links.get(id) || [] })) });
    return ids.map((id) => ({
      id,
      gate: words.get(id)?.gate || `${id}: ${wordsOf(id)}`,
      shields: stoppedBy.get(id) || [],
    }));
  }

  /**
   * Buttons that draw a registered worry's prescription with no model and no key: one, or one for
   * each audience when the worry has a prescription for both.
   *
   * :param id: The category ID.
   * :param others: The next closest worries, passed on to the prescription.
   * :param explain: Whether to say that no AI service is needed.
   * :return: The element with the buttons.
   */
  drawButtons(id, others = [], explain = true) {
    const audiences = Object.keys(PrescriptionRules.AUDIENCES)
      .filter((audience) => PrescriptionRules.assemble({ category: id, audience, starting_points: [] }).ok);
    const box = document.createElement("div");
    box.className = "kb-draw";
    const row = document.createElement("div");
    row.className = "kb-draw-row";
    for (const audience of audiences) {
      const button = document.createElement("button");
      button.setAttribute("type", "button");
      button.textContent = audiences.length > 1
        ? `Get this prescription for ${audience === "organization" ? "an organization" : "an individual or family"}`
        : "Get this prescription";
      button.addEventListener("click", () => this.drawFromKb(id, audience, others));
      row.append(button);
    }
    box.append(row);
    if (explain) {
      const note = document.createElement("p");
      note.textContent = "Free, with no sign-up.";
      box.append(note);
    }
    return box;
  }

  /**
   * Draw a registered worry from its usual starting points, as the visitor asked on the page.
   *
   * :param id: The category ID.
   * :param audience: "individual" or "organization".
   * :param others: The next closest worries, which the page offers under "Not your worry?".
   * :return: {ok: true, ...} or {ok: false, reason}.
   */
  drawFromKb(id, audience, others = []) {
    const starts = PrescriptionRules.usualStarts(id, audience).map((point) => point.id);
    return this.drawRegistered({ category: id, audience, subject: "", protect: "", starting_points: starts, other_worries: others }, { checkFit: false });
  }

  /**
   * What the page says when a search has no list of worries to offer, or needs a word first.
   */
  static FIND_NOTES = {
    crisis: "This page cannot help with this, but people can, and you deserve their support. If you are in danger now, call 911 (US), 999 (UK) or 000 (Australia). To talk to someone at any hour: call or text 988 (US), call Samaritans on 116 123 (UK and Ireland), or call Lifeline on 13 11 14 (Australia).",
    empty: "Write a few words first, for example: scam call from my bank.",
    language: "Please write your worry in English here. Our AI agents above read any language.",
    medical: "This site does not cover a person's own illness, symptoms or medicines. Please ask a doctor or pharmacist.",
    none: "We do not have a prescription ready for this one. Try other words, or ask our AI agents above.",
    found: "Choose the match closest to your worry to get its prescription.",
  };

  /**
   * Start another worry: empty the worry box, its list and the prescription, as "New worry" does in
   * the assistant's chat.
   */
  clearFind() {
    this.findText.value = "";
    this.findStatus.textContent = "";
    this.findList.replaceChildren();
    this.findMore.hidden = true;
    this.clearPrescription();
    this.findText.focus?.();
  }

  /**
   * Show the registered worries closest to the visitor's words, each with its draw buttons.
   * No model is called and no request is sent.
   *
   * :param text: The worry.
   * :return: {kind, ids} from WorrySearch.find.
   */
  findWorry(text) {
    this.search = this.search || new WorrySearch(Object.fromEntries(PrescriptionRules.categoryIds().map((id) => [id, App.label(id)])));
    const found = this.search.find(text);
    this.findStatus.textContent = App.FIND_NOTES[found.kind];
    const ids = found.kind === "found" ? found.ids : [];
    const items = ids.map((id) => {
      const item = document.createElement("li");
      const name = document.createElement("h3");
      name.textContent = App.label(id);
      const words = document.createElement("p");
      words.textContent = PrescriptionRules.getCategory(id).definition || "";
      item.append(name, words, this.drawButtons(id, ids.filter((other) => other !== id), false));
      return item;
    });
    this.findList.replaceChildren(...items);
    this.findMore.hidden = !ids.length;
    return found;
  }

  /**
   * Draw a registered worry's prescription from the agent's choices. The page builds it from the
   * knowledge base (PrescriptionRules.assemble).
   *
   * :param choice: {category, audience, subject, protect, starting_points, other_worries}.
   * :return: {ok: true, version, ...what the agent needs for its reply} or {ok: false, reason}.
   */
  drawRegistered(choice, { checkFit = true } = {}) {
    // A call that arrives as scraps of punctuation (feared_harm ":" or "),],", no starting point) is
    // not a choice to talk about: say it came through broken and show the plain form, twice. A third
    // broken call is drawn from the worry's usual starting points, so the agent cannot go round in
    // circles and the visitor still gets a prescription.
    const scrap = (value) => !/[\p{L}\p{N}]/u.test(Array.isArray(value) ? value.join(" ") : String(value ?? ""));
    if (checkFit && scrap(choice?.feared_harm) && (scrap(choice?.starting_points) || scrap(choice?.subject) || scrap(choice?.protect))) {
      this.brokenCalls += 1;
      const plain = `Your call to draw ${choice?.category || "the prescription"} arrived broken: its fields hold only punctuation (feared_harm ${JSON.stringify(String(choice?.feared_harm ?? ""))}). Send it again with plain values, for example feared_harm "D", starting_points ["A2"], subject "Your child", protect "your child", taking the gate ids from compare_worries.`;
      if (this.brokenCalls <= 2) return { ok: false, reason: `Nothing is drawn yet. ${plain}` };
      // The category and the audience still came through: draw that worry from its usual starting
      // points rather than stop, and let the visitor change them on the page. The feared harm cannot
      // be checked here, because it never arrived.
      if (PrescriptionRules.categoryIds().includes(choice?.category)) {
        const starts = PrescriptionRules.usualStarts(choice.category, choice.audience).map((point) => point.id);
        const drawn = this.drawRegistered({ ...choice, feared_harm: "", starting_points: starts.length ? starts : ["all"] }, { checkFit: false });
        if (drawn.ok) {
          return { ...drawn, note: "Your call arrived broken three times, so the page drew this worry from its usual starting points. Tell the visitor they can change the starting points or the worry on the page." };
        }
        return drawn;
      }
      return this.refuse({ ok: false, reason: plain });
    }
    // Smaller models sometimes send an empty or garbled choice for a worry that names its start.
    // Ask, with the starting points to pick from, twice at most; it is not counted as a refused draft.
    const points = PrescriptionRules.startingPoints(choice?.category, choice?.audience);
    const sent = (choice?.starting_points || []).map((item) => String(item).trim());
    const named = sent.some((item) => /^all$/i.test(item) || points.some((point) => point.id === /\bA[0-9]*\b/.exec(item)?.[0]));
    const broken = PrescriptionRules.isBroken(choice?.subject) || PrescriptionRules.isBroken(choice?.protect);
    const asked = this.askedStart.split(" ").filter((id) => id === choice?.category).length;
    if (this.askStart && points.length > 1 && (!named || broken) && asked < 2) {
      this.askedStart += ` ${choice.category}`;
      const harmIds = PrescriptionRules.harms(choice?.category, choice?.audience).map((harm) => harm.id);
      const misplaced = sent.filter((item) => harmIds.includes(String(item).replace(/^Gate\s+/i, "").toUpperCase()));
      const note = misplaced.length ? ` ${misplaced.join(", ")} is a harm, not a starting point: put the feared one in feared_harm.` : "";
      return { ok: false, reason: `Nothing is drawn yet: starting_points names no starting point of ${choice.category}.${note} Pick only those the visitor's words describe: ${points.map((point) => `${point.id} (${point.words.slice(0, 110)})`).join("; ")}. If the words name no cause at all, send ["all"]. Call it again with every field filled in.` };
    }
    // The shield catalogue is only for a worry that is not registered. An agent that read it and then
    // falls back on a registered worry had seen that none fits: ask once, with the definition.
    if (checkFit && this.askStart && this.readCatalogue && PrescriptionRules.categoryIds().includes(choice?.category)) {
      this.readCatalogue = false;
      return { ok: false, reason: `Nothing is drawn yet: you read the shield catalogue, which is only for a worry that is not registered, and then chose ${choice.category}: "${PrescriptionRules.getCategory(choice.category).definition}" If that is not the danger the visitor fears, draw it as unregistered: draft the map and call show_prescription. If it is, send this call again.` };
    }
    // ["all"] draws every cause, so a worry that names one cause ("the summer heat") would also get
    // the others. Show the causes once; a second ["all"] is sent back once more with a short reminder
    // to keep only the causes in the visitor's words. A third ["all"] is drawn from the worry's usual
    // starting points, so the agent cannot go round in circles.
    const allSent = sent.length > 0 && sent.every((item) => /^all$/i.test(item));
    const allAsked = this.askedAll.split(" ").filter((id) => id === choice?.category).length;
    if (checkFit && this.askStart && allSent && points.length > 1 && asked === 0 && allAsked < 2) {
      this.askedAll += ` ${choice.category}`;
      if (allAsked === 0) {
        return { ok: false, reason: `Nothing is drawn yet: ["all"] draws every starting point of ${choice.category}: ${points.map((point) => `${point.id} (${point.words.slice(0, 110)})`).join("; ")}. If the visitor's words name any of these causes, send only those. Leave out a starting point about a device, place or target the visitor's words do not mention (a phone, when they speak only of a PC). Send ["all"] again only if they name none of them.` };
      }
      return { ok: false, reason: `Nothing is drawn yet: ["all"] came again for ${choice.category}. Read the visitor's words once more and send in starting_points only the ids from the list you were given whose cause those words describe; leave out every other one. If one cause is named, send that one alone. If the danger the visitor fears is not the one in this definition, draw it as unregistered: "${PrescriptionRules.getCategory(choice.category).definition}" If it is, and only the cause is missing from the list, keep ${choice.category} and send ["all"].` };
    }
    if (checkFit && this.askStart && allSent && points.length > 1 && allAsked >= 2) {
      const starts = PrescriptionRules.usualStarts(choice.category, choice.audience).map((point) => point.id);
      const drawn = this.drawRegistered({ ...choice, starting_points: starts });
      return drawn.ok ? { ...drawn, note: "[\"all\"] came three times, so the page drew this worry from its usual starting points. Tell the visitor they can change the starting points on the page." } : drawn;
    }
    // A pet's worry drawn from a people's category gives a child's window or a bath for a cat.
    if (PrescriptionRules.animalOnly(choice)) {
      return this.refuse({ ok: false, reason: `Nothing is drawn: ${choice.category} is about people, but the visitor's worry is about an animal (${String(choice.protect || choice.subject || "").slice(0, 40)}). Draw a map with category "unregistered" with show_prescription: subject "You", and the animal in protect.` });
    }
    // A worry is chosen for what the visitor fears, not for a word it shares with the cause: the
    // agent names the gate whose threat that is, and a worry without such a gate does not fit.
    const harms = PrescriptionRules.harms(choice?.category, choice?.audience);
    const feared = /\b[A-Za-z][0-9]*\b/.exec(String(choice?.feared_harm || "").replace(/^\s*Gate\s+/i, ""))?.[0]?.toUpperCase();
    if (checkFit && harms.length && !harms.some((harm) => harm.id === feared)) {
      // Smaller models sometimes swap the two fields: a starting point in feared_harm, a harm in
      // starting_points. Say so, so that the next call is right.
      const entry = PrescriptionRules.startingPoints(choice?.category, choice?.audience).some((point) => point.id === feared);
      const swapped = entry ? ` ${feared} is a starting point: put it in starting_points, not in feared_harm.` : "";
      return { ok: false, reason: `Nothing is drawn yet: feared_harm must name the gate of ${choice.category} whose threat is what the visitor fears: ${harms.map((harm) => `${harm.id} (${harm.kind}: ${harm.threat.slice(0, 110)})`).join("; ")}.${swapped} If none of these is what the visitor fears, ${choice.category} is not the visitor's worry: compare others, or draw it as unregistered.` };
    }
    const built = PrescriptionRules.assemble(choice);
    if (!built.ok) {
      return this.refuse(built);
    }
    const others = (choice.other_worries || []).filter((id, index, list) => id !== choice.category && list.indexOf(id) === index
      && PrescriptionRules.assemble({ ...choice, category: id, starting_points: [] }).ok).slice(0, 2);
    this.choice = { category: choice.category, audience: choice.audience, subject: built.map.subject, protect: built.map.protect, ...(feared ? { feared_harm: feared } : {}), starting_points: built.starting_points, other_worries: others };
    this.draw(built.map);
    const names = (list) => (list || []).map((shield) => shield.name);
    const now = PrescriptionRules.ifHappeningNow(choice.category, choice.audience, built.starting_points);
    // Tell the agent what the visitor can change on the page, so that it does not offer a choice of
    // starting points for a worry that has only one (field test, 2026-12-20).
    const changeable = [
      PrescriptionRules.startingPoints(choice.category, choice.audience).length > 1 ? "the starting points" : "",
      others.length ? "the worry" : "",
    ].filter(Boolean).join(" or ");
    return {
      ok: true,
      version: this.version,
      ...(now ? { say_first_if_it_has_already_happened: now } : {}),
      ...(changeable ? { can_change_on_the_page: changeable } : {}),
      root_cause: built.map.stop_rule,
      gates: built.map.threats.map((gate) => ({ id: gate.id, threat: gate.description, shields: names(gate.shields) })),
      worst_cases: built.map.worst_cases.map((item) => ({ threat: item.description, shields: names(item.shields) })),
    };
  }

  /**
   * Draw again after the visitor changes a starting point or picks another worry on the page.
   * No model is called.
   *
   * :param change: The parts of the choice that change.
   */
  changeChoice(change) {
    const result = PrescriptionRules.assemble({ ...this.choice, ...change });
    if (!result.ok) {
      return;
    }
    this.choice = { ...this.choice, ...change, starting_points: result.starting_points };
    this.prescription = result.map;
    this.version += 1;
    this.renderMap();
    if (this.choiceStatus) {
      this.choiceStatus.textContent = "The prescription below has been updated.";
    }
  }

  /**
   * Draw an unregistered worry's map, which the agent writes itself, if it passes the site's rules.
   * A map for a registered worry is built from the knowledge base instead: only its choices count.
   *
   * :param map: The prescription map.
   * :return: {ok: true, version, gates, shields} or {ok: false, reason, problems}.
   */
  showPrescription(map) {
    if (map?.category !== PrescriptionRules.UNREGISTERED && PrescriptionRules.categoryIds().includes(map?.category)) {
      const drawn = PrescriptionRules.fixGateIds(map).threats;
      const known = PrescriptionRules.startingPoints(map.category, map.audience).map((point) => point.id);
      const points = (Array.isArray(drawn) ? drawn : []).map((gate) => String(gate?.id || "").replace(/^Gate /, "").trim()).filter((id) => known.includes(id));
      // A whole map already names the gates the agent drew, so it is not asked which one is feared.
      return this.drawRegistered({ ...map, starting_points: points }, { checkFit: false });
    }
    // Smaller models often slip in the form of a draft (links, levels, catalogue names). Mend the
    // form here, so a refusal is left for what the agent has to think about again.
    map = PrescriptionRules.fixGateIds(PrescriptionRules.fixSubject(map));
    const unsure = this.askGate ? this.askWhichGate(map) : null;
    if (unsure) {
      return unsure;
    }
    map = PrescriptionRules.tidyDraft(PrescriptionRules.nameOwnGate(map));
    map = PrescriptionRules.restoreKbNames(PrescriptionRules.dropPlaceholders(map));
    map = PrescriptionRules.mergeWorstCases(PrescriptionRules.dedupeShields(map));
    const check = PrescriptionRules.check(map);
    // A missing shield type is asked for once; after that the draft is drawn with the gap shown.
    const typesOnly = !check.ok && (check.problems || []).every((line) => / has no type\. /.test(line));
    if (!check.ok && !(typesOnly && this.refused >= 1)) {
      return this.refuse(check);
    }
    this.choice = null;
    this.draw(map);
    const shields = map.threats.reduce((sum, gate) => sum + (gate.shields || []).length, 0);
    return { ok: true, version: this.version, gates: map.threats.length, shields: shields };
  }

  /**
   * Ask once about defense shields that sit at one gate and name the next, the worst case or no gate:
   * one that prevents the first threat and one that stops the second look the same. The same question
   * covers shields whose own words show they come after their gate's threat (PrescriptionRules.shieldsAfterThreat)
   * and gates that look wrong in themselves (PrescriptionRules.doubtfulGates).
   * It is not counted as a refused draft.
   *
   * :param map: The draft.
   * :return: {ok: false, reason} the first time a draft has such shields, else null.
   */
  askWhichGate(map) {
    const unsure = PrescriptionRules.shieldsNamingNext(map).filter((item) => item.kind === "defense");
    const late = PrescriptionRules.shieldsAfterThreat(map).filter((item) => !unsure.some((other) => other.shield === item.shield));
    const doubtful = PrescriptionRules.doubtfulGates(map);
    if (map?.category !== PrescriptionRules.UNREGISTERED || !(unsure.length || late.length || doubtful.length) || this.askedGate) {
      return null;
    }
    this.askedGate = true;
    const lines = unsure.map(({ gate, shield, target }) => `"${String(shield.name || "").slice(0, 60)}" is listed at ${gate.id} (${gate.description}) but ${target ? `names ${target}` : "names no gate"}. If it keeps ${gate.id}'s threat from happening, name ${gate.id}. If it works only after ${gate.id} has happened, list it at the later gate whose threat it stops and name that gate.`);
    for (const { gate, shield, why } of late) {
      const name = `"${String(shield.name || "").slice(0, 60)}"`;
      lines.push(why === "backup"
        ? `${name} is listed at ${gate.id} (${gate.description}), but it works only after that has happened. List it at the later gate whose threat it stops, and name that gate.`
        : `${name} only makes the harm smaller; it does not keep ${gate.id}'s threat from happening. Leave it out, or replace it with a shield that does.`);
    }
    for (const { gate, why } of doubtful) {
      lines.push(why === "preventable"
        ? `${gate.id} is "${gate.description}". Can a device, a setting or a contract keep that from happening? If so, make the outside cause Gate A and this event Gate B, with its shields there.`
        : `${gate.id} joins two threats: "${gate.description}". Write one threat per gate: split it into two gates, one after the other if the first leads to the second, side by side if not.`);
    }
    return { ok: false, reason: `Nothing is drawn yet. ${lines.join(" ")} Then call show_prescription again.` };
  }

  /**
   * Count a refused draft, and after a few tell the agent to stop.
   *
   * :param check: {ok: false, reason}.
   * :return: The same answer, with the advice to stop when it is time.
   */
  refuse(check) {
    this.refused += 1;
    if (this.refused >= App.MAX_REFUSED) {
      check.reason += ` This is refused draft ${this.refused}. Stop trying: draw nothing, tell the visitor the main problems in two short lines, and suggest a larger model in the AI model settings.`;
    }
    return check;
  }

  /**
   * Put a checked map on the page and bring it into view.
   *
   * :param map: The map.
   */
  draw(map) {
    this.refused = 0;
    this.askedGate = false;
    this.askedStart = "";
    this.askedAll = "";
    this.brokenCalls = 0;
    this.readCatalogue = false;
    this.prescription = map;
    this.version += 1;
    this.renderMap();
    App.showMapHeading();
  }

  /**
   * Show what the prescription assumes, so the visitor can put it right: the starting points as
   * checkboxes and the next closest worries as buttons.
   */
  renderChoice() {
    if (!this.choicePanel) {
      return;
    }
    const choice = this.prescription && this.choice;
    const points = choice ? PrescriptionRules.startingPoints(choice.category, choice.audience) : [];
    const several = points.length > 1;
    this.choicePanel.hidden = !(several || choice?.other_worries.length);
    if (this.choiceStatus) {
      this.choiceStatus.textContent = "";
    }
    this.choicePoints.hidden = !several;
    this.choiceOthers.hidden = !choice?.other_worries.length;
    const shown = choice ? `${choice.category}|${choice.audience}` : "";
    // The same boxes stay in place, so the keyboard focus is not lost when the map is redrawn.
    if (shown !== this.choiceShown) {
      this.choiceShown = shown;
      this.choiceBoxes = new Map();
      const rows = (several ? points : []).map((point) => {
        const label = document.createElement("label");
        const box = document.createElement("input");
        box.setAttribute("type", "checkbox");
        box.addEventListener("change", () => this.choosePoints(point.id, box.checked));
        const text = document.createElement("span");
        text.textContent = point.words.charAt(0).toUpperCase() + point.words.slice(1);
        label.append(box, text);
        this.choiceBoxes.set(point.id, box);
        return label;
      });
      this.choiceList.replaceChildren(...rows);
      const others = (choice?.other_worries || []).map((id) => {
        const button = document.createElement("button");
        button.setAttribute("type", "button");
        button.textContent = App.label(id);
        button.addEventListener("click", () => this.changeChoice({ category: id, starting_points: [], other_worries: [this.choice.category, ...this.choice.other_worries.filter((other) => other !== id)] }));
        return button;
      });
      this.choiceOtherList.replaceChildren(...others);
    }
    for (const [id, box] of this.choiceBoxes) {
      box.checked = Boolean(choice?.starting_points.includes(id));
    }
    const broad = several && choice.starting_points.length > 1 && String(choice.starting_points) === String(PrescriptionRules.usualStarts(choice.category, choice.audience).map((point) => point.id));
    this.choiceHint.textContent = broad || (several && choice.starting_points.length === points.length)
      ? "Several causes are drawn. Keep only the ones that apply to you, or add another."
      : "Change this if it is not what you meant. The prescription is redrawn at once, without another AI call.";
  }

  /**
   * Turn one starting point on or off. The last one stays on: a prescription needs a start.
   *
   * :param id: The starting point, such as "A1".
   * :param on: Whether it applies.
   */
  choosePoints(id, on) {
    const points = this.choice.starting_points.filter((item) => item !== id).concat(on ? [id] : []);
    if (!points.length) {
      this.choiceBoxes.get(id).checked = true;
      this.choiceStatus.textContent = "At least one must stay selected. Select another one first.";
      return;
    }
    this.changeChoice({ starting_points: points });
  }

  /**
   * Take the map off the page.
   *
   * :return: The new state.
   */
  clearPrescription() {
    this.brokenCalls = 0;
    this.readCatalogue = false;
    if (this.prescription) {
      this.prescription = null;
      this.choice = null;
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
    arrow.textContent = `▼ If ${App.idList(above)} is breached, the chain moves on to ${App.idList(below)}`;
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
    tag.textContent = shield.type ? `[${App.label(shield.type)}${shield.inferred ? ", inferred" : ""}]` : "[Type not given]";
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
    const same = App.sameRecovery(map.worst_cases);
    const line = (shield) => `- ${shield.type ? `[${App.label(shield.type)}${shield.inferred ? ", inferred" : ""}]` : "[Type not given]"} ${shield.name}: ${shield.summary}`
      + (shield.catalogue === true ? " (from the shield catalogue, added for this worry)" : "")
      + (shield.new === true ? " (not in the shield catalogue: check it before you rely on it)" : "");
    const stoppedBy = App.shieldsByGate(map);
    const parents = new Set(map.threats.flatMap((gate) => gate.next_threats || []));
    const parts = ["Your prescription", App.facts(map).map(([label, value]) => `${label}: ${value}`).join("\n")];
    if (map.category === PrescriptionRules.UNREGISTERED) {
      parts.push("AI-generated draft, not yet reviewed by a person: this worry is not in the knowledge base. Check the shields before you rely on them.");
    }
    for (const gate of App.rows(map.threats).flat()) {
      const shields = stoppedBy.get(gate.id) || [];
      const lines = [`${gate.id}${gate.is_final ? " (last gate)" : ""}: ${gate.description}`, App.gateNote(shields, parents.has(gate.id)), ...shields.map(line)];
      if ((gate.next_threats || []).length) {
        lines.push(`If this happens, the chain moves on to ${App.idList(gate.next_threats)}`);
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

  /**
   * Write a prescription as HTML with its boxes and colors, for pasting into Word, Google Docs or
   * an email. The styles are written on each element, because a pasted page has no style sheet,
   * and the boxes are tables, which those programs keep. It holds the same words as asText.
   *
   * :param map: The prescription map.
   * :return: The HTML.
   */
  static asHtml(map) {
    const esc = (text) => String(text ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    const p = (html, style = "") => `<p style="margin:0 0 6px;${style}">${html}</p>`;
    const mark = (text) => `<em style="color:#92400e"> ${text}</em>`;
    const item = (shield) => `<strong style="color:#1d4ed8">${esc(shield.type ? `[${App.label(shield.type)}${shield.inferred ? ", inferred" : ""}]` : "[Type not given]")}</strong> <strong>${esc(shield.name)}</strong>: ${esc(shield.summary)}`
      + (shield.catalogue === true ? mark("(from the shield catalogue, added for this worry)") : "")
      + (shield.new === true ? mark("(not in the shield catalogue: check it before you rely on it)") : "");
    // Word hangs a list's bullets outside the box, so each shield is a paragraph with its own bullet.
    const list = (items) => items.map((html) => p(`• ${html}`)).join("");
    const box = (html, color, background) => `<td width="50%" valign="top" style="font-family:Arial,sans-serif;color:#1f2328;border:2px solid ${color};background:${background};padding:10px 12px">${html}</td>`;
    const table = (cells) => `<table width="100%" cellspacing="6" style="width:100%;border-collapse:separate;border-spacing:6px"><tr>${cells.join("")}</tr></table>`;
    const stoppedBy = App.shieldsByGate(map);
    const parents = new Set(map.threats.flatMap((gate) => gate.next_threats || []));
    const parts = ['<h2 style="margin:0 0 8px">Your prescription</h2>', ...App.facts(map).map(([label, value]) => p(`<strong>${esc(label)}:</strong> ${esc(value)}`))];
    if (map.category === PrescriptionRules.UNREGISTERED) {
      parts.push(p("<strong>AI-generated draft, not yet reviewed by a person:</strong> this worry is not in the knowledge base. Check the shields before you rely on them.", "color:#92400e"));
    }
    App.rows(map.threats).forEach((row, at) => {
      if (at) {
        parts.push(p(esc(App.arrow(row, map.threats).textContent), "text-align:center;color:#1d4ed8;font-weight:bold"));
      }
      const cells = row.map((gate) => {
        const shields = stoppedBy.get(gate.id) || [];
        const next = (gate.next_threats || []).length ? p(`If this happens, the chain moves on to ${esc(App.idList(gate.next_threats))}`, "color:#59636e;font-size:90%") : "";
        return box(p(`<strong>${esc(gate.id)}${gate.is_final ? " (last gate)" : ""}</strong>`) + p(esc(gate.description))
          + p(`<strong>${esc(App.gateNote(shields, parents.has(gate.id)))}</strong>`, "color:#59636e;font-size:90%") + list(shields.map(item)) + next,
        gate.is_final ? "#991b1b" : "#1d4ed8", gate.is_final ? "#fef2f2" : "#ffffff");
      });
      // Two boxes side by side still fit a printed page.
      for (let from = 0; from < cells.length; from += 2) {
        parts.push(table(cells.slice(from, from + 2)));
      }
    });
    parts.push('<h3 style="color:#991b1b;margin:12px 0 4px">\u{1F480} Worst cases</h3>');
    const same = App.sameRecovery(map.worst_cases);
    map.worst_cases.forEach((worst, index) => {
      parts.push(table([box(p(esc(worst.description)) + list(same[index] ? [esc(same[index])] : (worst.shields || []).map(item)), "#fca5a5", "#fef2f2")]));
    });
    parts.push(p('Made with Prescriptions for Peace of Mind: <a href="https://prescriptions-peace-of-mind.netlify.app">https://prescriptions-peace-of-mind.netlify.app</a>'));
    return `<div style="font-family:Arial,sans-serif;color:#1f2328">${parts.join("")}</div>`;
  }

  /**
   * Copy the prescription on the page and say whether it worked. The clipboard holds it twice:
   * with its boxes and colors for Word or an email, and as plain text for a chat or a text file.
   * The program it is pasted into picks one. "Copy as text" leaves out the boxes and colors.
   *
   * :param textOnly: Whether to copy the plain text alone.
   * :return: Whether the prescription reached the clipboard.
   */
  async copyPrescription(textOnly = false) {
    if (!this.prescription) {
      return false;
    }
    let copied = true;
    try {
      const text = App.asText(this.prescription);
      if (!textOnly && typeof ClipboardItem === "function" && navigator.clipboard.write) {
        const as = (type, content) => ({ [type]: new Blob([content], { type }) });
        await navigator.clipboard.write([new ClipboardItem({ ...as("text/html", App.asHtml(this.prescription)), ...as("text/plain", text) })]);
      } else {
        await navigator.clipboard.writeText(text);
      }
    } catch {
      copied = App.copyOldWay(App.asText(this.prescription), textOnly ? "" : App.asHtml(this.prescription));
    }
    if (this.copyStatus) {
      this.copyStatus.textContent = copied ? "Copied. You can paste it anywhere." : "The browser did not allow copying. Select the prescription and press Ctrl+C.";
    }
    return copied;
  }

  /**
   * Copy without the clipboard API, which a page shown inside another page or an older browser may
   * not be allowed to use.
   *
   * :param text: The plain text.
   * :param html: The same with boxes and colors, or "" for text only.
   * :return: Whether the browser copied it.
   */
  static copyOldWay(text, html) {
    if (typeof document.execCommand !== "function") return false;
    let set = false;
    const fill = (event) => {
      event.preventDefault();
      event.clipboardData.setData("text/plain", text);
      if (html) event.clipboardData.setData("text/html", html);
      set = true;
    };
    // Some browsers copy only when something is selected.
    const box = document.createElement("textarea");
    box.value = text;
    box.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    const focused = document.activeElement;
    document.body.append(box);
    box.select();
    document.addEventListener("copy", fill);
    try {
      return document.execCommand("copy") && set;
    } catch {
      return false;
    } finally {
      document.removeEventListener("copy", fill);
      box.remove();
      focused?.focus?.();
    }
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
    if (this.copyTextButton) {
      this.copyTextButton.hidden = !map;
    }
    if (this.copyStatus) {
      this.copyStatus.textContent = "";
    }
    this.mapBanner.hidden = !(map && map.category === PrescriptionRules.UNREGISTERED);
    this.mapWorstHeading.hidden = !map;
    this.renderChoice();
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
        title.textContent = `${gate.id}${gate.is_final ? " (last gate)" : ""}`;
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
    const same = App.sameRecovery(map.worst_cases);
    for (const [at, item] of map.worst_cases.entries()) {
      const card = document.createElement("article");
      card.className = "worst";
      const text = document.createElement("p");
      text.textContent = item.description;
      const list = document.createElement("ul");
      if (same[at]) {
        const note = document.createElement("li");
        note.textContent = same[at];
        list.append(note);
      } else {
        (item.shields || []).forEach((shield, index) => list.append(App.shieldItem(shield, index + 1)));
      }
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
    this.findForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      this.findWorry(this.findText.value);
    });
    document.getElementById("find-clear")?.addEventListener("click", () => this.clearFind());
    this.clearButton.addEventListener("click", () => this.clearPrescription());
    this.copyButton?.addEventListener("click", () => this.copyPrescription());
    this.copyTextButton?.addEventListener("click", () => this.copyPrescription(true));
  }
}

App.page = new App();
App.page.bind();
