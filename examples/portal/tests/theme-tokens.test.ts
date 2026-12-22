import { test, describe } from "node:test";
import assert from "node:assert/strict";
import { BRAND_HUB_CANVAS, TOKEN_DEFAULTS, tokenDefaults } from "../src/lib/portal/theme-tokens";

describe("tokenDefaults", () => {
  test("other verticals keep the cream canvas", () => {
    assert.equal(tokenDefaults()["--site-canvas"], TOKEN_DEFAULTS["--site-canvas"]);
    assert.equal(TOKEN_DEFAULTS["--site-canvas"], "#e7e3da");
  });
  test("the brand hub canvas is white", () => {
    assert.equal(BRAND_HUB_CANVAS, "#ffffff");
    assert.equal(tokenDefaults(true)["--site-canvas"], "#ffffff");
    assert.equal(tokenDefaults(true)["--site-surface"], TOKEN_DEFAULTS["--site-surface"]);
  });
});
