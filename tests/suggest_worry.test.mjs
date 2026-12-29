import assert from "node:assert/strict";
import { test } from "node:test";
import { SuggestWorry } from "../js/suggest-worry.js";

test("the suggestion opens a new issue in this repository with the visitor's text", () => {
  const url = new URL(SuggestWorry.address("  Birds & fruit trees\n100% lost? #1  "));
  assert.equal(url.origin + url.pathname, "https://github.com/orkmx30282/prescription-agent/issues/new");
  assert.equal(url.searchParams.get("body"), "Birds & fruit trees\n100% lost? #1");
});

test("a long suggestion is cut to a length GitHub accepts, and says so", () => {
  for (const text of ["shield ".repeat(5000), "果樹の実が鳥に食べられる😀".repeat(500)]) {
    const url = SuggestWorry.address(text);
    assert.ok(url.length <= SuggestWorry.MAX_URL);
    assert.ok(new URL(url).searchParams.get("body").endsWith(SuggestWorry.CUT));
  }
});
