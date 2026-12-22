#!/usr/bin/env node
/**
 * Pushes .env.local to the linked Vercel project with the Vercel CLI.
 * Values go to the CLI on stdin; nothing is printed.
 *
 *   node scripts/push-vercel-env.mjs [production|preview|development ...]
 *
 * Default environments: production preview. Run `vercel link` first.
 * Empty values are skipped.
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";

const envs = process.argv.slice(2).length ? process.argv.slice(2) : ["production", "preview"];
const SKIP = new Set();
if (!fs.existsSync(".vercel/project.json")) {
  console.error("Not linked. Run: vercel link");
  process.exit(1);
}
const vars = {};
for (const line of fs.readFileSync(".env.local", "utf8").split(/\r?\n/)) {
  const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
  if (!m || SKIP.has(m[1])) continue;
  let v = m[2];
  if (v.startsWith('"') && v.endsWith('"')) v = JSON.parse(v);
  if (v !== "") vars[m[1]] = v;
}
const shell = process.platform === "win32";
for (const env of envs) {
  for (const [key, value] of Object.entries(vars)) {
    spawnSync("vercel", ["env", "rm", key, env, "--yes"], { stdio: "ignore", shell });
    const r = spawnSync("vercel", ["env", "add", key, env], { input: value, stdio: ["pipe", "ignore", "pipe"], shell });
    console.log(`${r.status === 0 ? "ok  " : "FAIL"} ${env.padEnd(11)} ${key}${r.status === 0 ? "" : "  " + String(r.stderr).trim().split("\n").pop()}`);
  }
}
console.log("Done. Redeploy for the values to take effect: vercel --prod");
