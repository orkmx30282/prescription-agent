// Checks that a model request with no answer is stopped, tried once more, and then reported.
// Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import test from "node:test";
import { LlmClient } from "../runtime/llm.js";

/**
 * Make a fetch stand-in: "silent" keeps the connection open and sends nothing; "answer" streams a reply.
 *
 * :param plan: The kind of response for each call, in order.
 * :return: {fetch, calls}.
 */
function fakeFetch(plan) {
  const state = { calls: 0 };
  const fetch = async (url, init) => {
    const kind = plan[state.calls++] || "answer";
    const body = new ReadableStream({
      start(controller) {
        if (kind === "answer") {
          controller.enqueue(new TextEncoder().encode('data: {"model":"m","choices":[{"delta":{"content":"hello"},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n'));
          controller.close();
        }
        init.signal?.addEventListener("abort", () => controller.error(init.signal.reason));
      },
    });
    return new Response(body, { status: 200, headers: { "Content-Type": "text/event-stream" } });
  };
  return { fetch, state };
}

async function withFetch(plan, run) {
  const saved = [globalThis.fetch, LlmClient.STALL_MS];
  const fake = fakeFetch(plan);
  globalThis.fetch = fake.fetch;
  LlmClient.STALL_MS = 50;
  try {
    return await run(fake.state);
  } finally {
    [globalThis.fetch, LlmClient.STALL_MS] = saved;
  }
}

const client = () => new LlmClient({ baseUrl: "https://openrouter.ai/api/v1", apiKey: "sk-test" });
const request = { model: "google/gemma-4-31b-it", messages: [{ role: "user", content: "hi" }] };

test("a provider that sends nothing is stopped and the request is tried once more", async () => {
  await withFetch(["silent", "answer"], async (state) => {
    const result = await client().chat(request);
    assert.equal(result.content, "hello");
    assert.equal(state.calls, 2);
  });
});

test("when the second try sends nothing too, the visitor is asked to send again", async () => {
  await withFetch(["silent", "silent"], async (state) => {
    await assert.rejects(client().chat(request), /sent nothing for .* seconds.*send your message again/);
    assert.equal(state.calls, 2);
  });
});

test("the visitor's own stop is not retried", async () => {
  await withFetch(["silent", "answer"], async (state) => {
    const controller = new AbortController();
    setTimeout(() => controller.abort(), 10);
    await assert.rejects(client().chat({ ...request, signal: controller.signal }));
    assert.equal(state.calls, 1);
  });
});

test("every request caps the answer's length", async () => {
  const saved = globalThis.fetch;
  let sent = null;
  globalThis.fetch = async (url, init) => {
    sent = JSON.parse(init.body);
    return new Response('data: {"choices":[{"delta":{"content":"ok"},"finish_reason":"stop"}]}\n\n', { status: 200 });
  };
  try {
    await client().chat(request);
  } finally {
    globalThis.fetch = saved;
  }
  assert.equal(sent.max_tokens, LlmClient.MAX_OUTPUT_TOKENS);
});
