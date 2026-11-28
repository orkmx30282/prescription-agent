// Registers this website's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
// The rules live in js/rules.js and the page object in js/app.js; this file only wraps them.
import { App } from "./js/app.js";
import { PrescriptionRules } from "./js/rules.js";

/**
 * Describes the site's operations as actions the agents can call.
 */
class SiteActions {
  /**
   * Register every site action with the runtime.
   *
   * :param actions: The runtime registry facade with a register(definition) method.
   */
  static registerActions(actions) {
    actions.register(SiteActions.listCategoriesAction());
    actions.register(SiteActions.getCategoryAction());
    actions.register(SiteActions.getAxiomsAction());
    actions.register(SiteActions.getMapAction());
    actions.register(SiteActions.getCatalogueAction());
    actions.register(SiteActions.showPrescriptionAction());
  }

  /**
   * The read that lists the registered worries.
   *
   * :return: The action definition.
   */
  static listCategoriesAction() {
    return {
      name: "list_categories",
      description: "List the worries in the knowledge base: each category id with its keywords and starting points. Call it first for every new worry, to pick the category that fits, or to see that none fits.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => PrescriptionRules.listCategories(),
    };
  }

  /**
   * The read that returns one category's gates and shields.
   *
   * :return: The action definition.
   */
  static getCategoryAction() {
    return {
      name: "get_category",
      description: "Read one registered worry in full: STOP Rule, note (structure rules), starting points, the shields at each gate (key_shields) and the last lines of defence (worst_case_shields). Call it before building a map for a registered worry.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: { type: "string", enum: PrescriptionRules.categoryIds(), description: "Category id from website_list_categories." },
        },
      },
      execute: (args) => PrescriptionRules.getCategory(args.id),
    };
  }

  /**
   * The read that returns the common axioms.
   *
   * :return: The action definition.
   */
  static getAxiomsAction() {
    return {
      name: "get_axioms",
      description: "Read the common axioms: what a STOP Rule may be, the gate structure, the shield rules and the integrity rules. Call it before building or reviewing a map, in the same reply as website_get_category.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => PrescriptionRules.getAxioms(),
    };
  }

  /**
   * The read that returns the map on the page.
   *
   * :return: The action definition.
   */
  static getMapAction() {
    return {
      name: "get_map",
      description: "Read the map now on the page (null if none) and its version. Call it before changing an existing map: results from earlier turns are not kept.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => App.page.getState(),
    };
  }

  /**
   * The read that lists general shields for worries that are not in the knowledge base.
   *
   * :return: The action definition.
   */
  static getCatalogueAction() {
    return {
      name: "get_shield_catalogue",
      description: "For a worry that is not in the knowledge base: list general shields drawn from the knowledge base, each with its domain, name, type, actor and the threat it stops. Use a shield's name word for word with its type; write your own summary naming the gate it stops. Read all domains that could apply.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        properties: {
          domain: { type: "string", enum: PrescriptionRules.getCatalogue().domains, description: "Optional: one domain. Leave it out to list every shield." },
        },
      },
      execute: (args) => PrescriptionRules.getCatalogue(args?.domain),
    };
  }

  /**
   * The write that draws a prescription map on the page.
   *
   * :return: The action definition.
   */
  static showPrescriptionAction() {
    const shield = {
      type: "object",
      additionalProperties: false,
      required: ["name", "summary"],
      properties: {
        type: { type: "string", enum: PrescriptionRules.SHIELD_TYPES },
        actor: { type: "string", enum: PrescriptionRules.ACTORS },
        name: { type: "string", minLength: 1, maxLength: 400 },
        summary: { type: "string", minLength: 1, maxLength: 1000, description: "One sentence ending '..., which breaks the chain to Gate X.'" },
        new: { type: "boolean", description: "Unregistered maps only: true for a shield that is not in the shield catalogue." },
        catalogue: { type: "boolean", description: "Registered maps only: true for an extra shield from the shield catalogue that fits the worry but is not in the category. Name and type word for word; write your own summary." },
      },
    };
    const shields = { type: "array", maxItems: 8, items: shield };
    return {
      name: "show_prescription",
      description: "Call it only when the visitor asks for a prescription or a change to it. Draw the map on the page, replacing any map there. The site checks the structure and the axioms it can check; if it refuses, fix every problem in result.reason and call it once more.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["category", "audience", "subject", "protect", "stop_rule", "start_threat", "threats", "worst_cases"],
        properties: {
          category: { type: "string", enum: [...PrescriptionRules.categoryIds(), PrescriptionRules.UNREGISTERED], description: "Category id, or unregistered when none fits." },
          audience: { type: "string", enum: ["individual", "organization"], description: "individual: a person or family. organization: a company, school or group. Keep only shields whose actor fits." },
          subject: { type: "string", maxLength: 200, description: "The visitor: \"You\" or \"Your ...\" (Your company, Your agency). Never the threat or someone in the news." },
          protect: { type: "string", maxLength: 200 },
          stop_rule: { type: "string", minLength: 1, maxLength: 400 },
          start_threat: { type: "string", maxLength: 300 },
          threats: {
            type: "array",
            minItems: 2,
            maxItems: 30,
            items: {
              type: "object",
              additionalProperties: false,
              required: ["id", "description", "is_final", "next_threats", "shields"],
              properties: {
                id: { type: "string", maxLength: 12, description: "Gate A, Gate B1, Gate D23..." },
                description: { type: "string", maxLength: 300 },
                is_final: { type: "boolean" },
                next_threats: { type: "array", maxItems: 4, items: { type: "string", maxLength: 12 } },
                shields: shields,
              },
            },
          },
          worst_cases: {
            type: "array",
            minItems: 1,
            maxItems: 8,
            items: {
              type: "object",
              additionalProperties: false,
              required: ["description", "shields"],
              properties: {
                description: { type: "string", maxLength: 300 },
                shields: shields,
              },
            },
          },
        },
      },
      execute: (args) => App.page.showPrescription(args),
    };
  }
}

// The runtime calls the module's registerActions export.
export const registerActions = SiteActions.registerActions;
