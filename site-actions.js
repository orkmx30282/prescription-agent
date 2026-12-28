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
    actions.register(SiteActions.compareWorriesAction());
    actions.register(SiteActions.drawPrescriptionAction());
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
      description: "List the worries in the knowledge base, one line each: the category id, its keywords and a one-sentence definition (who is at risk, what happens, what is lost). Call it first for every new worry, to pick the two or three whose definitions match what the visitor fears, or to see that none does.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: () => PrescriptionRules.listForAgents(),
    };
  }

  /**
   * The read that puts a few worries side by side, so the agent can choose between them.
   *
   * :return: The action definition.
   */
  static compareWorriesAction() {
    return {
      name: "compare_worries",
      description: "Compare up to three registered worries: when another one fits better (note), how each can begin (starting_points) and the threats it protects against, with their gate ids (harms). Call it before website_draw_prescription.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["ids"],
        properties: {
          ids: { type: "array", minItems: 1, maxItems: 3, items: { type: "string" }, description: "Category ids from website_list_categories." },
        },
      },
      execute: (args) => PrescriptionRules.compareWorries(args.ids),
    };
  }

  /**
   * The write that draws a registered worry's prescription. The agent only chooses; the page builds
   * the gates, shields and worst cases from the knowledge base.
   *
   * :return: The action definition.
   */
  static drawPrescriptionAction() {
    return {
      name: "draw_prescription",
      description: "Call it only when the visitor asks for a prescription or a change to it, for a registered worry. You only choose; the page builds it from the knowledge base. The result holds what your reply needs.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["category", "audience", "subject", "protect", "feared_harm", "starting_points"],
        properties: {
          category: { type: "string", description: "The category id that fits best." },
          audience: { type: "string", enum: ["individual", "organization"], description: "individual: a person or family. organization: a company, school or group." },
          subject: { type: "string", maxLength: 200, description: "\"You\", \"Your mother\", \"Your company\". Never the threat." },
          protect: { type: "string", maxLength: 200, description: "What is at risk, in a few words: \"your savings\"." },
          feared_harm: { type: "string", maxLength: 4, description: "The gate id, from compare_worries harms, whose threat is what the visitor fears, such as \"C\". If none is, this worry does not fit." },
          starting_points: { type: "array", maxItems: 12, items: { type: "string", maxLength: 4 }, description: "Every starting point whose cause the worry names: [\"A1\"] for one cause, [\"A1\", \"A3\"] for two, [\"A1\", \"A2\", \"A4\"] for three, and so on. None it does not name. [\"all\"] only when it names no cause at all; a worry that names even one cause lists those instead." },
          other_worries: { type: "array", maxItems: 2, items: { type: "string" }, description: "The next closest ids, offered to the visitor." },
        },
      },
      execute: (args) => App.page.drawRegistered(args),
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
      description: "Read one registered worry in full, with its gates and shields. Use it as a model when you draft a map for a worry that is not registered.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["id"],
        properties: {
          id: { type: "string", description: "Category id from website_list_categories." },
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
      description: "Read the axioms: STOP Rule, gates, shields, integrity. Call it before drafting or reviewing a map for a worry that is not registered.",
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
      execute: (args) => {
        App.page.readCatalogue = true;
        return PrescriptionRules.getCatalogue(args?.domain);
      },
    };
  }

  /**
   * The write that draws a map the agent wrote itself, for a worry the knowledge base does not have.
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
        summary: { type: "string", minLength: 1, maxLength: 1000, description: "One sentence ending '..., which breaks the chain to Gate X.', X being the gate it is listed at: list each shield at the gate whose threat it keeps from happening, never an A gate." },
        new: { type: "boolean", description: "true for a shield that is not in the shield catalogue." },
      },
    };
    const shields = { type: "array", maxItems: 8, items: shield };
    return {
      name: "show_prescription",
      description: "Call it only when the visitor asks for a prescription for a worry that is not registered: it draws the map you drafted. The site checks the structure and the axioms it can check; if it refuses, fix every problem in result.reason and call it once more.",
      effect: "write",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["category", "audience", "subject", "protect", "stop_rule", "start_threat", "threats", "worst_cases"],
        properties: {
          category: { type: "string", description: "unregistered" },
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
                // The same shape as at a gate; spelled out once, as every model call carries the schema.
                shields: { type: "array", maxItems: 8, items: { type: "object", required: ["name", "summary"], properties: { type: { type: "string" }, actor: { type: "string" }, name: { type: "string" }, summary: { type: "string" }, new: { type: "boolean" } } } },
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
