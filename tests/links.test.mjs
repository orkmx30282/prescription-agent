import assert from "node:assert/strict";
import { test } from "node:test";
import { dropOutsideLinks } from "../runtime/links.js";

const SITE = "https://prescriptions-peace-of-mind.netlify.app";

test("a web address the model made up is not shown, and the name stays", () => {
  assert.equal(dropOutsideLinks("use [Take It Down](https://takeitdown.info/).", SITE), "use Take It Down.");
  assert.equal(dropOutsideLinks("Go to https://example.org/help now.", SITE), "Go to (find the official site by its name) now.");
  assert.equal(dropOutsideLinks("[https://example.org](https://example.org)", SITE), "(find the official site by its name)");
});

test("names, numbers and this site's own links stay as they are", () => {
  for (const text of ["Report it (US: ic3.gov; Japan: #9110). Adults: StopNCII.org.", "Call 911.", `[This page](${SITE}/#map)`, "**Root cause:** x\n- a (b) [c]"]) {
    assert.equal(dropOutsideLinks(text, SITE), text);
  }
});
