import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { hubHead, hubPathAllowed } from "../lib/portal/hub-allow.ts";

describe("hub allow-list", () => {
  it("allows portal tools APIs and refuses other paths", () => {
    assert.equal(hubPathAllowed("picker/definitions"), true);
    assert.equal(hubPathAllowed("picker/facets"), true);
    assert.equal(hubPathAllowed("picker/search"), true);
    assert.equal(hubPathAllowed("ch-info"), true);
    assert.equal(hubPathAllowed("ch-info/refresh"), true);
    assert.equal(hubPathAllowed("theme"), true);
    assert.equal(hubPathAllowed("portal-setup/discovery"), true);
    assert.equal(hubPathAllowed("portal-setup/published"), true);
    assert.equal(hubPathAllowed("portal-health"), true);
    assert.equal(hubPathAllowed("picker/secret"), false);
    assert.equal(hubPathAllowed("asset/1"), false);
    assert.equal(hubPathAllowed("../picker/search"), false);
  });

  it("forwards only to listed https heads", () => {
    const hosts = "portal.example.com, other.example.com";
    assert.equal(hubHead("https://portal.example.com", hosts)?.origin, "https://portal.example.com");
    assert.equal(hubHead("https://evil.example.com", hosts), null);
    assert.equal(hubHead("http://portal.example.com", hosts), null);
    assert.equal(hubHead("https://portal.example.com:8443", hosts), null);
    assert.equal(hubHead("https://*.example.com", hosts), null);
  });
});
