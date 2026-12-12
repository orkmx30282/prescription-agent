// Netlify leaves dot folders out of a manual deploy, so _redirects serves /.well-known/* from
// well-known/. The copies must match the generated originals.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync, readdirSync } from "node:fs";

const root = new URL("../", import.meta.url);

test("well-known/ holds the same discovery files as .well-known/", () => {
  const names = readdirSync(new URL(".well-known/", root)).sort();
  assert.deepEqual(readdirSync(new URL("well-known/", root)).sort(), names);
  for (const name of names) {
    assert.equal(readFileSync(new URL(`well-known/${name}`, root), "utf8"), readFileSync(new URL(`.well-known/${name}`, root), "utf8"), `${name} differs`);
  }
  assert.match(readFileSync(new URL("_redirects", root), "utf8"), /^\/\.well-known\/\*\s+\/well-known\/:splat\s+200!$/m);
});
