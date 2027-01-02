// The fictional city's page. It gets prescriptions from another website through that site's
// action bridge (Worldwide Agentic Web MVP spec, section 7), after the visitor agrees.
import { ActionBridgeClient } from "./runtime/action-transport.js";
import { PARTNER } from "./partner.js";

/**
 * The page: its example news, the worry buttons and the prescription it shows.
 */
export class CityPage {
  /**
   * The example news. It is made up and never changes.
   */
  static NEWS = {
    "Trains": "The River Line has stopped. The Hill Line is running.",
    "Roads": "River Road is flooded and closed.",
    "City hall": "Open until 22:00 as a place to wait. This is an example, not a real shelter.",
  };

  /**
   * What the page says when the visitor does not agree. The page says it, not the AI model.
   */
  static DECLINED = "You chose not to ask the other website, so nothing was sent.";

  /**
   * The worries on the buttons, with the category and causes asked for, and the same in plain words (sent).
   */
  static WORRIES = [
    { title: "I can't get home from work", detail: "The trains have stopped in the heavy rain.", category: "stranded_away_from_home", starting_points: ["A1"], sent: "stranded away from home, because a storm stopped the trains or buses" },
    { title: "My home could flood", detail: "I live near the river.", category: "storm_flood", starting_points: ["A"], sent: "storm and flood at home, because a river rises or drains overflow" },
    { title: "The power or water could stop", detail: "At home, for hours or days.", category: "home_lifeline_outage", starting_points: ["A1", "A2"], sent: "power or water cut at home" },
    { title: "A caller says he is from city hall", detail: "He wants me to send money.", category: "phone_scam", starting_points: ["A1"], sent: "phone scam, by a caller posing as a bank, the police or a government office" },
  ];

  /**
   * Fill in the news and the buttons.
   */
  static start() {
    for (const [name, text] of Object.entries(CityPage.NEWS)) {
      const term = document.createElement("dt");
      term.textContent = name;
      const value = document.createElement("dd");
      value.textContent = text;
      document.getElementById("news").append(term, value);
    }
    for (const worry of CityPage.WORRIES) {
      const button = document.createElement("button");
      button.type = "button";
      const title = document.createElement("strong");
      title.textContent = worry.title;
      const detail = document.createElement("span");
      detail.textContent = worry.detail;
      button.append(title, detail);
      button.addEventListener("click", () => CityPage.choose(worry, button));
      document.getElementById("worries").append(button);
    }
  }

  /**
   * Ask the visitor, then get the prescription and show it.
   *
   * :param worry: One of WORRIES.
   * :param button: The button pressed, disabled while the other site is asked.
   */
  static async choose(worry, button) {
    const args = { category: worry.category, audience: "individual", starting_points: worry.starting_points };
    if (!await CityPage.ask(worry.sent)) {
      CityPage.message(CityPage.DECLINED);
      return;
    }
    button.disabled = true;
    CityPage.message(`Asking ${PARTNER.host}…`);
    try {
      const answer = await CityPage.fetchPrescription(args);
      if (!answer?.ok) {
        throw new Error(answer?.reason || "It sent no prescription.");
      }
      CityPage.show(answer.reply, `Sent by ${PARTNER.host}, word for word. No AI was used.`);
    } catch (error) {
      console.error("The other website did not answer", error);
      CityPage.message(`${PARTNER.host} did not answer, so there is no prescription to show. Please try again, or open that website yourself.`);
    } finally {
      button.disabled = false;
    }
  }

  /**
   * Show what will be sent and to whom, before any contact.
   *
   * :param sent: The request in plain words.
   * :return: True only when the visitor presses "Ask that website".
   */
  static ask(sent) {
    const dialog = document.getElementById("ask");
    document.getElementById("ask-host").textContent = `${PARTNER.label} (${PARTNER.host})`;
    document.getElementById("ask-sent").textContent = `Worry: ${sent}. For: a person or family.`;
    return new Promise((resolve) => {
      dialog.returnValue = "";
      document.getElementById("ask-yes").onclick = () => dialog.close("yes");
      document.getElementById("ask-no").onclick = () => dialog.close("no");
      dialog.addEventListener("close", () => resolve(dialog.returnValue === "yes"), { once: true });
      dialog.showModal();
    });
  }

  /**
   * Call get_prescription on the other site's own origin, in a hidden frame.
   *
   * :param args: The request.
   * :return: The other site's answer.
   */
  static async fetchPrescription(args) {
    const client = new ActionBridgeClient(`${PARTNER.base}/bridge/action-bridge.html`, PARTNER.label);
    try {
      await client.connect();
      return await client.request("execute", { name: "get_prescription", args, requestId: crypto.randomUUID(), slyData: {} });
    } finally {
      client.dispose();
    }
  }

  /**
   * Show a short message in place of a prescription.
   *
   * :param text: The message.
   */
  static message(text) {
    document.getElementById("result").hidden = false;
    document.getElementById("result-from").textContent = text;
    document.getElementById("result-body").replaceChildren();
  }

  /**
   * Show a prescription. Every line is kept, as text only, so nothing in it can act on this page.
   *
   * :param text: The prescription the other site sent.
   * :param from: Where it came from.
   */
  static show(text, from) {
    CityPage.message(from);
    const body = document.getElementById("result-body");
    let list = null;
    for (const line of String(text).split("\n")) {
      if (!line.trim()) {
        list = null;
        continue;
      }
      const shield = line.match(/^- \[(\w+)\] (.*)$/);
      if (shield) {
        if (!list) {
          list = document.createElement("ul");
          body.append(list);
        }
        const item = document.createElement("li");
        const type = document.createElement("b");
        type.textContent = shield[1];
        item.append(type, ` ${shield[2]}`);
        list.append(item);
        continue;
      }
      list = null;
      const heading = /^(Gate [A-Z]\d*\b.*:|Worst cases$)/.test(line);
      const part = document.createElement(heading ? "h3" : "p");
      part.textContent = line;
      if (line.startsWith("If it is happening now:")) {
        part.className = "now";
      } else if (line.startsWith("If this happens, the chain moves on")) {
        part.className = "next";
      }
      body.append(part);
    }
    document.getElementById("result").scrollIntoView({ block: "start" });
    document.getElementById("result-h").focus({ preventScroll: true });
  }
}

if (document.getElementById("worries")) {
  CityPage.start();
}
