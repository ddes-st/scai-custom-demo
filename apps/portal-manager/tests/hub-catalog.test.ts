import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hubCatalogClosed } from "../lib/hub-catalog.ts";

describe("hub catalog", () => {
  it("leaves the local catalog open when hub mode is off", () => {
    assert.equal(hubCatalogClosed({}), false);
    assert.equal(hubCatalogClosed({ PORTAL_HUB: "0" }), false);
  });

  it("closes the local catalog when hub mode is on", () => {
    assert.equal(hubCatalogClosed({ PORTAL_HUB: "1" }), true);
  });
});
