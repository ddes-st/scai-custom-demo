import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { matchesQuery } from "../lib/search-match.ts";

describe("word search", () => {
  it("requires every word", () => {
    assert.equal(matchesQuery("Alpine running shoe SKU-12", "alpine shoe"), true);
    assert.equal(matchesQuery("Alpine running shoe SKU-12", "alpine boot"), false);
  });

  it("ignores accents and case", () => {
    assert.equal(matchesQuery("Café Crème", "cafe creme"), true);
    assert.equal(matchesQuery("NAÏVE", "naive"), true);
  });

  it("matches an empty query", () => {
    assert.equal(matchesQuery("anything", "  "), true);
  });
});
