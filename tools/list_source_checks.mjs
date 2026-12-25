// Builds data/SOURCE_CHECKS.csv, the list of shields to check one by one against sources,
// from the knowledge base itself, so the list never falls behind the knowledge base.
//
// A shield (or a category's note) is listed when it names a law, programme, product, app or service, gives a
// number (a date, an amount, a limit, a rating), names a standard, or gives an example for
// one country. Earlier results are kept for a shield whose text has not changed. A checked
// shield whose text has changed goes back to "needs recheck", with the earlier source kept.
//
// Run: node tools/list_source_checks.mjs          (writes the file)
//      node tools/list_source_checks.mjs --check  (exits 1 if the file is out of date)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const MEDICAL = new Set(["prostate_cancer", "cancer_general", "knee_osteoarthritis", "overseas_health"]);
export const HEADER = ["no", "category", "place", "kinds", "text_checked", "result", "evidence", "source_url", "checked_on", "note"];
// "main point checked": sources confirm what the shield does; some examples (a country, a product) are still open.
// "partly checked": something in what the shield does is still open.
// "no product, law or figure": the text names none to compare with a source (a general measure, or a note with structure rules).
// "source not found": a search found no page that could be opened. What is open is in the note, after "Not yet checked:".
export const RESULTS = ["correct", "corrected", "removed", "main point checked", "partly checked", "source not found", "no product, law or figure", "needs recheck", "not checked"];

const KINDS = {
  name: /\bAct\b|Regulations?\b|\bCode\b|\blaw\b|\bscheme\b|\bprogramme\b|\bprogram\b|Framework|reimbursement|\be\.g\.|subscri|Windows|iPhone|Android|Gmail|Outlook|Google|Microsoft|Apple|OneDrive|LINE\b|Instagram|Facebook|Revolut|Privacy\.com|\bAPC\b|\bapp\b|\(US\b|\bUK\b|Australia/,
  number: /\d/,
  standard: /\b(UL|ISO|IEC|EN|NSF|ANSI|ASME|NFPA|JIS|BS|FEMA|ASTM)\s?[A-Z]?\d/,
  country: /\b(Japan|US|UK|EU|Australia|Canada|Korea)\s?:/,
};

/**
 * Take the "(via Gate X)" lead off a shield line.
 *
 * :param line: A shield line.
 * :return: The line without the lead.
 */
export function stripVia(line) {
  return String(line).replace(/^\(via [^)]*\)\s*/, "");
}

/**
 * Say which kinds of checkable fact a shield line holds.
 *
 * :param line: A shield line.
 * :return: The kinds, joined by "+", or "" when it holds none.
 */
export function kindsOf(line) {
  const text = stripVia(line).replace(/Gate [A-Z]\d*/g, "Gate");
  return Object.entries(KINDS).filter(([, re]) => re.test(text)).map(([kind]) => kind).join("+");
}

/**
 * Parse a CSV text with quoted fields.
 *
 * :param text: The CSV text.
 * :return: The rows, each a list of fields.
 */
export function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') { field += '"'; i += 1; }
      else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i += 1;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += ch;
  }
  if (field || row.length) { row.push(field); rows.push(row); }
  return rows;
}

/**
 * Read CSV text as objects keyed by its header.
 *
 * :param text: The CSV text.
 * :return: The rows as objects.
 */
export function readRows(text) {
  const [header, ...rows] = parseCsv(text);
  return rows.filter((r) => r.length > 1).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
}

/**
 * Write rows as CSV text.
 *
 * :param rows: The rows as objects.
 * :return: The CSV text.
 */
export function writeCsv(rows) {
  const cell = (v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  return [HEADER, ...rows.map((r) => HEADER.map((h) => r[h] ?? ""))].map((r) => r.map(cell).join(",")).join("\n") + "\n";
}

/**
 * Count how alike two texts are, by shared words.
 *
 * :param a: One text.
 * :param b: The other text.
 * :return: A number from 0 to 1.
 */
function likeness(a, b) {
  const wa = new Set(a.split(/\s+/));
  const wb = new Set(b.split(/\s+/));
  let same = 0;
  for (const w of wa) if (wb.has(w)) same += 1;
  return (2 * same) / (wa.size + wb.size || 1);
}

/**
 * Build the list of shields to check from the knowledge base, keeping earlier results.
 *
 * :param categories: The knowledge base's categories.
 * :param earlier: The rows of the current list.
 * :return: The new rows.
 */
export function buildChecks(categories, earlier) {
  const targets = [];
  for (const [id, data] of Object.entries(categories)) {
    if (MEDICAL.has(id) || !data || !data.key_shields) continue;
    // "place" is the gate the shield is shown under: the gate whose threat it keeps from happening,
    // named in its words ("breaks the chain to Gate B"). The key it is filed under in the knowledge
    // base only says which way into the chain it belongs to.
    const count = new Map();
    for (const [gate, list] of Object.entries(data.key_shields)) {
      for (const line of list) {
        const named = /breaks the chain to (Gates? [A-Z][0-9]*(?:(?:, | and | \/ )[A-Z][0-9]*)*)/.exec(stripVia(line))?.[1];
        const shown = named || `after ${gate.split(":")[0]}`;
        count.set(shown, (count.get(shown) || 0) + 1);
        targets.push({ category: id, place: `${shown} #${count.get(shown)}`, line });
      }
    }
    (data.worst_case_shields || []).forEach((line, i) => targets.push({ category: id, place: `Worst case #${i + 1}`, line }));
    // The category's note guides the agents, and some notes state facts (laws, dates, cases).
    if (typeof data.note === "string") targets.push({ category: id, place: "Note", line: data.note });
  }
  const listed = targets.map((t) => ({ ...t, kinds: kindsOf(t.line), text: stripVia(t.line) })).filter((t) => t.kinds);
  // A gate's letter is not a fact to check: a shield that only moved with its chain keeps its result.
  const plain = (text) => stripVia(text).replace(/\b(Gates?) [A-Z]\d*(?:(?:, | and | or )[A-Z]\d*\b)*/g, "Gate");
  const exact = new Map(earlier.map((r) => [`${r.category}\u0000${plain(r.text_checked)}`, r]));
  const used = new Set();
  const rows = listed.map((t) => {
    const before = exact.get(`${t.category}\u0000${plain(t.text)}`);
    if (before) used.add(before);
    return { category: t.category, place: t.place, kinds: t.kinds, text_checked: t.text,
      result: before ? before.result : "not checked", evidence: before?.evidence || "",
      source_url: before?.source_url || "", checked_on: before?.checked_on || "", note: before?.note || "" };
  });
  // A checked shield whose text has changed: keep its source and ask for a new check.
  for (const old of earlier) {
    if (used.has(old) || old.result === "not checked") continue;
    const oldText = stripVia(old.text_checked);
    const fresh = rows.filter((r) => r.category === old.category && r.result === "not checked")
      .map((r) => ({ r, like: likeness(r.text_checked, oldText) })).sort((a, b) => b.like - a.like)[0];
    if (fresh && fresh.like >= 0.8) {
      Object.assign(fresh.r, { result: "needs recheck", evidence: old.evidence, source_url: old.source_url,
        checked_on: old.checked_on, note: `The text changed after the check on ${old.checked_on}. ${old.note}`.trim() });
      used.add(old);
    }
  }
  return rows.map((r, i) => ({ no: i + 1, ...r }));
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const root = join(dirname(fileURLToPath(import.meta.url)), "..");
  const file = join(root, "data", "SOURCE_CHECKS.csv");
  const kb = JSON.parse(readFileSync(join(root, "data", "knowledge_base_en.json"), "utf8"));
  const before = readFileSync(file, "utf8");
  const rows = buildChecks(kb.categories, readRows(before));
  const after = writeCsv(rows);
  const count = (res) => rows.filter((r) => r.result === res).length;
  const done = count("correct") + count("corrected") + count("removed");
  console.log(`Shields and notes to check: ${rows.length}. Checked: ${done}. Main point checked: ${count("main point checked")}. Partly checked: ${count("partly checked")}. Source not found: ${count("source not found")}. No product, law or figure: ${count("no product, law or figure")}. Needs recheck: ${count("needs recheck")}. Not checked: ${count("not checked")}.`);
  if (process.argv.includes("--check")) {
    if (after !== before) { console.error("data/SOURCE_CHECKS.csv is out of date: run node tools/list_source_checks.mjs"); process.exit(1); }
  } else writeFileSync(file, after);
}
