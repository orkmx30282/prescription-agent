// What the city's assistant can read on this page.
import { CityPage } from "./script.js";
import { PARTNER } from "./partner.js";

/**
 * Registers the page's one read.
 *
 * :param actions: The runtime registry facade with a register(definition) method.
 */
export function registerActions(actions) {
  actions.register({
    name: "get_city_news",
    description: "Read this fictional city's example news on trains, roads and city hall, and the link to the other website. Call it when the visitor asks about trains, roads, getting home or the city.",
    effect: "read",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    execute: () => ({ note: "This city does not exist and this news is made up. Say so first, before any of it.", news: CityPage.NEWS, other_website: { name: PARTNER.label, link: `${PARTNER.base}/` } }),
  });
}
