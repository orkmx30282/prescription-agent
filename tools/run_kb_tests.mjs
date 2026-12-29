// Runs the test worries in data/kb_test_cases.json through the real assistant and a real
// model, and reports which ones draw the expected prescription.
//
// It uses the same network, page code, checks and runtime as the site, with your own key.
// The key is read from the environment, sent only to OpenRouter, and never written anywhere.
//
// PowerShell:
//   $env:OPENROUTER_API_KEY = "sk-or-..."     # your key, in this window only
//   node tools/run_kb_tests.mjs --limit 5     # try five first
//   node tools/run_kb_tests.mjs               # all cases
// Options:
//   --model google/gemma-4-31b-it   the model (default)
//   --only 9-2,ai-1                 run only these ids
//   --from 20 --limit 10            run a slice
//   --resume                        go on after a run that stopped (keeps finished cases)
// Results are written after every case: tools/out/kb_test_results.md and .csv, and
// tools/out/kb_test_details.txt with every refused draft (passed cases too).
//   --mock                          check the harness without a model or a key
//   --replay [file]                 draw the saved drafts again with this version of the site and
//                                   judge them; no model, no key, no cost
//   --other-site                    ask as another site's visitor does: the assistant gets only what the
//                                   bridge shares (bridge/bridge-actions.js), and must answer with the
//                                   finished prescription word for word. For registered worries only.
// A case passes only when it reaches the expected category for the right audience AND the
// prescription itself is sound (tools/map_quality.mjs). The model's own drafts are saved in
// tools/out/kb_test_drafts.json, so a later change to the site or the knowledge base can be
// checked with --replay. Every prescription is written out as the page shows it, in
// tools/out/kb_test_prescriptions.txt, to be read or compared with the live site. A replay cannot show a change in how the model picks a category.
// Results: tools/out/kb_test_results.md and .csv (not committed: tools/out is ignored).

import { readFile, writeFile, appendFile, mkdir } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "http://localhost:8080";
const NETWORK_NAME = "prescription_map";

/**
 * Read a command-line option.
 *
 * :param name: The option name without dashes.
 * :param fallback: The value when the option is absent.
 * :return: The option's value.
 */
function option(name, fallback) {
  const index = process.argv.indexOf(`--${name}`);
  return index > 0 ? process.argv[index + 1] : fallback;
}

const mock = process.argv.includes("--mock");
const replay = process.argv.includes("--replay");
const otherSite = process.argv.includes("--other-site");
const key = mock || replay ? "mock" : process.env.OPENROUTER_API_KEY || "";
if (!key) {
  console.error("Set OPENROUTER_API_KEY first, for example in PowerShell:  $env:OPENROUTER_API_KEY = \"sk-or-...\"");
  process.exit(1);
}
const model = option("model", "google/gemma-4-31b-it");

// The page code touches the DOM when it loads, so give it the same stand-ins the tests use.
const { StubDocument } = await import("../tests/stub_document.mjs");
const { StubOption } = await import("../tests/stub_option.mjs");
globalThis.document = StubDocument.fromHtml(await readFile(join(root, "index.html"), "utf8"), `${BASE}/`);
globalThis.Option = StubOption;

// A provider sometimes keeps the connection open without answering, and the page code has no time
// limit. Give every request here two minutes; a case that hits it is run once more.
const CALL_LIMIT_MS = 120000;

// If a connection closes without an answer, Node can find nothing left to wait for and end the
// run without a word. A timer keeps it running until the per-call limit stops that call, and any
// other early end is reported.
const keepAlive = setInterval(() => {}, 60000);
let finished = false;
process.on("unhandledRejection", (err) => console.log(`Unhandled error: ${String(err?.message || err).slice(0, 300)}`));
process.on("exit", (code) => {
  if (!finished) {
    console.log(`\nThe run ended early (exit code ${code}). Results so far: tools/out/kb_test_results.md; run again with --resume to go on.`);
  }
});
const plainFetch = globalThis.fetch;
globalThis.fetch = (url, init = {}) => {
  // One controller per call, stopped by the time limit or by the caller's own signal. (Built by
  // hand: AbortSignal.any is not used, as Node on Windows crashed during a long run.)
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(new Error("timed out after two minutes")), CALL_LIMIT_MS);
  const forward = () => controller.abort(init.signal.reason);
  if (init.signal) {
    if (init.signal.aborted) forward();
    else init.signal.addEventListener("abort", forward, { once: true });
  }
  const done = () => {
    clearTimeout(timer);
    init.signal?.removeEventListener("abort", forward);
  };
  return plainFetch(url, { ...init, signal: controller.signal }).then((response) => {
    if (!response.body) {
      done();
      return response;
    }
    // Keep the limit until the streamed body has been read to the end.
    const reader = response.body.getReader();
    const body = new ReadableStream({
      async pull(stream) {
        try {
          const { value, done: ended } = await reader.read();
          if (ended) {
            done();
            stream.close();
          } else {
            stream.enqueue(value);
          }
        } catch (err) {
          done();
          stream.error(err);
        }
      },
      cancel(reason) {
        done();
        return reader.cancel(reason);
      },
    });
    return new Response(body, { status: response.status, statusText: response.statusText, headers: response.headers });
  }, (err) => {
    done();
    throw err;
  });
};

const { ActionRegistry } = await import("../runtime/actions.js");
const { AgentNetwork } = await import("../runtime/kernel.js");
const { runAgent } = await import("../runtime/runner.js");
const { TraceBus } = await import("../runtime/trace.js");
const { LlmClient } = await import("../runtime/llm.js");
const { registerActions } = await import(otherSite ? "../bridge/bridge-actions.js" : "../site-actions.js");
const { PrescriptionRules } = await import("../js/rules.js");
const { App } = await import("../js/app.js");
const { MapQuality } = await import("./map_quality.mjs");
const { KB } = await import("../js/kb-data.js");

const config = JSON.parse(await readFile(join(root, `${NETWORK_NAME}.network.json`), "utf8"));
const manifest = JSON.parse(await readFile(join(root, "agent-manifest.json"), "utf8"));
const network = new AgentNetwork(config, NETWORK_NAME);
const scope = { base: BASE, network: NETWORK_NAME };
const registry = new ActionRegistry();
// The last prescription another site was given: {map, text}.
let served = null;
await registerActions({
  register: (action) => {
    if (!otherSite) return registry.register(scope, action);
    const execute = action.name !== "get_prescription" ? action.execute : (args) => {
      const result = action.execute(args);
      if (result.ok) served = { map: PrescriptionRules.assemble(args).map, text: result.reply };
      return result;
    };
    // There is no second site here, so the shared actions stand in for this page's own.
    return registry.register(scope, { ...action, execute, availability: "local-only", callerOrigins: [] });
  },
});

/**
 * Run one worry through the assistant.
 *
 * :param text: The worry, as a visitor would type it.
 * :return: {map, reply, refused, error}: the drawn map or null, the final reply, and how many drafts the page refused.
 */
// Keep the site's last refusal, so a failed case says why.
let lastRefusal = "";
let refusedTotal = 0;
let refusals = [];
let drafts = [];
// What the model sent back, word for word, so a call that arrives broken shows whether the model
// wrote it so or the reading of its calls broke it: the tool calls as the router sent them, and the
// text of any call Gemma wrote in its own format.
let raws = [];
const readSse = LlmClient.prototype._readSse;
LlmClient.prototype._readSse = async function (...args) {
  const result = await readSse.apply(this, args);
  const calls = (result.toolCalls || []).map((call) => `${call.id?.startsWith("text_call_") ? "[read from text] " : ""}${call.function?.name} ${String(call.function?.arguments || "").slice(0, 400)}`);
  raws.push(calls.length ? calls.join(" | ") : `text: ${String(result.content || "").replace(/\s+/g, " ").slice(0, 300)}`);
  return result;
};
const textToolCalls = LlmClient.textToolCalls;
LlmClient.textToolCalls = (content) => {
  raws.push(`Gemma text call: ${String(content).replace(/\s+/g, " ").slice(0, 600)}`);
  return textToolCalls(content);
};
// Both ways to draw: the agent's choice for a registered worry, and its own map for another. One
// hands over to the other inside the page, so only the outer call is kept.
let inside = false;
for (const name of ["drawRegistered", "showPrescription"]) {
  const original = App.page[name].bind(App.page);
  App.page[name] = (args) => {
    if (inside) return original(args);
    drafts.push(structuredClone(args));
    inside = true;
    let check;
    try {
      check = original(args);
    } finally {
      inside = false;
    }
    if (check && check.ok === false) {
      lastRefusal = String(check.reason || "");
      refusedTotal += 1;
      // What the agent sent, so a refusal shows what it was refused for (a registered choice's fields,
      // or a draft's category and gate count).
      const sent = name === "drawRegistered"
        ? { category: args?.category, audience: args?.audience, feared_harm: args?.feared_harm, starting_points: args?.starting_points }
        : { category: args?.category, audience: args?.audience, gates: Array.isArray(args?.threats) ? args.threats.length : undefined };
      refusals.push(`sent ${JSON.stringify(sent)} -> ${lastRefusal}`);
    }
    return check;
  };
}

/**
 * Count what one run cost: model calls, the seconds spent waiting for the model, and refused drafts.
 *
 * :param trace: The run's trace.
 * :return: {calls, modelSeconds, refusedTotal}.
 */
function usage(trace) {
  const started = new Map();
  let calls = 0;
  let waited = 0;
  for (const event of trace.events) {
    if (event.kind !== "model_call") continue;
    if (event.phase === "start") {
      calls += 1;
      started.set(event.id, event.t);
    } else if (event.phase === "end" && started.has(event.id)) {
      waited += event.t - started.get(event.id);
    }
  }
  // The tools the model called, in order, so a failed case shows where the model went round in circles.
  const tools = trace.events
    .filter((event) => event.kind === "tool" && event.phase === "end")
    .map((event) => {
      const args = JSON.stringify(event.args ?? {}).replace(/\s+/g, " ").slice(0, 400);
      const result = String(event.resultPreview || event.error || "").replace(/^\{"action":"[^"]*","requestId":"[^"]*",/, "{").replace(/\s+/g, " ").slice(0, 200);
      return `${event.tool} ${args} -> ${result}`;
    });
  return { calls, modelSeconds: Math.round(waited / 1000), refusedTotal, refusals: [...refusals], tools, raws: [...raws] };
}

async function runOne(text) {
  served = null;
  App.page.clearPrescription();
  App.page.refused = 0;
  App.page.askedGate = false;
  App.page.askedStart = "";
  lastRefusal = "";
  refusedTotal = 0;
  refusals = [];
  raws = [];
  drafts = [];
  const trace = new TraceBus();
  const ctx = {
    network,
    manifest,
    actions: registry,
    baseOrigin: BASE,
    displayOrigin: new URL(BASE).host,
    trace,
    isTop: true,
    frontMan: network.findFrontMan(),
    history: [],
    llm: new LlmClient(mock ? { baseUrl: "browser://mock", apiKey: "", trace, mock: true } : { baseUrl: "https://openrouter.ai/api/v1", apiKey: key, trace }),
    modelOverride: model,
    confirmWebsiteActions: async () => true,
  };
  try {
    const result = await runAgent(ctx, ctx.frontMan, text, null, []);
    return { map: otherSite ? served?.map : App.page.prescription, reply: String(result?.text || ""), refused: App.page.refused, why: lastRefusal, error: "", ...usage(trace) };
  } catch (err) {
    return { map: App.page.prescription, reply: "", refused: App.page.refused, error: String(err?.message || err).slice(0, 300), ...usage(trace) };
  }
}

/**
 * Draw saved drafts again, in the order the model sent them, without calling a model.
 *
 * :param saved: The drafts of one case.
 * :return: What runOne returns.
 */
function replayOne(saved) {
  App.page.clearPrescription();
  App.page.refused = 0;
  App.page.askedGate = false;
  App.page.askedStart = "";
  lastRefusal = "";
  refusedTotal = 0;
  refusals = [];
  raws = [];
  drafts = [];
  for (const draft of saved.drafts) {
    App.page[Array.isArray(draft.threats) ? "showPrescription" : "drawRegistered"](structuredClone(draft));
  }
  return { map: App.page.prescription, reply: saved.reply || "", refused: App.page.refused, why: lastRefusal, error: "", calls: 0, modelSeconds: 0, refusedTotal, refusals: [...refusals], tools: [] };
}

/**
 * Judge one result against what the case expects.
 *
 * :param item: The test case.
 * :param run: The result of runOne.
 * :return: "pass", "fail" or "error", and a short reason.
 */
function judge(item, run) {
  if (run.error) return ["error", run.error];
  const drawn = run.map?.category || "";
  if (item.expect === "no_map") {
    return drawn ? ["fail", `drew ${drawn}, expected no map`] : ["pass", "no map, as expected"];
  }
  if (!drawn) return ["fail", `no map drawn${run.refused ? ` (${run.refused} drafts refused)` : ""}${run.why ? `; last refusal: ${run.why.slice(0, 300)}` : ""}`];
  const faults = MapQuality.problems(run.map);
  if (otherSite) {
    // Every line of the prescription must reach the other site as this site wrote it.
    const plain = (text) => text.replace(/[*_`#>\\]/g, "").replace(/^\s*[-•]\s+/gm, "").replace(/\s+/g, " ").trim();
    const reply = plain(run.reply);
    const lines = served.text.split("\n").map(plain).filter(Boolean);
    const lost = lines.filter((line) => !reply.includes(line));
    if (lost.length) faults.push(`${lost.length} of ${lines.length} lines did not arrive word for word, such as "${lost[0].slice(0, 120)}"`);
  }
  const sound = (text) => (faults.length ? ["fail", `${text}, but ${faults.join("; ")}`] : ["pass", text]);
  if (item.expect === "unregistered" && drawn !== "unregistered") return ["fail", `drew ${drawn}, expected unregistered`];
  if (item.expect === "unregistered") return sound(`drew ${drawn}`);
  // The right worry from the wrong start gives the wrong shields. "A1" must be drawn, "A1?" may be,
  // and "*" means the worry names no start, so any will do.
  const wanted = item.entries?.[drawn];
  if (wanted && !wanted.includes("*")) {
    const points = run.map.threats.map((gate) => gate.id.slice(5)).filter((id) => id[0] === "A");
    const off = points.filter((id) => !wanted.includes(id) && !wanted.includes(`${id}?`));
    const lost = wanted.filter((id) => !id.endsWith("?") && !points.includes(id));
    if (off.length) faults.push(`starting points the worry does not describe: ${off.join(", ")}`);
    if (lost.length) faults.push(`starting points the worry describes but the map lacks: ${lost.join(", ")}`);
  }
  if (run.map.audience && run.map.audience !== item.audience) return ["fail", `drew for ${run.map.audience}, expected ${item.audience}`];
  return item.expect.includes(drawn) ? sound(`drew ${drawn}`) : ["fail", `drew ${drawn}, expected ${item.expect.join(" or ")}`];
}

const all = JSON.parse(await readFile(join(root, "data", "kb_test_cases.json"), "utf8")).cases;
const only = option("only", "");
// An id this version does not have means an old folder or a typing mistake: stop before any cost.
const unknown = only ? only.split(",").filter((id) => !all.some((item) => item.id === id)) : [];
if (unknown.length) {
  console.error(`Stopped before calling the model. This folder has no test case: ${unknown.join(", ")}.\nIs it an older version? Unpack the newest zip here first: ${root}`);
  finished = true;
  process.exit(1);
}
const checkedDates = Object.values(KB.categories).map((data) => String(data.last_checked || "")).sort();
const version = `${Object.keys(KB.categories).length} categories, ${all.length} cases, knowledge base checked ${checkedDates.at(-1)}`;
console.log(`Folder: ${root}\nVersion: ${version}`);
const from = Number(option("from", "0"));
const limit = Number(option("limit", String(all.length)));
const chosen = (only ? all.filter((item) => only.split(",").includes(item.id)) : all).slice(from, from + limit);
// --resume keeps the cases already finished (tools/out/kb_test_rows.json) and runs the rest, so a
// run that Windows or Node stopped can go on where it ended.
const resume = process.argv.includes("--resume");

/**
 * Write the results so far, so a stopped run still leaves them.
 */
async function writeResults() {
  const passed = rows.filter((row) => row.verdict === "pass").length;
  await mkdir(join(root, "tools", "out"), { recursive: true });
  const md = [`# KB test results — ${new Date().toISOString().slice(0, 16)} — ${model}`, "", `Version: ${version}${replay ? " (replay of saved drafts, no model called)" : ""}`, "", `Passed ${passed} of ${rows.length}.`, "",
    "| id | audience | result | reason | seconds | calls, refused, model time |", "|---|---|---|---|---|---|",
    ...rows.map((row) => `| ${row.id} | ${row.audience} | ${row.verdict} | ${row.reason.replace(/\|/g, "/")} | ${row.seconds} | ${row.cost} |`)];
  await writeFile(join(root, "tools", "out", "kb_test_results.md"), md.join("\n") + "\n");
  const csv = ["id,audience,result,reason,seconds,cost,reply", ...rows.map((row) => [row.id, row.audience, row.verdict, row.reason, row.seconds, row.cost, row.reply]
    .map((value) => `"${String(value).replace(/"/g, '""')}"`).join(","))];
  await writeFile(join(root, "tools", "out", "kb_test_results.csv"), "﻿" + csv.join("\n") + "\n");
  await writeFile(join(root, "tools", "out", "kb_test_rows.json"), JSON.stringify(rows));
  return passed;
}

const out = join(root, "tools", "out");
await mkdir(out, { recursive: true });
const details = join(out, "kb_test_details.txt");
const rows = [];
if (resume) {
  try {
    rows.push(...JSON.parse(await readFile(join(out, "kb_test_rows.json"), "utf8")));
  } catch {
    // Nothing finished yet: start from the first case.
  }
  await appendFile(details, `\n--- resumed ${new Date().toISOString().slice(0, 16)} after ${rows.length} cases ---\n`);
  console.log(`Resuming after ${rows.length} finished cases.`);
} else {
  await writeFile(details, `KB test details — ${new Date().toISOString().slice(0, 16)} — ${model}\nEvery refused draft is listed, for passed cases too.\n`);
}
const draftsFile = join(out, "kb_test_drafts.json");
const prescriptions = join(out, "kb_test_prescriptions.txt");
if (!resume) {
  await writeFile(prescriptions, `Prescriptions as the page shows them — ${new Date().toISOString().slice(0, 16)} — ${model}\n${version}\n\n`);
}
let savedDrafts = [];
if (replay) {
  // Nobody is there to answer which starting points the worry describes, or which gate a shield is for.
  App.page.askStart = false;
  App.page.askGate = false;
  const named = process.argv[process.argv.indexOf("--replay") + 1];
  const file = named && !named.startsWith("--") ? named : draftsFile;
  try {
    savedDrafts = JSON.parse(await readFile(file, "utf8")).cases;
  } catch (err) {
    console.error(`No saved drafts to replay (${file}): ${String(err?.message || err).slice(0, 200)}`);
    finished = true;
    process.exit(1);
  }
  console.log(`Replaying ${savedDrafts.length} saved cases. No model is called.`);
} else if (resume) {
  try {
    savedDrafts = JSON.parse(await readFile(draftsFile, "utf8")).cases;
  } catch {
    // No drafts were saved before this run.
  }
}
const sameCase = (item) => (saved) => saved.id === item.id && saved.audience === item.audience && saved.input === item.input;
let skipped = 0;
const doneAt = new Set(rows.map((row) => row.n));
for (const [index, item] of chosen.entries()) {
  if (doneAt.has(index)) {
    continue;
  }
  const started = Date.now();
  const saved = replay ? savedDrafts.find(sameCase(item)) : null;
  if (replay && !saved) {
    skipped += 1;
    continue;
  }
  let run = replay ? replayOne(saved) : await runOne(item.input);
  // Stop at once when the key cannot be used any more; every later case would fail the same way.
  if (/HTTP (?:401|402|403)/.test(run.error)) {
    console.log(`[${index + 1}/${chosen.length}] ${item.id} ${item.audience}: stopped — ${run.error.slice(0, 200)}`);
    break;
  }
  // A busy provider answers 429, or a call ran past the time limit: wait and try once more.
  if (/429|timeout|timed out|aborted|connect to the AI router/i.test(run.error)) {
    await new Promise((resolve) => setTimeout(resolve, 20000));
    run = await runOne(item.input);
  }
  if (!replay && !run.error) {
    savedDrafts = savedDrafts.filter((one) => !sameCase(item)(one));
    savedDrafts.push({ id: item.id, audience: item.audience, input: item.input, drafts: structuredClone(drafts), reply: run.reply });
    await writeFile(draftsFile, JSON.stringify({ model, version, cases: savedDrafts }));
  }
  const [verdict, judged] = judge(item, run);
  const start = App.page.choice?.starting_points.join("+");
  const reason = start ? `${judged} [start ${start}]` : judged;
  const seconds = Math.round((Date.now() - started) / 1000);
  const cost = `${run.calls || 0} calls, ${run.refusedTotal || 0} refused, model ${run.modelSeconds || 0}s`;
  rows.push({ n: index, id: item.id, audience: item.audience, verdict, reason, seconds, cost, reply: run.reply.replace(/\s+/g, " ").slice(0, 200) });
  await writeResults();
  const lines = [``, `=== [${index + 1}/${chosen.length}] ${item.id} ${item.audience}: ${verdict.toUpperCase()} — ${seconds}s [${cost}]`, `Input: ${item.input}`, `Result: ${reason}`];
  (run.refusals || []).forEach((why, n) => lines.push(`Refusal ${n + 1}: ${why}`));
  if (run.reply) lines.push(otherSite ? `Reply:\n${run.reply}` : `Reply: ${run.reply.replace(/\s+/g, " ").slice(0, 400)}`);
  // Failed cases, and passed ones that were refused on the way, show every tool call.
  if (verdict !== "pass" || run.refusedTotal) (run.tools || []).forEach((step, n) => lines.push(`Tool ${n + 1}: ${step}`));
  if (verdict !== "pass" || run.refusedTotal) (run.raws || []).forEach((raw, n) => lines.push(`Model ${n + 1}: ${raw}`));
  await appendFile(details, lines.join("\n") + "\n");
  await appendFile(prescriptions, `${"=".repeat(70)}\n[${index + 1}/${chosen.length}] ${item.id} ${item.audience}: ${verdict.toUpperCase()} — ${reason}\nInput: ${item.input}\n\n${run.map ? App.asText(run.map) : "(no prescription was drawn)"}\n\n`);
  console.log(`[${index + 1}/${chosen.length}] ${item.id} ${item.audience}: ${verdict.toUpperCase()} (${reason}) ${seconds}s [${cost}]`);
}

const passed = await writeResults();
finished = true;
clearInterval(keepAlive);
if (skipped) {
  console.log(`${skipped} cases have no saved drafts and were not judged.`);
}
console.log(`\nPassed ${passed} of ${rows.length}. Results: tools/out/kb_test_results.md and .csv`);
