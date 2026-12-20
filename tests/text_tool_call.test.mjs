// Checks that a tool call written into the reply text in Gemma's own format is read as a tool call.
// Run: node --test "tests/*.test.mjs"
import assert from "node:assert/strict";
import test from "node:test";
import { LlmClient } from "../runtime/llm.js";

test("a Gemma-format call in the text becomes a tool call", () => {
  const text = 'Drawing it now.<|tool_call>call:draw_prescription{map:{category:<|"|>unregistered<|"|>,worst_cases:[{description:<|"|>the dog is never found, "lost"<|"|>,shields:[{actor:<|"|>individual<|"|>,new:true,type:<|"|>recovery<|"|>}]}]},depth:3}<tool_call|>';
  const { content, toolCalls } = LlmClient.textToolCalls(text);
  assert.equal(content, "Drawing it now.");
  assert.equal(toolCalls.length, 1);
  assert.equal(toolCalls[0].function.name, "draw_prescription");
  const args = JSON.parse(toolCalls[0].function.arguments);
  assert.equal(args.map.category, "unregistered");
  assert.equal(args.map.worst_cases[0].description, 'the dog is never found, "lost"');
  assert.equal(args.map.worst_cases[0].shields[0].new, true);
  assert.equal(args.depth, 3);
});

test("a call with no closing marker at the end of the text is still read", () => {
  const { toolCalls } = LlmClient.textToolCalls('<|tool_call>call:axiom_reviewer{request:<|"|>{"a":1}<|"|>}');
  assert.equal(JSON.parse(toolCalls[0].function.arguments).request, '{"a":1}');
});

test("text that cannot be read is left as it is", () => {
  const text = '<|tool_call>call:draw_prescription{map:<|"|>broken}';
  const { content, toolCalls } = LlmClient.textToolCalls(text);
  assert.equal(toolCalls.length, 0);
  assert.equal(content, text);
});
