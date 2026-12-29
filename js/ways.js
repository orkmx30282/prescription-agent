// The page's three ways to a prescription, shown as tabs: our AI agents, the ready prescriptions, and
// the full list. Without this script all three are shown one under another, so nothing is lost.

/**
 * The tabs. Each tab is a button with aria-controls naming its panel.
 */
export class Ways {
  /**
   * Turn the panels into tabs and open the first.
   */
  static start() {
    const list = document.getElementById("ways-tabs");
    const tabs = [...list.querySelectorAll("[role=tab]")];
    list.hidden = false;
    tabs.forEach((tab, index) => {
      tab.addEventListener("click", () => Ways.show(tabs, index));
      tab.addEventListener("keydown", (event) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const next = (index + step + tabs.length) % tabs.length;
        Ways.show(tabs, next);
        tabs[next].focus();
      });
    });
    // A link to something inside a closed tab opens that tab first.
    document.addEventListener("click", (event) => {
      const link = event.target.closest?.('a[href^="#"]');
      if (link) Ways.open(tabs, link.hash);
    }, true);
    window.addEventListener("hashchange", () => Ways.open(tabs, location.hash));
    // The page always opens on the first tab, even from an old bookmark such as "#kb-heading".
    Ways.show(tabs, 0);
    if (Ways.find(tabs, location.hash) >= 0) {
      history.replaceState(null, "", location.pathname + location.search);
      window.scrollTo(0, 0);
    }
  }

  /**
   * The tab whose panel holds an element.
   *
   * :param tabs: The tab buttons.
   * :param hash: The element's address on this page, such as "#kb-heading".
   * :return: The tab's index, or -1.
   */
  static find(tabs, hash) {
    const target = /^#[\w-]+$/.test(hash) ? document.getElementById(hash.slice(1)) : null;
    return target ? tabs.findIndex((tab) => document.getElementById(tab.getAttribute("aria-controls")).contains(target)) : -1;
  }

  /**
   * Open the tab whose panel holds an element, if there is one.
   */
  static open(tabs, hash) {
    const index = Ways.find(tabs, hash);
    if (index >= 0) Ways.show(tabs, index);
  }

  /**
   * Show one panel and hide the others.
   *
   * :param tabs: The tab buttons.
   * :param chosen: The index of the tab to show.
   */
  static show(tabs, chosen) {
    tabs.forEach((tab, index) => {
      tab.setAttribute("aria-selected", String(index === chosen));
      tab.tabIndex = index === chosen ? 0 : -1;
      document.getElementById(tab.getAttribute("aria-controls")).hidden = index !== chosen;
    });
  }
}

Ways.start();
