import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { accessKeyMatches, accessKeyRequired, sentAccessKey } from "../lib/access-key.ts";

describe("access key", () => {
  it("stays open when no key is configured", () => {
    assert.equal(accessKeyRequired({}), false);
    assert.equal(accessKeyMatches("", {}), true);
  });

  it("accepts PICKER_ACCESS_KEY from either header", () => {
    const env = { PICKER_ACCESS_KEY: "picker-secret-key-value" };
    assert.equal(accessKeyRequired(env), true);
    assert.equal(accessKeyMatches("picker-secret-key-value", env), true);
    assert.equal(accessKeyMatches("wrong", env), false);
    assert.equal(sentAccessKey({ get: (n) => (n === "x-picker-key" ? "picker-secret-key-value" : null) }), "picker-secret-key-value");
    assert.equal(sentAccessKey({ get: (n) => (n === "x-portal-tools-key" ? "picker-secret-key-value" : null) }), "picker-secret-key-value");
  });

  it("accepts PORTAL_TOOLS_KEY as a tenant alias", () => {
    const env = { PORTAL_TOOLS_KEY: "portal-tools-key-value-24" };
    assert.equal(accessKeyMatches("portal-tools-key-value-24", env), true);
    assert.equal(accessKeyMatches("nope", env), false);
  });
});
