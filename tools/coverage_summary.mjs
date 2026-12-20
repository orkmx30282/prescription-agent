// Works out the coverage numbers from the records in data/coverage/ and writes
// data/coverage/SUMMARY.md, so every coverage number has one source.
//
// Run: node tools/coverage_summary.mjs          (writes the summary)
//      node tools/coverage_summary.mjs --check  (exits 1 if the summary is out of date)
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { readRows } from "./list_source_checks.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dir = join(root, "data", "coverage");

/**
 * Read one CSV file of data/coverage as objects.
 *
 * :param name: The file's path inside data/coverage.
 * :return: The rows as objects.
 */
function read(name) {
  return readRows(readFileSync(join(dir, name), "utf8"));
}

/**
 * Format a share as a percentage with one decimal.
 *
 * :param part: The count.
 * :param whole: The total.
 * :return: The percentage, or "-" when the total is 0.
 */
export function percent(part, whole) {
  return whole ? `${((100 * part) / whole).toFixed(1)}%` : "-";
}

/**
 * Work out the Wilson 95% confidence interval of a share.
 *
 * :param part: The count.
 * :param whole: The total.
 * :return: The interval as "lo-hi%", or "-" when the total is 0.
 */
export function wilson(part, whole) {
  if (!whole) return "-";
  const z = 1.96;
  const p = part / whole;
  const centre = p + (z * z) / (2 * whole);
  const spread = z * Math.sqrt((p * (1 - p)) / whole + (z * z) / (4 * whole * whole));
  const scale = 1 + (z * z) / whole;
  return `${Math.round((100 * (centre - spread)) / scale)}-${Math.round((100 * (centre + spread)) / scale)}%`;
}

/**
 * Count a sample's judgments.
 *
 * :param rows: The sample's rows.
 * :return: Counts of all, out of scope, in scope, covered and not covered.
 */
export function countSample(rows) {
  const judged = rows.map((r) => r["判定"] || "");
  const out = judged.filter((j) => j === "対象外").length;
  const covered = judged.filter((j) => j.startsWith("カバー")).length;
  const notCovered = judged.filter((j) => j === "未対応").length;
  return { all: judged.length, out, inScope: judged.length - out, covered, notCovered };
}

/**
 * Build the summary text.
 *
 * :return: The Markdown text of SUMMARY.md.
 */
export function buildSummary() {
  const lines = ["# Coverage summary", "",
    "Worked out by `node tools/coverage_summary.mjs` from the records in this folder. Do not edit by hand:",
    "change the records and run the tool. A test fails if this file falls behind them.", ""];

  // Risk map: every middle-level risk, for individuals and for organizations.
  const map = read("risk_map.csv");
  const cell = (r, side) => r[side] || "";
  const tally = (rows) => {
    const t = { done: 0, part: 0, none: 0, na: 0 };
    for (const r of rows) for (const side of ["個人", "組織"]) {
      const v = cell(r, side);
      if (v === "済") t.done += 1; else if (v === "一部") t.part += 1; else if (v === "未") t.none += 1; else t.na += 1;
    }
    return t;
  };
  const share = (t) => percent(t.done + 0.5 * t.part, t.done + t.part + t.none);
  const all = tally(map);
  lines.push("## Risk map (`risk_map.csv`)", "",
    `${map.length} middle-level risks in ${new Set(map.map((r) => r["大分類"])).size} groups, each judged for individuals and for organizations.`,
    "Coverage = (done + half of partly) / (done + partly + not yet); not applicable and out of scope are left out.", "",
    "| Group | Risks | Done | Partly | Not yet | Not applicable / out of scope | Coverage |", "|---|---|---|---|---|---|---|");
  for (const group of [...new Set(map.map((r) => r["大分類"]))]) {
    const rows = map.filter((r) => r["大分類"] === group);
    const t = tally(rows);
    lines.push(`| ${group} | ${rows.length} | ${t.done} | ${t.part} | ${t.none} | ${t.na} | ${share(t)} |`);
  }
  lines.push(`| **All** | **${map.length}** | **${all.done}** | **${all.part}** | **${all.none}** | **${all.na}** | **${share(all)}** |`, "");

  // Well-known real incidents.
  const real = read("real_cases.csv");
  const kind = (rows, k) => rows.filter((r) => r["扱い"] === k).length;
  const realLine = (label, rows) => {
    const c = kind(rows, "カバー"); const x = kind(rows, "意図的に外した"); const n = kind(rows, "未対応");
    return `| ${label} | ${rows.length} | ${c} | ${x} | ${n} | ${percent(c, c + n)} |`;
  };
  lines.push("## Well-known real incidents (`real_cases.csv`)", "",
    "Coverage in scope = covered / (covered + not covered). Incidents left out on purpose (medicine, prevention that rests on people's honesty, unconfirmed reports, harms with no shield the visitor can set up) are not counted.", "",
    "| Region | Incidents | Covered | Left out on purpose | Not covered | Coverage in scope |", "|---|---|---|---|---|---|",
    realLine("Japan", real.filter((r) => r["地域"] === "日本")),
    realLine("Outside Japan", real.filter((r) => r["地域"] !== "日本")),
    realLine("**All**", real), "");

  // Random samples from public incident databases.
  const index = read("samples/index.csv");
  lines.push("## Random samples from public incident databases (`samples/`)", "",
    "Each sample was drawn at random and judged one record at a time. Coverage = covered / in scope.", "",
    "| Sample | Records | Out of scope | In scope | Covered | Not covered | Coverage (95% interval) |", "|---|---|---|---|---|---|---|");
  for (const s of index) {
    const c = countSample(read(s.file));
    lines.push(`| ${s.id} | ${c.all} | ${c.out} | ${c.inScope} | ${c.covered} | ${c.notCovered} | ${percent(c.covered, c.inScope)} (${wilson(c.covered, c.inScope)}) |`);
  }
  lines.push("", "Notes:", "",
    "- A second sample (`_2`) was drawn after the gaps found in the first were filled, so the second is the fairer measure of the current knowledge base. The first samples were used to find gaps and are not quality evidence after the fixes.",
    "- `saferproducts_1`: \"covered\" includes 63 reports where the only shield is a recall notice (`カバー(リコール通知だけ)`); 44 have shields fitted to the hazard.",
    "- `noaa_1`: only the judgment of each sample number survives, not the Event IDs.",
    "- Who judged: the samples were judged by AI (Claude) reading each record, with no second reviewer. The descriptions of each sample are in `samples/index.csv`.", "");

  // Complaint and fraud-report statistics: the worries people actually bring, which incident
  // databases leave out (deposits, contracts, loans).
  const stats = read("complaint_stats.csv");
  const kind2 = (rows, k) => rows.filter((r) => r["扱い"] === k).length;
  const statLine = (label, rows) => {
    const c = kind2(rows, "カバー"); const p = kind2(rows, "一部"); const n = kind2(rows, "未対応"); const x = kind2(rows, "対象外");
    return `| ${label} | ${rows.length} | ${c} | ${p} | ${n} | ${x} | ${percent(c + p / 2, c + p + n)} |`;
  };
  lines.push("## Top categories in complaint and fraud-report statistics (`complaint_stats.csv`)", "",
    "The most reported categories in national complaint and fraud-report statistics, checked against the knowledge base. Coverage = (covered + half of partly) / (covered + partly + not covered); out of scope (medicine) is left out.", "",
    "| Source | Categories | Covered | Partly | Not covered | Out of scope | Coverage |", "|---|---|---|---|---|---|---|");
  for (const source of [...new Set(stats.map((r) => r["出典"]))]) {
    lines.push(statLine(source, stats.filter((r) => r["出典"] === source)));
  }
  lines.push(statLine("**All**", stats), "");

  // Test cases.
  const tests = read("test_case_records.csv");
  lines.push("## Test case records (`test_case_records.csv`)", "",
    `${tests.length} records of test cases with their source incident and the result seen on the site. The cases the test runner uses are in \`data/kb_test_cases.json\`.`, "");
  return lines.join("\n") + "\n";
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const file = join(dir, "SUMMARY.md");
  const text = buildSummary();
  if (process.argv.includes("--check")) {
    let before = "";
    try { before = readFileSync(file, "utf8"); } catch { /* not written yet */ }
    if (before !== text) { console.error("data/coverage/SUMMARY.md is out of date: run node tools/coverage_summary.mjs"); process.exit(1); }
  } else writeFileSync(file, text);
  console.log(text);
}
