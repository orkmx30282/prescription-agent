/**
 * Take web links out of a reply that the site did not supply.
 *
 * The knowledge base gives names and numbers, never web addresses, so an address in a reply is one
 * the model made up and may lead to the wrong site. The link's words stay; the address goes.
 * Links to this site stay.
 *
 * :param text: The reply.
 * :param origin: This site's origin.
 * :return: The reply without outside links.
 */
export function dropOutsideLinks(text, origin) {
  const own = (address) => {
    try { return new URL(address, origin).origin === origin; } catch { return false; }
  };
  return String(text ?? "")
    .replace(/\[([^\]\n]+)\]\(([^\s)]+)[^)\n]*\)/g, (link, words, address) => {
      if (own(address)) return link;
      return /^\s*(?:https?:\/\/|www\.)/i.test(words) ? "(find the official site by its name)" : words;
    })
    .replace(/(?<!\]\()<?\b(?:https?:\/\/|www\.)[^\s<>)\]]+>?/gi, (address) => (own(address.replace(/^<|>$/g, "")) ? address : "(find the official site by its name)"));
}
