// The box under an AI-drafted prescription that lets the visitor suggest the worry for the knowledge
// base. Nothing leaves the page until the visitor presses the button; the text can be changed first.

/**
 * The "Suggest this worry" box.
 */
export class SuggestWorry {
  static ISSUES = "https://github.com/orkmx30282/prescription-agent/issues/new";

  /** GitHub refuses an address much longer than this. */
  static MAX_URL = 7500;

  static CUT = "\n\n[The rest did not fit here.]";

  /**
   * Show the box for a draft, filled in with its text, or hide it.
   *
   * :param text: The draft as text, or an empty string when there is no draft.
   */
  static show(text) {
    const box = document.getElementById("suggest-worry");
    if (!box) return;
    box.hidden = !text;
    box.removeAttribute("open");
    document.getElementById("suggest-text").value = text;
  }

  /**
   * The address of a new GitHub issue with the visitor's text filled in.
   *
   * :param text: What the visitor chose to send.
   * :return: The address, cut to a length GitHub accepts.
   */
  static address(text) {
    const build = (body) => `${SuggestWorry.ISSUES}?${new URLSearchParams({ title: "Suggested worry", body })}`;
    let kept = [...text.trim()];
    let url = build(kept.join(""));
    while (url.length > SuggestWorry.MAX_URL) {
      kept = kept.slice(0, Math.floor(kept.length * 0.95));
      url = build(kept.join("") + SuggestWorry.CUT);
    }
    return url;
  }

  /**
   * Connect the button.
   */
  static bind() {
    document.getElementById("suggest-send")?.addEventListener("click", () => {
      const text = document.getElementById("suggest-text").value;
      if (text.trim()) window.open(SuggestWorry.address(text), "_blank", "noopener");
    });
  }
}
