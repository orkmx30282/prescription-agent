// The actions this site shares with other agent sites, through its action bridge.
// The build names this file in bridge/agent-manifest.json. When another site's assistant
// calls this site, the bridge loads it in a hidden frame on this site's origin, which has
// no page. Only the names in the manifest's "actions.agentTools" reach a partner's agents.
// It imports only js/rules.js and the knowledge base, which never touch the page.
import { PrescriptionRules } from "../js/rules.js";

/**
 * Shares the knowledge-base reads with every agent site. They return only what this
 * site publishes anyway (the knowledge base and axioms are CC BY 4.0), so the owner
 * chose "*" for them. Drawing the map stays on this site's own page.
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
  }
}

export const registerActions = BridgeActions.registerActions;
