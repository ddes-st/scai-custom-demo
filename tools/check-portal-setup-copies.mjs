#!/usr/bin/env node
/**
 * Fail when the portal and Portal Manager copies of the shared setup (and theme tokens) differ.
 * The CLI and the portal discovery API use the portal copy. The /setup wizard uses the Portal
 * Manager copy. The portal files are the source of truth.
 *
 *   node tools/check-portal-setup-copies.mjs
 *   node tools/check-portal-setup-copies.mjs --sync
 *
 * --sync copies each differing portal file onto Portal Manager, then checks again.
 * The default check only reports. Tests run the default check, so they never rewrite files.
 */
import { copyFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repo = join(dirname(fileURLToPath(import.meta.url)), "..");

export const PORTAL_SETUP_COPIES = [
  ["examples/portal/src/lib/portal/setup/core.mjs", "apps/portal-manager/lib/portal/setup/core.mjs"],
  ["examples/portal/src/lib/portal/setup/md5.mjs", "apps/portal-manager/lib/portal/setup/md5.mjs"],
  ["examples/portal/src/lib/portal/setup/translations.mjs", "apps/portal-manager/lib/portal/setup/translations.mjs"],
  ["examples/portal/src/lib/portal/theme-tokens.ts", "apps/portal-manager/lib/portal/theme-tokens.ts"],
];

export function checkPortalSetupCopies(root = repo) {
  const mismatches = [];
  for (const [portalRel, managerRel] of PORTAL_SETUP_COPIES) {
    const portal = readFileSync(join(root, portalRel));
    const manager = readFileSync(join(root, managerRel));
    if (!portal.equals(manager)) mismatches.push({ portal: portalRel, manager: managerRel });
  }
  return mismatches;
}

export function syncPortalSetupCopies(root = repo) {
  const mismatches = checkPortalSetupCopies(root);
  for (const m of mismatches) copyFileSync(join(root, m.portal), join(root, m.manager));
  return mismatches;
}

function report(mismatches) {
  for (const m of mismatches) {
    console.error(`Setup copies differ:\n  ${m.portal}\n  ${m.manager}`);
  }
  console.error("The portal files are the source of truth. Copy each portal file onto Portal Manager:");
  for (const m of mismatches) {
    console.error(`  ${m.portal}  →  ${m.manager}`);
  }
  console.error("Or run: node tools/check-portal-setup-copies.mjs --sync");
  console.error("Then run the check again: node tools/check-portal-setup-copies.mjs");
}

const isMain = Boolean(process.argv[1]) && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const sync = process.argv.includes("--sync");
  if (sync) {
    const copied = syncPortalSetupCopies();
    if (copied.length) {
      for (const m of copied) console.log(`Copied ${m.portal} → ${m.manager}`);
    }
  }
  const mismatches = checkPortalSetupCopies();
  if (mismatches.length) {
    report(mismatches);
    process.exit(1);
  }
  console.log(`Portal setup copies match (${PORTAL_SETUP_COPIES.length} files).`);
}
