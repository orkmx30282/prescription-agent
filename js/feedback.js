// The box under every prescription that lets a user say whether it helped, without an account.
// Nothing leaves the page until the user presses Send. The worry's words are never sent: only the
// answers, the comment and the name of the prescription. Netlify Forms receives them; the form it
// looks for at deploy time is in feedback-form.html.

/**
 * The "Did this prescription help?" box.
 */
export class Feedback {
  static ENDPOINT = "feedback-form.html";

  static FORM_NAME = "feedback";

  static MAX_COMMENT = 500;

  /** The prescription on the page, such as "phone_scam (individual)". */
  static about = "";

  /**
   * Show an empty box for a prescription, or hide it.
   *
   * :param about: The name of the prescription, or an empty string when there is none.
   */
  static show(about) {
    const box = document.getElementById("feedback");
    if (!box) return;
    box.hidden = !about;
    if (about === Feedback.about) return;
    Feedback.about = about;
    const form = document.getElementById("feedback-form");
    for (const field of Array.from(form.elements || [])) {
      if (field.type === "radio") field.checked = false;
      else if (field.name) field.value = "";
    }
    form.hidden = false;
    document.getElementById("feedback-status").textContent = "";
  }

  /**
   * What is sent: the answers, the comment and the prescription's name. Nothing else on the page.
   *
   * :param answers: {clear, shield, comment, trap}, as the user filled them in.
   * :param about: The name of the prescription.
   * :return: The form fields, or null when the user answered nothing.
   */
  static fields(answers, about) {
    const comment = String(answers.comment || "").trim().slice(0, Feedback.MAX_COMMENT);
    if (!answers.clear && !answers.shield && !comment) return null;
    return new URLSearchParams({
      "form-name": Feedback.FORM_NAME,
      "bot-field": answers.trap || "",
      prescription: about,
      clear: answers.clear || "",
      shield: answers.shield || "",
      comment,
    });
  }

  /**
   * Send the answers and say plainly whether they arrived.
   */
  static async send() {
    const form = document.getElementById("feedback-form");
    const status = document.getElementById("feedback-status");
    const button = document.getElementById("feedback-send");
    const data = new FormData(form);
    const body = Feedback.fields({ clear: data.get("clear"), shield: data.get("shield"), comment: data.get("comment"), trap: data.get("bot-field") }, Feedback.about);
    if (!body) {
      status.textContent = "Choose an answer or write a few words first.";
      return;
    }
    button.disabled = true;
    status.textContent = "Sending…";
    try {
      const response = await fetch(Feedback.ENDPOINT, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: body.toString() });
      if (!response.ok) throw new Error(String(response.status));
      form.hidden = true;
      status.textContent = "Thank you. We received your answer.";
    } catch {
      status.textContent = "Sorry, your answer was not sent. Your words are still here. Please try again later.";
    } finally {
      button.disabled = false;
    }
  }

  /**
   * Connect the form.
   */
  static bind() {
    document.getElementById("feedback-form")?.addEventListener("submit", (event) => {
      event.preventDefault();
      Feedback.send();
    });
  }
}
