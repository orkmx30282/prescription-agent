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
    phone_scam: "grandma grandmother grandpa grandfather scammer scammed stranger called",
    account_takeover: "hacked hacker hackers unauthorized",
    data_leak_org: "confidential leak leaked leaks breach unauthorized",
    ransomware: "breach unauthorized stolen hackers",
    malware_infection: "hacked hacker hackers virus",
    storm_wind: "typhoon hurricane cyclone",
    storm_flood: "typhoon hurricane cyclone",
    home_fire: "fire stove candle",
    job_loss: "fired laid off layoff unemployed",
  };

  /**
   * A person's own illness, symptoms or medicines: outside this site.
   */
  static MEDICAL = /\b(?:my|his|her|their) (?:\w+ ){0,2}(?:hurts?|aches?|pain|cancer|tumou?r|symptoms?|illness|disease|diabetes|blood pressure|medication|medicines?|pills?|depression|anxiety|rash|fever|cough)\b|\b(?:chest pain|headaches?|stomach ache|side effects?|diagnosed)\b/i;

  /**
   * Words that may mean the person is in danger from themselves.
   */
  static CRISIS = /\b(?:suicid\w*|kill(?:ing)? myself|end(?:ing)? (?:my|it all|my own) ?life|end it all|want to die|hurt(?:ing)? myself|harm(?:ing)? myself|self[- ]harm\w*|cut(?:ting)? myself)\b/i;

  /**
   * Words of a worry about an organization: worries with no prescription for one are ranked lower.
   */
  static ORGANIZATION = /\b(?:compan(?:y|ies)|company's|organi[sz]ations?|employees?|staff|our (?:business|shop|store|office|customers|clients|hospital|factory|school))\b/i;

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
      add(WorrySearch.EVERYDAY[id], 5);
      const forOrganization = PrescriptionRules.assemble({ category: id, audience: "organization", starting_points: [] }).ok;
      return { id, weights, forOrganization, length: Math.sqrt(8 + weights.size), phrases: (data.keywords || []).map((keyword) => ` ${WorrySearch.words(keyword).join(" ")} `).filter((phrase) => phrase.trim().includes(" ")) };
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
   * Every registered worry with its score, best first.
   */
  rank(text) {
    const list = WorrySearch.words(text);
    const asked = new Set(list);
    const line = ` ${list.join(" ")} `;
    const organization = WorrySearch.ORGANIZATION.test(String(text || ""));
    return this.entries.map(({ id, weights, forOrganization, length, phrases }) => {
      let score = 0;
      for (const word of asked) {
        score += (weights.get(word) || 0) * (this.rarity.get(word) || 0);
      }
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
