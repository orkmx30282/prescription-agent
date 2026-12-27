// Builds data/SHIELD_PLACEMENT.csv from the knowledge base: every shield the page shows, with the
// gate it is shown under, that gate's threat and the shield's own words, so anyone can check that
// each shield sits under the threat it keeps from happening. A gate is a threat; a shield keeps
// that threat from happening, so it is shown under that gate. Worst-case rows hold the recovery
// shields. "shown_from" lists the starting points from which the page shows the shield there.
// Run from the site folder: node tools/list_shield_placement.mjs   (--check: only compare)
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
export const HEADER = ["no", "category", "audience", "gate", "threat", "shield", "type", "words", "shown_from"];

/**
 * List every shield the page shows, gate by gate, for each category and audience.
 *
 * :param App: The page's App class (App.shieldsByGate, App.rows).
 * :param R: PrescriptionRules.
 * :return: The rows as objects.
 */
export function buildPlacement(App, R) {
  const rows = [];
  const plain = (text) => String(text || "").replace(/\s*\(via [^)]*\)\s*$/, "");
  for (const id of R.categoryIds()) {
    for (const audience of ["individual", "organization"]) {
      const all = R.assemble({ category: id, audience, subject: "You", protect: "x", starting_points: ["all"], other_worries: [] });
      if (!all.ok) continue;
      const starts = R.startingPoints(id, audience).map((point) => point.id);
      // Where each shield is shown, start by start: a shield may belong to one way into the chain.
      const seen = new Map();
      // The rows of each start, kept for the shields that show only when that start is chosen.
      const chosen = new Map();
      for (const start of starts) {
        const one = R.assemble({ category: id, audience, subject: "You", protect: "x", starting_points: [start], other_worries: [] });
        if (!one.ok) continue;
        const by = App.shieldsByGate(one.map);
        for (const gate of one.map.threats) for (const shield of by.get(gate.id) || []) {
          const key = `${gate.id}\u0000${shield.name}`;
          seen.set(key, (seen.get(key) || []).concat(start));
          if (!chosen.has(key)) chosen.set(key, { gate: gate.id.replace(/^Gate /, ""), threat: gate.description, shield });
        }
        for (const worst of one.map.worst_cases) for (const shield of worst.shields || []) {
          const key = `W:${plain(worst.description)}\u0000${shield.name}`;
          seen.set(key, (seen.get(key) || []).concat(start));
          if (!chosen.has(key)) chosen.set(key, { gate: "worst case", threat: plain(worst.description), shield });
        }
      }
      const from = (key) => {
        const list = [...new Set(seen.get(key) || [])];
        return list.length === starts.length || starts.length < 2 ? "all" : list.join(" ");
      };
      const by = App.shieldsByGate(all.map);
      const listed = new Set();
      for (const gate of App.rows(all.map.threats).flat()) {
        for (const shield of by.get(gate.id) || []) {
          listed.add(`${gate.id}\u0000${shield.name}`);
          rows.push({ category: id, audience, gate: gate.id.replace(/^Gate /, ""), threat: gate.description, shield: shield.name,
            type: shield.type || "", words: shield.summary, shown_from: from(`${gate.id}\u0000${shield.name}`) });
        }
      }
      for (const worst of all.map.worst_cases) {
        for (const shield of worst.shields || []) {
          listed.add(`W:${plain(worst.description)}\u0000${shield.name}`);
          rows.push({ category: id, audience, gate: "worst case", threat: plain(worst.description), shield: shield.name,
            type: shield.type || "recovery", words: shield.summary, shown_from: from(`W:${plain(worst.description)}\u0000${shield.name}`) });
        }
      }
      // Shields the page shows only when a visitor chooses one of the other starting points.
      for (const [key, { gate, threat, shield }] of chosen) {
        if (listed.has(key)) continue;
        rows.push({ category: id, audience, gate, threat, shield: shield.name,
          type: shield.type || (gate === "worst case" ? "recovery" : ""), words: shield.summary, shown_from: from(key) });
      }
    }
  }
  return rows.map((row, index) => ({ no: index + 1, ...row }));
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
 * Load the page's code with the same stand-ins the tests use.
 *
 * :return: {App, R}.
 */
export async function loadPage() {
  const { StubDocument } = await import("../tests/stub_document.mjs");
  const { StubOption } = await import("../tests/stub_option.mjs");
  globalThis.document = StubDocument.fromHtml(readFileSync(join(root, "index.html"), "utf8"), "http://localhost:8080/");
  globalThis.Option = StubOption;
  const { App } = await import("../js/app.js");
  const { PrescriptionRules } = await import("../js/rules.js");
  return { App, R: PrescriptionRules };
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const file = join(root, "data", "SHIELD_PLACEMENT.csv");
  const { App, R } = await loadPage();
  const rows = buildPlacement(App, R);
  const after = writeCsv(rows);
  const under = rows.filter((r) => r.gate !== "worst case").length;
  console.log(`Shields shown: ${rows.length} rows (${under} under gates, ${rows.length - under} under worst cases).`);
  if (process.argv.includes("--check")) {
    let before = "";
    try { before = readFileSync(file, "utf8"); } catch { /* missing */ }
    if (after !== before) { console.error("data/SHIELD_PLACEMENT.csv is out of date: run node tools/list_shield_placement.mjs"); process.exit(1); }
  } else writeFileSync(file, after);
}
