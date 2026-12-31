import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { Feedback } from "../js/feedback.js";

test("only the answers and the prescription's name are sent", () => {
  const fields = Feedback.fields({ clear: "yes", shield: "yes", comment: "  Short words helped  ", trap: "", worry: "my secret" }, "phone_scam (individual)");
  assert.deepEqual(Object.fromEntries(fields), { "form-name": "feedback", "bot-field": "", prescription: "phone_scam (individual)", clear: "yes", shield: "yes", comment: "Short words helped" });
});

test("an empty answer is not sent, and a long comment is cut", () => {
  assert.equal(Feedback.fields({ comment: "   " }, "phone_scam (individual)"), null);
  assert.equal(Feedback.fields({ comment: "a".repeat(900) }, "x").get("comment").length, Feedback.MAX_COMMENT);
});

test("the form Netlify looks for has every field that is sent, and agents leave it alone", async () => {
  const html = await readFile(new URL(`../${Feedback.ENDPOINT}`, import.meta.url), "utf8");
  assert.match(html, /<form name="feedback"[^>]*data-netlify="true"[^>]*data-nsdeploy-ignore/);
  for (const name of Feedback.fields({ clear: "yes" }, "x").keys()) if (name !== "form-name") assert.ok(html.includes(`name="${name}"`), name);
  assert.match(await readFile(new URL("../index.html", import.meta.url), "utf8"), /<form id="feedback-form" data-nsdeploy-ignore>/);
});
