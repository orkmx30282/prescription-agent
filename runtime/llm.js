// llm.js — the LlmClient intrinsic: an OpenAI-compatible chat-completions client.
// Changed by agentic-web. See README.md in this folder for what changed.

import { assertModelForRouter, normalizeModelName } from "./model.js";
import { ProviderError } from "./provider-error.js";

function hostOf(url) {
  try { return new URL(url).host; } catch { return url || "?"; }
}

export function isMockResponse(configuredMock, routeKind, model) {
  return !!configuredMock || routeKind === "mock" || /neuro-san-mock/.test(model || "");
}

export function browserMockCompletion(messages = [], tools = []) {
  const called = new Set(messages.filter((m) => m?.role === "tool" && m.name).map((m) => m.name));
  const available = (tools || []).map((tool) => tool?.function).filter((fn) => fn?.name);
  const next = available.find((fn) => !called.has(fn.name));
  const lastUser = [...messages].reverse().find((m) => m?.role === "user");
  const request = typeof lastUser?.content === "string" ? lastUser.content : JSON.stringify(lastUser?.content || "");
  if (next) {
    const args = {};
    const schema = next.parameters || {};
    for (const name of schema.required || []) args[name] = request;
    for (const name of ["request", "inquiry", "search_terms", "query", "input"]) {
      if (schema.properties?.[name] || (schema.required || []).includes(name)) args[name] ??= request;
    }
    return {
      content: "",
      toolCalls: [{
        id: `call_${next.name}`,
        type: "function",
        function: { name: next.name, arguments: JSON.stringify(args) },
      }],
      finishReason: "tool_calls",
      usage: null,
      model: "neuro-san-mock-browser",
    };
  }
  const results = messages.filter((m) => m?.role === "tool").map((m) => String(m.content || ""));
  const content = results.length
    ? `(mock summary) Based on the tools I consulted: ${results.join(" ").slice(0, 1200)}`
    : "(mock) I have no grounded tool output to summarize for this request.";
  return { content, toolCalls: [], finishReason: "stop", usage: null, model: "neuro-san-mock-browser" };
}

//
// In production this is @langchain/openai's ChatOpenAI pointed at a router base
// URL. Here it is a direct fetch to any OpenAI-compatible endpoint (LiteLLM,
// OpenRouter, vLLM, Ollama, Docker Model Runner, or the demo mock router). The
// BYOK key is never put in the URL and is sent only to the chosen router as
// Authorization.

export class LlmClient {
  // Seconds without any answer after which a model request is stopped (see _chatOnce).
  static STALL_MS = 90000;
  // Most tokens one answer may have. A full map is a few thousand; a model that starts repeating
  // itself was seen writing 70,000 tokens for ten minutes before this limit.
  static MAX_OUTPUT_TOKENS = 8192;

  constructor({ baseUrl, apiKey, trace, mock, publisherFunded }) {
    this.baseUrl = (baseUrl || "").replace(/\/$/, "");
    this.trace = trace;
    this.mock = !!mock;
    // A publisher-funded router is paid for by the site. It needs no key and
    // never receives the visitor's.
    this.publisherFunded = !!publisherFunded;
    this.apiKey = this.publisherFunded ? "" : apiKey || "";
  }

  // messages: [{role, content, tool_calls?, tool_call_id?, name?}]
  // tools: [{type:'function', function:{name, description, parameters}}]
  // onContentDelta: (text) => void  — streamed natural-language tokens
  async chat(request) {
    try {
      return await this._chatOnce(request);
    } catch (err) {
      // A provider that stops answering before anything was shown is tried once more; the router
      // usually sends the second request to another provider.
      if (err?.stalled && !err.shownText && !request.signal?.aborted) {
        return await this._chatOnce(request);
      }
      throw err;
    }
  }

  async _chatOnce({ model, messages, tools, origin, parentSpan, onContentDelta, signal }) {
    model = normalizeModelName(model);
    // A real (non-mock) router with no API key: refuse rather than forward the
    // placeholder "demo" to a live provider (which returns a confusing 401). This
    // happens e.g. when a shared/reloaded URL keeps the proxy router but no saved
    // BYOK profile/key is available in this browser.
    if (!this.mock && !this.publisherFunded && (!this.apiKey || this.apiKey === "demo")) {
      throw new Error(`An AI provider key is required for ${hostOf(this.baseUrl) || "the configured provider"}. Open ⚙ AI model settings, paste your key, then select Save and start. Your key stays in this browser and is sent only to the configured provider.`);
    }
    assertModelForRouter(model, this.mock, hostOf(this.baseUrl));
    const span = this.trace?.start("model_call", {
      parent: parentSpan,
      origin,
      model,
      mock: this.mock,
      routerHost: hostOf(this.baseUrl),
      endpoint: `${this.baseUrl}/chat/completions`,
      keySource: this.publisherFunded ? "none: paid for by this site" : this.apiKey ? "local BYOK (not shown)" : "none",
      toolNames: (tools || []).map((t) => t.function.name),
    });

    const body = {
      model,
      messages,
      stream: true,
      max_tokens: LlmClient.MAX_OUTPUT_TOKENS,
    };
    if (tools && tools.length) {
      body.tools = tools;
      body.tool_choice = "auto";
    }

    try {
      if (this.baseUrl === "browser://mock") {
        signal?.throwIfAborted?.();
        const result = browserMockCompletion(messages, tools);
        if (result.content) {
          onContentDelta?.(result.content);
          this.trace?.update(span, { streamChunk: result.content });
        }
        this.trace?.end(span, {
          finishReason: result.finishReason,
          contentChars: result.content.length,
          toolCalls: result.toolCalls.map((t) => t.function.name),
          usage: null,
          mock: true,
          verifiedReal: false,
          respModel: result.model,
          routeKind: "browser-mock",
        });
        return result;
      }
      // Stop a request when nothing arrives for a while: some providers keep the connection
      // open without answering, and the visitor would wait forever.
      const stall = new AbortController();
      let stallTimer = null;
      const touch = () => {
        clearTimeout(stallTimer);
        stallTimer = setTimeout(() => stall.abort(), LlmClient.STALL_MS);
      };
      const forward = () => stall.abort(signal.reason);
      signal?.addEventListener("abort", forward, { once: true });
      if (signal?.aborted) forward();
      touch();
      let shownText = false;
      const showDelta = (text) => {
        shownText = true;
        onContentDelta?.(text);
      };
      try {
        const headers = {
          "Content-Type": "application/json",
          ...(this.apiKey ? { Authorization: `Bearer ${this.apiKey}` } : {}),
        };
        if (hostOf(this.baseUrl) === "api.anthropic.com") {
          headers["anthropic-dangerous-direct-browser-access"] = "true";
        }
        const resp = await fetch(`${this.baseUrl}/chat/completions`, {
          method: "POST",
          headers,
          body: JSON.stringify(body),
          signal: stall.signal,
        });
        if (!resp.ok) {
          const txt = await resp.text().catch(() => "");
          // A publisher-funded router's plain-text refusal (its free allowance is used
          // up, say) is written for the visitor, so show it as it is. The trace keeps the
          // status, and an empty body falls back to the usual message.
          if (this.publisherFunded && txt.trim() && (resp.headers.get("Content-Type") || "").startsWith("text/plain")) {
            this.trace?.update(span, { httpStatus: resp.status });
            throw new Error(txt.slice(0, 300));
          }
          throw new Error(`LLM HTTP ${resp.status}: ${txt.slice(0, 300)}`);
        }

        const routeKind = resp.headers.get("X-Nsdeploy-LLM-Route") || "";
        const result = await this._readSse(resp, showDelta, span, stall.signal, touch);
        const respMock = isMockResponse(this.mock, routeKind, result.model);
        this.trace?.end(span, {
          finishReason: result.finishReason,
          contentChars: result.content.length,
          toolCalls: result.toolCalls.map((t) => t.function.name),
          usage: result.usage,
          mock: respMock,
          verifiedReal: !respMock && !!result.model,
          respModel: result.model,
          routeKind,
        });
        return result;
      } catch (err) {
        if (stall.signal.aborted && !signal?.aborted) {
          const stalled = new Error(`The AI provider sent nothing for ${LlmClient.STALL_MS / 1000} seconds, so the request was stopped. Please send your message again.`);
          stalled.stalled = true;
          stalled.shownText = shownText;
          throw stalled;
        }
        throw err;
      } finally {
        clearTimeout(stallTimer);
        signal?.removeEventListener("abort", forward);
      }
    } catch (err) {
      const friendlyError = ProviderError.friendly(err, this.baseUrl);
      if (err?.name === "AbortError" && signal?.aborted) {
        this.trace?.end(span, { status: "steered", interrupted: true });
      } else {
        this.trace?.fail(span, friendlyError);
      }
      throw friendlyError;
    }
  }

  async _readSse(resp, onContentDelta, span, signal, touch = () => {}) {
    const reader = resp.body.getReader();
    const cancel = () => reader.cancel(signal?.reason).catch(() => {});
    signal?.addEventListener("abort", cancel, { once: true });
    if (signal?.aborted) {
      await cancel();
      signal.throwIfAborted();
    }
    const dec = new TextDecoder();
    let buf = "";
    let content = "";
    const toolCalls = []; // assembled by index
    let finishReason = null;
    let usage = null;
    let model = null;

    const handleChunk = (json) => {
      if (json.model) model = json.model;
      if (json.usage) usage = json.usage;
      const choice = json.choices?.[0];
      if (!choice) return;
      const delta = choice.delta || {};
      if (delta.content) {
        content += delta.content;
        if (!signal?.aborted) {
          onContentDelta?.(delta.content);
          this.trace?.update(span, { streamChunk: delta.content });
        }
      }
      if (delta.tool_calls) {
        for (const tc of delta.tool_calls) {
          const idx = LlmClient.toolCallSlot(toolCalls, tc);
          if (!toolCalls[idx]) toolCalls[idx] = { id: tc.id, type: "function", function: { name: "", arguments: "" } };
          if (tc.id) toolCalls[idx].id = tc.id;
          if (tc.function?.name) toolCalls[idx].function.name += tc.function.name;
          if (tc.function?.arguments) toolCalls[idx].function.arguments += tc.function.arguments;
          // Gemini 3 puts a thought signature here. It rejects the next request unless
          // the signature comes back on the same call, so keep the field as received.
          if (tc.extra_content) toolCalls[idx].extra_content = tc.extra_content;
        }
      }
      if (choice.finish_reason) finishReason = choice.finish_reason;
    };

    try {
      for (;;) {
        const { value, done } = await reader.read();
        signal?.throwIfAborted();
        touch();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        let nl;
        while ((nl = buf.indexOf("\n")) >= 0) {
          const line = buf.slice(0, nl).trim();
          buf = buf.slice(nl + 1);
          if (!line || !line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (payload === "[DONE]") continue;
          try {
            handleChunk(JSON.parse(payload));
          } catch {
            /* ignore malformed keep-alive lines */
          }
        }
      }
    } finally {
      signal?.removeEventListener("abort", cancel);
    }

    const calls = toolCalls.filter(Boolean);
    if (calls.length === 0 && content.includes("<|tool_call>")) {
      const found = LlmClient.textToolCalls(content);
      if (found.toolCalls.length) {
        return { content: found.content, toolCalls: found.toolCalls, finishReason: "tool_calls", usage, model };
      }
    }
    return { content, toolCalls: calls, finishReason, usage, model };
  }

  /**
   * Read tool calls that a model wrote into its text in Gemma's own format
   * (<|tool_call>call:name{key:<|"|>text<|"|>,n:1}<tool_call|>) instead of sending them as tool calls.
   * Some routers pass Gemma 4's calls through as text, and the visitor then saw the raw call.
   *
   * :param content: The text of the model's reply.
   * :return: {content, toolCalls}: the text without the calls, and the calls that could be read.
   */
  static textToolCalls(content) {
    const toolCalls = [];
    const QUOTE = '<|"|>';
    const pattern = /<\|tool_call>\s*call:([\w.-]+)\s*(\{[\s\S]*?\})\s*(?:<tool_call\|>|$)/g;
    const rest = content.replace(pattern, (whole, name, body) => {
      const parts = body.split(QUOTE);
      if (parts.length % 2 === 0) return whole;
      const json = parts.map((part, i) => (i % 2 === 1
        ? JSON.stringify(part)
        : part.replace(/([{,]\s*)([A-Za-z_][\w-]*)\s*:/g, '$1"$2":'))).join("");
      let args;
      try { args = JSON.parse(json); } catch { return whole; }
      toolCalls.push({ id: `text_call_${toolCalls.length + 1}`, type: "function", function: { name, arguments: JSON.stringify(args) } });
      return "";
    });
    return { content: rest.trim(), toolCalls };
  }

  /**
   * Return the slot in toolCalls that one streamed tool-call piece belongs to.
   *
   * Most routers number each call with index. Gemini sends each call whole and with no
   * index, so a piece with a new id starts a new call.
   *
   * :param toolCalls: The calls put together so far, one per slot.
   * :param piece: One entry of a chunk's delta.tool_calls.
   * :return: The slot number.
   */
  static toolCallSlot(toolCalls, piece) {
    if (Number.isInteger(piece.index)) return piece.index;
    const last = toolCalls.length - 1;
    // A piece with no id, or the same id, continues the call before it.
    if (last >= 0 && (!piece.id || piece.id === toolCalls[last]?.id)) return last;
    return toolCalls.length;
  }
}
