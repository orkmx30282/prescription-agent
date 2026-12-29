// Finds the registered worries closest to a visitor's own words, with no model and no request:
// a word match against the knowledge base's keywords, names, definitions and threats. It only
// suggests; the visitor chooses. This module has no DOM code.
import { KB } from "./kb-data.js";
import { PrescriptionRules } from "./rules.js";

/**
 * Ranks the registered worries by the words they share with a text.
 */
export class WorrySearch {
  /**
   * Below this score a worry shares too little with the text to be suggested.
   */
  static MIN_SCORE = 0.9;

  /**
   * Words that say nothing about which worry it is.
   */
  static COMMON = new Set(("a an the and or of to in on for with at by from is are was were be been am my our your we i it its this that these those they their he she "
    + "his her him have has had not no as if could would may might can will do does did just get got gets worry worried worries worrying afraid scared fear concern concerned "
    + "about me us you what when how who where why there than then so but into out up over after before while one more some any all very really much many also because "
    + "someone something thing things people person want wants need happen happens happened says said tell told make made go goes going keep like").split(" "));

  /**
   * Everyday words that the knowledge base does not use for these worries.
   */
  static EVERYDAY = {
    phone_scam: "pin grandma grandmother grandpa grandfather grandson nephew scammer scammed stranger called caller arrested bail voicemail",
    account_takeover: "hacked hacker hackers unauthorized password login identity",
    data_leak_org: "confidential leak leaked leaks breach unauthorized wrong recipient",
    ransomware: "breach unauthorized stolen hackers locked files bitcoin encrypted",
    malware_infection: "hacked hacker hackers virus spyware popup infected",
    phishing: "phishing email confirm details link clicked typed password netflix paypal",
    smishing: "text message parcel package delivery link toll sms",
    impersonation_combined: "amazon microsoft support callback refund",
    romance_fraud: "tinder dating boyfriend girlfriend gift cards met online lover",
    online_defamation: "fake profile photos reviews rumors rumours lies posted slander pretending",
    online_extortion: "naked nude pictures photos threaten threatens blackmail sextortion intimate",
    fake_online_shop: "bought ordered website never arrived sneakers counterfeit order",
    subscription_trap: "trial cancel charging charged monthly renew membership",
    rental_marketplace_scam: "craigslist apartment listing tickets buyer seller deposit",
    fake_job_scam: "recruiter training fee home typing hired",
    advance_fee_scam: "lottery prize won inheritance tax fee first",
    fake_demand_notice: "collector debt letter loan never took bill invoice court order",
    money_mule: "receive transfer pass account commission",
    doorstep_scam: "door roofer contractor salesman knocked knocks repairman",
    deepfake_scam: "voice clone cloned sounded",
    sns_investment_fraud: "whatsapp group stock tips guaranteed returns celebrity",
    crypto_asset_loss: "bitcoin crypto wallet exchange coins",
    speculative_loss: "gambling casino betting trading addicted stocks",
    home_invasion: "climb window broken burglar burglars burglary burgled robbed robber intruder thief thieves house",
    vacant_house: "inherited empty abandoned old house squatters",
    car_theft: "car truck stolen thief thieves drive keyless catalytic converter carjack",
    bicycle_theft: "bike ebike scooter lock",
    belongings_theft: "purse wallet pickpocket phone backpack bag snatched left",
    mail_check_fraud: "mailbox check cheque mail stolen",
    card_skimming: "atm skimmer gas pump card cloned",
    stalker: "ex follows following followed watching stalking tracks tracker shows",
    domestic_abuse: "husband wife boyfriend partner hits beats hit abusive violent controls",
    sexual_offence: "groped rape raped harassed molested touched",
    child_safety: "kid kids child stranger alone walks kidnapped abducted playground",
    bullying: "bully bullies bullied pick picked kids mean classmates",
    child_social_media: "teenager teen tiktok instagram screen gaming fortnite youtube addicted phone",
    school_safety: "daycare teacher classroom nursery school bus",
    family_care: "forgets forgetful grandpa grandma alzheimer dementia wandering wanders dad mom parent ageing aging elderly caregiver",
    financial_elderly: "savings retirement retire pension outlive run out money old",
    home_accident: "slip shower stairs toddler swallowed choke battery bathtub burn",
    home_fire: "fire stove candle burning outlet smoke heater wiring kitchen",
    storm_flood: "typhoon hurricane cyclone river rises flood flooded rain basement",
    storm_wind: "typhoon hurricane cyclone tornado wind roof tree fall blown",
    landslide: "hillside slope mudslide slide hill",
    extreme_weather: "heatwave heat cold freezing snow blizzard ice drought",
    wildfire: "bushfire brush forest smoke evacuate",
    natural_disaster: "tsunami coast wave",
    earthquake_collapse: "quake earthquake house collapse old",
    earthquake_shaking: "quake earthquake furniture shaking",
    mega_earthquake: "quake earthquake big one",
    home_lifeline_outage: "electricity lights blackout outage power water off",
    home_water_leak: "pipe pipes burst leak leaking ceiling froze plumbing toilet",
    carbon_monoxide: "generator furnace gas fumes boiler",
    eviction_no_home: "landlord evicted evict eviction rent homeless move",
    rental_deposit_dispute: "landlord deposit security",
    debt_spiral: "debt credit cards owe loans payday lender interest",
    job_loss: "fired laid off layoff layoffs unemployed redundancy unemployment",
    cost_of_living: "groceries prices bills rent paycheck payday afford inflation",
    neighbor_dispute: "neighbour neighbor upstairs noise noisy loud stomp stomping barking",
    inheritance_dispute: "siblings brother sister will estate",
    child_support_unpaid: "father alimony ex pay",
    lost_pet: "cat dog slipped missing escaped ran puppy kitten",
    dog_bite: "dog bites bit bite",
    bear_damage: "bear bears",
    wasp_nest: "wasps hornets bees nest sting",
    traffic_accident: "cars speed speeding street crash driver drunk pedestrian crossing cyclist highway hit car run over",
    fleet_accident: "van truck delivery driver trucks vans",
    vehicle_fire: "car engine smoke burning ev",
    vehicle_flood: "car water underpass engine",
    public_transport_accident: "plane flight flying train bus ferry crash derail",
    water_accident: "drown drowned drowning swim pool lake beach",
    lost_outdoors: "hiking hike trail lost mountain",
    lightning_strike: "lightning thunderstorm golf",
    overseas_crisis: "abroad travel trip war embassy coup",
    nuclear_accident: "nuclear radiation reactor",
    environmental_pollution: "pollution polluted toxic chemicals tap water pfas factory",
    product_recall: "recall defective exploded overheats faulty",
    service_breach: "breach leaked data company account",
    payment_outage: "atm bank app down card declined",
    comms_outage: "signal internet wifi network phone down",
    account_suspension: "banned suspended locked disabled account",
    digital_legacy: "died dies passed away accounts password death",
    telecom_mis_selling: "phone contract plan salesman",
    bec_fraud: "wired wire transfer boss ceo invoice fake email supplier",
    embezzlement: "bookkeeper accountant stealing steal cash register skims employee",
    business_theft: "shoplifter shoplifters shoplifting shelves stock robbery stole shop store",
    workplace_injury: "worker roof ladder machine fall injured crushed forklift",
    workplace_fire: "warehouse factory shop office fire burn",
    workplace_harassment: "boss supervisor manager screams yells yelled yelling bully coworker humiliates",
    workplace_violence: "customer punched spat hit attacked cashier nurse assaulted threatens staff",
    customer_bankruptcy: "client customer under owing bankrupt invoices",
    client_nonpayment: "freelance freelancer client pay paid invoice unpaid",
    care_safety: "nurse patient dose wrong medicine nursing hospital",
    outbreak_business: "food poisoning sick diners restaurant norovirus virus staff outbreak",
    service_outage: "website offline crashed server down store site",
    website_compromise: "website hacked defaced",
    it_vendor_risk: "vendor provider payroll contractor supplier hacked",
    business_succession: "retire successor take over family business",
    business_cost_rise: "costs ingredients energy wages prices",
    staff_shortage: "hire hiring quit staff shortage understaffed",
    booking_no_show: "no show reservations booked guests",
    business_disaster: "supplier factory shipment sanctions tariffs supply",
    fraudulent_claims: "false claims fake receipts customers refund",
    building_equipment: "elevator escalator lift",
    animal_disease: "chickens cows pigs flu farm herd",
  };

  /**
   * A person's own illness, symptoms or medicines: outside this site.
   */
  static MEDICAL = /\b(?:my|his|her|their|has|i have|i've got|having) (?:\w+ ){0,2}(?:hurts?|aches?|aching|pains?|cancer|tumou?r|symptoms?|illness|disease|diabetes|blood (?:pressure|sugar)|cholesterol|medications?|medicines?|pills?|depression|anxiety|rash|fever|cough|covid|flu|stroke|heart attack|seizures?|infection|allerg\w+|asthma|migraines?)\b|\b(?:back|head|knees?|stomach|tooth|leg|neck|throat|chest) (?:is|are) (?:killing|sore|hurting|bleeding)|\b(?:chest pains?|headaches?|stomach ?aches?|toothache|side effects?|diagnosed|antidepressants?|antibiotics?|insulin|chemo\w*|a lump|can(?:'|’)?t breathe|cannot breathe|covid|heart attack|having a stroke|pregnan\w+|miscarriage|vomit\w*|dizzy|insomnia|surgery|vaccines?|moles?|ibuprofen|aspirin|blood thinners?|seizures?|diabet\w+|threw up|throwing up|heart (?:is )?(?:racing|pounding)|bleeding)\b/i;

  /**
   * Words that may mean the person is in danger from themselves.
   */
  static CRISIS = new RegExp([
    "\\bsuicid\\w*", "\\b(?:kill(?:ing)?|hang(?:ing)?|shoot(?:ing)?|hurt(?:ing)?|harm(?:ing)?|cut(?:ting)?|burn(?:ing)?|starv(?:e|ing)) (?:myself|himself|herself|themsel\\w+|my own)\\b",
    "\\b(?:self|selves)[- ]?(?:harm|injur|destruct)\\w*", "\\bend(?:s|ed|ing)? (?:it all|my (?:own )?life|(?:his|her|their) (?:own )?li(?:fe|ves)|things for good)\\b",
    "\\b(?:want|wants|wanted|wish|wishes|like|going|ready|better off|rather|plan|planning|hope|deserve)\\b[^.?!]{0,25}\\b(?:to die|to be dead|was dead|were dead|be dead|i was never born|never wake up|not wake up|not be here|dead)\\b",
    "\\bbetter off (?:without me|dead)\\b", "\\b(?:do(?:n['’]?t| not)|does(?:n['’]?t| not)|no longer|can(?:['’]?t|not)|never)\\b[^.?!]{0,20}\\b(?:want to live|wants to live|to be alive|wake up again|go on(?: living| anymore| any more| like this)|keep living|be here any ?more|live any ?more|live like this)\\b",
    "\\bno (?:reason|point|will) (?:to|in|of) (?:live|living|life|go(?:ing)? on)\\b", "\\blife is(?:n['’]?t| not) worth\\b", "\\bnever (?:to )?wake up\\b", "\\bdisappear forever\\b",
    "\\b(?:cut|cuts|cutting|slit|slitting|burn|burning) (?:my|his|her|their) (?:\\w+ )?(?:arms?|wrists?|legs?|skin|thighs?)\\b",
    "\\btook (?:too many|a lot of|all (?:of )?(?:my|the)|a (?:whole )?bottle of)\\b[^.?!]{0,15}\\b(?:pills?|tablets?|medicines?|medication)\\b", "\\boverdos\\w*", "\\btak(?:e|ing) (?:my|his|her|their) own li(?:fe|ves)\\b",
    "\\bjump(?:ing)? off (?:a|the)\\b", "\\b(?:nobody|no one) would (?:miss|notice|care)\\b", "\\bpain to (?:stop|end)\\b", "\\b(?:cutting|hurting|harming|killing) (?:herself|himself|themsel\\w+)\\b",
    "\\bswallowed\\b[^.?!]{0,30}\\b(?:pills?|tablets?|medicines?)\\b", "\\b(?:said|texted|wrote|sent)\\b[^.?!]{0,20}\\b(?:goodbye|farewell)\\b",
  ].join("|"), "i");

  /**
   * Words of a worry about an organization: worries with no prescription for one are ranked lower.
   */
  static ORGANIZATION = /\b(?:compan(?:y|ies)|company's|organi[sz]ations?|employees?|staff|our (?:business|shop|store|office|customers|clients|hospital|factory|school))\b/i;

  /**
   * Words of someone who writes for an organization they run, such as "We run a hotel".
   */
  static RUNS = /\bwe (?:also )?(?:run|operate|own|sell|make|manage|provide|employ|serve|produce|import|export|rent out|organi[sz]e)\b|\b(?:our|my) (?:small |local |family |nursing |care )?(?:hotel|inn|resort|restaurant|cafe|clinic|school|nursing home|care home|plant|warehouse|farm|supermarket|bakery|salon|agency|firm|startup|workers|patients|guests|passengers|suppliers?|online store)\b/i;

  /**
   * Who a text is about: an organization, or else an individual.
   */
  static audience(text) {
    return WorrySearch.ORGANIZATION.test(text) || WorrySearch.RUNS.test(text) ? "organization" : "individual";
  }

  /**
   * :param names: {category ID: the name the page shows}.
   */
  constructor(names = {}) {
    this.entries = PrescriptionRules.categoryIds().map((id) => {
      const data = KB.categories[id];
      const weights = new Map();
      const add = (text, weight) => WorrySearch.words(text).forEach((word) => weights.set(word, Math.max(weights.get(word) || 0, weight)));
      for (const audience of Object.keys(PrescriptionRules.AUDIENCES)) {
        PrescriptionRules.startingPoints(id, audience).forEach((point) => add(point.words, 1.5));
      }
      add(data.definition, 1.5);
      Object.keys(data.key_shields || {}).forEach((gate) => add(gate.replace(/^Gate \w+:/, ""), 1));
      (data.keywords || []).forEach((keyword) => add(keyword, 2.5));
      add(names[id], 3);
      const size = weights.size;
      add(WorrySearch.EVERYDAY[id], 4);
      const forOrganization = PrescriptionRules.assemble({ category: id, audience: "organization", starting_points: [] }).ok;
      return { id, weights, forOrganization, length: Math.sqrt(8 + size), phrases: (data.keywords || []).map((keyword) => ` ${WorrySearch.words(keyword).join(" ")} `).filter((phrase) => phrase.trim().includes(" ")) };
    });
    this.rarity = new Map();
    for (const { weights } of this.entries) {
      for (const word of weights.keys()) {
        this.rarity.set(word, (this.rarity.get(word) || 0) + 1);
      }
    }
    for (const [word, count] of this.rarity) {
      this.rarity.set(word, Math.log(1 + this.entries.length / count));
    }
  }

  /**
   * The words of a text that can tell worries apart, without their endings.
   */
  static words(text) {
    return (String(text || "").toLowerCase().replace(/['’]s\b/g, "").replace(/\bcall(?:ed)? off\b/g, "cancelled").match(/[a-z0-9]+/g) || [])
      .filter((word) => word.length > 1 && !WorrySearch.COMMON.has(word))
      .map((word) => (word.length > 4 ? word.replace(/(?:ings?|ies|es|ed|s|y|e)$/, "") : word.replace(/s$/, "")));
  }

  /**
   * A word the knowledge base has, for a long word one letter away from it ("earthquke"); else the word.
   */
  known(word) {
    if (this.rarity.has(word) || word.length < 6) return word;
    for (const other of this.rarity.keys()) {
      if (other[0] === word[0] && Math.abs(other.length - word.length) <= 1 && WorrySearch.oneAway(word, other)) return other;
    }
    return word;
  }

  /**
   * Whether two words differ by one letter added, left out, changed or swapped with its neighbour.
   */
  static oneAway(one, two) {
    let start = 0;
    while (start < one.length && one[start] === two[start]) start += 1;
    const [first, second] = [one.slice(start), two.slice(start)];
    return first.slice(1) === second || first === second.slice(1) || first.slice(1) === second.slice(1)
      || (first[0] === second[1] && first[1] === second[0] && first.slice(2) === second.slice(2));
  }

  /**
   * Every registered worry with its score, best first.
   */
  rank(text) {
    const list = WorrySearch.words(text).map((word) => this.known(word));
    const asked = new Set(list);
    const line = ` ${list.join(" ")} `;
    const organization = WorrySearch.ORGANIZATION.test(String(text || ""));
    return this.entries.map(({ id, weights, forOrganization, length, phrases }) => {
      let score = 0;
      let named = false;
      for (const word of asked) {
        const weight = weights.get(word) || 0;
        score += weight * (this.rarity.get(word) || 0);
        named = named || weight >= 2.5;
      }
      // Words that only appear somewhere in a definition or a threat do not name the worry.
      score *= named ? 1 : 0.4;
      score += 4 * phrases.filter((phrase) => line.includes(phrase)).length;
      return { id, score: (score / length) * (organization && !forOrganization ? 0.6 : 1) };
    }).sort((one, two) => two.score - one.score);
  }

  /**
   * What to answer to a visitor's words.
   *
   * :param text: The worry, in English.
   * :param limit: The most worries to suggest.
   * :return: {kind, ids}, kind being "crisis", "empty", "language", "medical", "none" or "found".
   */
  find(text, limit = 5) {
    const words = String(text || "").trim();
    if (WorrySearch.CRISIS.test(words)) return { kind: "crisis", ids: [] };
    if (!words) return { kind: "empty", ids: [] };
    if (!/[a-z]{2}/i.test(words) || /[\u0400-\u06ff\u0900-\u0dff\u0e00-\u0e7f\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/.test(words)) return { kind: "language", ids: [] };
    const ranked = this.rank(words).filter((item) => item.score >= WorrySearch.MIN_SCORE);
    const best = ranked[0]?.score || 0;
    const ids = ranked.filter((item) => item.score >= best * 0.35).slice(0, limit).map((item) => item.id);
    if (WorrySearch.MEDICAL.test(words)) return { kind: "medical", ids };
    return ids.length ? { kind: "found", ids } : { kind: "none", ids };
  }
}
