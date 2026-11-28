// Lists what in the English knowledge base is due for a review, as a Markdown checklist.
//
// Run from the site folder:  node tools/check_kb.mjs [--today YYYY-MM-DD]
// Writes data/kb_review.md and prints a short summary.
//
// Two kinds of shield are checked on different cycles:
// - volatile: names a law, regulation, programme, product, app, service or subscription,
//   which can change, be renamed or end. Reviewed every VOLATILE_DAYS days.
// - stable: a general measure (a lock, a sprinkler, separate accounts). Reviewed every
//   STABLE_DAYS days.
// A category is due when its last_checked date is older than the shortest cycle of its
// shields, or when it has no last_checked date at all.

import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const VOLATILE_DAYS = 90;
const STABLE_DAYS = 365;
const MEDICAL = new Set(["prostate_cancer", "cancer_general", "knee_osteoarthritis", "overseas_health"]);

// Words that mark a shield whose facts can change.
const VOLATILE = new RegExp([
  "\\bAct\\b", "Regulations?\\b", "\\bCode\\b", "\\blaw\\b", "\\bscheme\\b", "\\bprogramme\\b", "\\bprogram\\b",
  "Framework", "reimbursement", "\\be\\.g\\.", "subscri", "Windows", "iPhone", "Android", "Gmail", "Outlook",
  "Google", "Microsoft", "Apple", "OneDrive", "LINE\\b", "Instagram", "Facebook", "Revolut", "Privacy\\.com",
  "\\bapp\\b", "\\(US\\b", "\\bUK\\b", "Australia",
].join("|"));

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const kb = JSON.parse(readFileSync(join(root, "data", "knowledge_base_en.json"), "utf8"));
const categories = kb.categories || kb;

const todayArg = process.argv.indexOf("--today");
const today = new Date(todayArg > 0 ? process.argv[todayArg + 1] : new Date().toISOString().slice(0, 10));

/**
 * Split a shield line into its name, without the tags and summary.
 *
 * :param line: A knowledge-base shield line.
 * :return: The shield's name.
 */
function nameOf(line) {
  const body = String(line).replace(/^\(via [^)]*\)\s*/, "").replace(/^(\[[^\]]*\])+\s*/, "");
  let depth = 0;
  for (let i = 0; i < body.length - 1; i += 1) {
    if (body[i] === "(") depth += 1;
    if (body[i] === ")") depth -= 1;
    if (depth === 0 && body[i] === ":" && body[i + 1] === " ") return body.slice(0, i);
  }
  return body;
}

const rows = [];
for (const [id, data] of Object.entries(categories)) {
  if (MEDICAL.has(id) || !data || typeof data !== "object" || !data.key_shields) continue;
  const lines = Object.entries(data.key_shields).flatMap(([gate, list]) => list.map((line) => ({ gate: gate.split(":")[0], line })))
    .concat((data.worst_case_shields || []).map((line) => ({ gate: "worst case", line })));
  const volatile = lines.filter((item) => VOLATILE.test(item.line));
  const checked = data.last_checked ? new Date(String(data.last_checked).slice(0, 10)) : null;
  const age = checked ? Math.floor((today - checked) / 86400000) : null;
  const cycle = volatile.length ? VOLATILE_DAYS : STABLE_DAYS;
  const due = age === null || age > cycle;
  rows.push({ id, checked: data.last_checked ? String(data.last_checked).slice(0, 10) : "", age, cycle, due, volatile, total: lines.length });
}
rows.sort((a, b) => Number(b.due) - Number(a.due) || (b.age ?? 99999) - (a.age ?? 99999));

const out = [];
out.push(`# Knowledge base review — ${today.toISOString().slice(0, 10)}`, "");
out.push(`Cycles: shields that name a law, programme, product or service every ${VOLATILE_DAYS} days; other shields every ${STABLE_DAYS} days.`, "");
out.push("| Category | Last checked | Age (days) | Cycle | Due | Volatile shields / all |", "|---|---|---|---|---|---|");
for (const row of rows) {
  out.push(`| ${row.id} | ${row.checked || "not recorded"} | ${row.age ?? "-"} | ${row.cycle} | ${row.due ? "**yes**" : "no"} | ${row.volatile.length} / ${row.total} |`);
}
out.push("", "## Shields to check in the categories that are due", "");
for (const row of rows.filter((item) => item.due)) {
  out.push(`### ${row.id}`, "");
  for (const item of row.volatile) {
    out.push(`- [ ] ${item.gate}: ${nameOf(item.line)}`);
  }
  if (!row.volatile.length) out.push("- [ ] No volatile shields: confirm the general measures still apply.");
  out.push("");
}
out.push("For each item: check that the law, programme, product or feature still exists, is in force, keeps its name and still works as the summary says. Then update the shield and set the category's last_checked to the date of the check.", "");

writeFileSync(join(root, "data", "kb_review.md"), out.join("\n"));
const due = rows.filter((row) => row.due);
console.log(`Categories: ${rows.length}. Due for review: ${due.length}. Volatile shields in them: ${due.reduce((sum, row) => sum + row.volatile.length, 0)}.`);
console.log("Checklist written to data/kb_review.md");
