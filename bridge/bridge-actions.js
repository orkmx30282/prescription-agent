// The actions this site shares with other agent sites, through its action bridge.
// The build names this file in bridge/agent-manifest.json. When another site's assistant
// calls this site, the bridge loads it in a hidden frame on this site's origin, which has
// no page. Only the names in the manifest's "actions.agentTools" reach a partner's agents.
// It imports only js/rules.js, js/prescription-text.js and the knowledge base, which never
// touch the page.
import { PrescriptionRules } from "../js/rules.js";
import { PrescriptionText } from "../js/prescription-text.js";

/**
 * Shares the knowledge-base reads and the finished prescription, as text, with every agent
 * site. They return only what this site publishes anyway (the knowledge base and axioms are
 * CC BY 4.0), so the owner chose "*" for them. Drawing on the page stays on this site.
 */
class BridgeActions {
  /**
   * Every site on the web.
   */
  static EVERY_SITE = ["*"];

  /**
   * Register the shared reads.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register({
      name: "list_categories",
      description: "List the worries in the knowledge base, one line each: the category id, its keywords and a one-sentence definition. Call it first for every new worry, to pick the category that fits, or to see that none fits.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => PrescriptionRules.listForAgents(),
    });
    actions.register({
      name: "get_category",
      description: "Read one registered worry in full: STOP Rule, note (structure rules), starting points, the shields at each gate (key_shields) and the last lines of defence (worst_case_shields). Call it before building a map for a registered worry.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: { type: "string", enum: PrescriptionRules.categoryIds(), description: "Category id from website_list_categories." },
        },
      },
      execute: (args) => PrescriptionRules.getCategory(args.id),
    });
    actions.register({
      name: "get_axioms",
      description: "Read the common axioms: what a STOP Rule may be, the gate structure, the shield rules and the integrity rules. Call it before building or reviewing a map, in the same reply as website_get_category.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => PrescriptionRules.getAxioms(),
    });
    actions.register({
      name: "get_prescription",
      description: "Get the finished prescription for a registered worry, as text: what to do if it is happening now, the root cause, every gate with the shields that keep it from happening, and the worst cases. This site builds it from its knowledge base; no model writes any of it. Pick the category from website_list_categories first. After it succeeds, your whole reply to the visitor is the prescription, every line copied word for word, never a summary.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.EVERY_SITE,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["category", "audience"],
        properties: {
          category: { type: "string", enum: PrescriptionRules.categoryIds(), description: "Category id from website_list_categories." },
          audience: { type: "string", enum: ["individual", "organization"], description: "individual: a person or family. organization: a company, school or group." },
          starting_points: { type: "array", maxItems: 12, items: { type: "string", maxLength: 200 }, description: "Optional. The ids, such as [\"A1\"], of the causes the worry names, from website_get_category. Left out, the prescription covers the worry's usual causes, as this site's own list does." },
        },
      },
      execute: BridgeActions.getPrescription,
    });
  }

  /**
   * Build a registered worry's prescription and write it as text.
   *
   * It never asks back for the causes. In real-model runs, an agent that was sent a list to choose
   * from often sent the same call again until its steps ran out, and the visitor got nothing. The
   * bridge opens a new frame for every call, so nothing here can count the calls either. An id this
   * worry does not have is left out; with none left, the usual causes are drawn.
   *
   * :param args: {category, audience, starting_points}. starting_points may be left out.
   * :return: {ok: true, category, audience, starting_points, how_to_reply, reply} or
   *     {ok: false, reason} for an audience the worry has no prescription for.
   */
  static getPrescription(args) {
    const points = PrescriptionRules.startingPoints(args.category, args.audience).map((point) => point.id);
    const asked = (args.starting_points || []).flatMap((item) => item.match(/\bA[0-9]*\b/g) || []);
    const built = PrescriptionRules.assemble({ ...args, starting_points: asked.filter((id) => points.includes(id)) });
    if (!built.ok) {
      return { ok: false, reason: built.reason };
    }
    return {
      ok: true,
      category: args.category,
      audience: args.audience,
      starting_points: built.starting_points,
      how_to_reply: "Send the visitor the whole of reply, every line, word for word. They see nothing else, so a summary would lose gates and shields.",
      reply: PrescriptionText.asText(built.map),
    };
  }
}

export const registerActions = BridgeActions.registerActions;
