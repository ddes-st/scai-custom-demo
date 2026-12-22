import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parsePicks, serializePicks } from "../lib/picks.ts";

describe("picks JSON", () => {
  it("parses the field value and keeps order", () => {
    const picks = parsePicks('{"definition":"M.PCM.Product","items":[{"id":"a","name":"Alpha"},{"id":"b","name":"Beta"}]}');
    assert.equal(picks?.definition, "M_PCM_Product");
    assert.deepEqual(picks?.items.map((i) => i.id), ["a", "b"]);
  });

  it("keeps max for a one-image field", () => {
    const picks = parsePicks({ definition: "M_Asset", max: 1, items: [{ id: "img", name: "Hero" }, { id: "other", name: "Other" }] });
    assert.equal(picks?.max, 1);
    assert.equal(picks?.items.length, 1);
  });

  it("serialises the same shape the portal rendering reads", () => {
    assert.equal(
      serializePicks({ definition: "M_Brand", items: [{ id: "1", name: "North" }] }),
      '{"definition":"M_Brand","items":[{"id":"1","name":"North"}]}',
    );
  });

  it("drops malformed items and duplicate ids", () => {
    const picks = parsePicks({ definition: "M_Asset", items: [{ id: "x" }, "x", { id: "" }, { name: "no id" }] });
    assert.deepEqual(picks?.items, [{ id: "x", name: "" }]);
  });
});
