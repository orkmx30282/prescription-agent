// The words a visitor sees when the AI service refuses a call name the service in use.
import assert from "node:assert/strict";
import test from "node:test";
import { plainError } from "../runtime/plain-error.js";

const OTARI_402 = 'LLM HTTP 402: {"detail":"Insufficient funds ($0.00) to serve this request.","code":"insufficient_funds"}';

test("no credit: each service's own visitors are sent to that service", () => {
  const openRouter = plainError('LLM HTTP 402: {"error":{"message":"Insufficient credits"}}', "https://openrouter.ai/api/v1");
  assert.match(openRouter, /^Your OpenRouter account has no credit/);
  for (const host of ["api.otari.ai", "eu.api.otari.ai"]) {
    const otari = plainError(OTARI_402, `https://${host}/api/v1`);
    assert.match(otari, /^Your Otari balance is not enough/);
    assert.match(otari, /does not add funds/);
    assert.doesNotMatch(otari, /OpenRouter/);
  }
});

test("no credit: any other service, a missing address or a missing price gets the general words", () => {
  for (const [message, router] of [
    ["LLM HTTP 402: x", "https://api.example.com/v1"],
    ["LLM HTTP 402: x", "https://notopenrouter.ai/v1"],
    ["LLM HTTP 402: x", undefined],
    ['LLM HTTP 402: {"code":"pricing_required"}', "https://api.otari.ai/api/v1"],
  ]) {
    assert.match(plainError(message, router), /^The AI service says your account cannot pay/);
  }
});

test("other errors keep their words", () => {
  assert.match(plainError("LLM HTTP 503: x"), /busy right now/);
  assert.match(plainError("LLM HTTP 429: google/gemma:free"), /free model is busy/);
  assert.equal(plainError("Something else"), "Something else");
});
