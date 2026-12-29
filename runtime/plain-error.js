// plain-error.js — a model router's raw errors in words a visitor can act on.
// Added by Prescriptions for Peace of Mind; used by ui.js.

/**
 * Turn a model router's raw error into words a visitor can act on. A busy free model
 * (HTTP 429) is the usual case; other errors are shown as they are.
 *
 * :param message: The error message.
 * :param router: The address of the AI service in use, so a visitor is sent to the right one.
 * :return: The message to show.
 */
export function plainError(message, router = "") {
  const text = String(message || "");
  if (/LLM HTTP 402/.test(text)) {
    const host = hostOf(router);
    if (/(^|\.)openrouter\.ai$/.test(host)) {
      return "Your OpenRouter account has no credit for this. Add credit at openrouter.ai/settings/credits, then send your worry again.";
    }
    if (/(^|\.)otari\.ai$/.test(host) && /insufficient[_ ]funds/i.test(text)) {
      return "Your Otari balance is not enough for this. Add funds at otari.ai/dashboard/organization/billing, then send your worry again. The spending limit you set when connecting does not add funds.";
    }
    return "The AI service says your account cannot pay for this. Check your balance there, then send your worry again.";
  }
  if (/LLM HTTP 503/.test(text)) {
    return "The AI service is busy right now. Wait a few minutes and send your worry again.";
  }
  if (/LLM HTTP 400/.test(text) && /valid API key|Invalid Auth key/i.test(text)) {
    return "The AI service did not accept this key. Copy the whole key again, paste it into API key in ⚙ AI model settings, and press Save and start.";
  }
  if (/LLM HTTP 429/.test(text)) {
    const free = /:free\b/.test(text);
    return free
      ? "The free model is busy right now (too many requests). Wait a minute and send your worry again, or open ⚙ AI model settings and connect again to use the paid model."
      : "The AI service is busy right now (too many requests). Wait a minute and send your worry again.";
  }
  return text;
}

/**
 * The host name of an address, or an empty string when it is not one.
 */
function hostOf(address) {
  try {
    return new URL(address).hostname;
  } catch {
    return "";
  }
}
