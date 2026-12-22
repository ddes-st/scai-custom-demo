import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

describe("setup copies", () => {
  it("match the portal copies", () => {
    const script = fileURLToPath(new URL("../../../tools/check-portal-setup-copies.mjs", import.meta.url));
    const run = spawnSync(process.execPath, [script], { encoding: "utf8" });
    assert.equal(run.status, 0, `${run.stdout}${run.stderr}\nThe portal files are the source of truth. Copy them onto Portal Manager, or run: node tools/check-portal-setup-copies.mjs --sync`);
  });
});
