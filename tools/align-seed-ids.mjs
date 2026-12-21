/**
 * Points the seed YAML at the collection and site ids the Sites API created,
 * for the duration of one push. The files in git keep their ids.
 *
 *   node tools/align-seed-ids.mjs apply
 *   node tools/align-seed-ids.mjs restore
 */
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";

const seedRoot = fileURLToPath(new URL("../authoring/seed/", import.meta.url));
const backupPath = join(tmpdir(), "scai-seed-align.json");
const action = process.argv[2];

function walkFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(path, out);
    else if (entry.name.endsWith(".yml")) out.push(path);
  }
  return out;
}

function guid(value) {
  const hex = String(value ?? "").replace(/[{}-]/g, "").toLowerCase();
  if (!/^[0-9a-f]{32}$/.test(hex)) return "";
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

function forms(id) {
  const dashed = guid(id);
  const compact = dashed.replace(/-/g, "");
  return [...new Set([dashed, dashed.toUpperCase(), `{${dashed}}`, `{${dashed.toUpperCase()}}`, compact, compact.toUpperCase()])];
}

if (action === "restore") {
  if (!existsSync(backupPath)) process.exit(0);
  const backup = JSON.parse(readFileSync(backupPath, "utf8"));
  for (const [file, contents] of Object.entries(backup)) writeFileSync(file, contents);
  rmSync(backupPath, { force: true });
  console.log(`Restored ${Object.keys(backup).length} seed files.`);
  process.exit(0);
}

if (action !== "apply") throw new Error("Use apply or restore.");

const user = JSON.parse(readFileSync(new URL("../.sitecore/user.json", import.meta.url), "utf8"));
const token = user.endpoints?.xmCloud?.accessToken;
const wanted = process.env.XMC_ENV;
const envEntry = Object.entries(user.endpoints ?? {}).find(([name, endpoint]) => name !== "xmCloud" && /sitecorecloud\.io/.test(endpoint?.host ?? "") && (!wanted || name === wanted));
if (!token || !envEntry) throw new Error("Run `dotnet sitecore cloud login` and `cloud environment connect` first.");
const endpoint = `${envEntry[1].host.replace(/\/$/, "")}/sitecore/api/authoring/graphql/v1`;

async function gql(query, variables) {
  const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ query, variables }) });
  const body = await response.json();
  if (body.errors?.length) throw new Error(body.errors.map((error) => error.message).join("; "));
  return body.data;
}

const live = new Map();
async function walk(path) {
  const data = await gql(`query($p:String!){ item(where:{path:$p, language:"en"}){ itemId children(first:500){ nodes { path } } } }`, { p: path });
  if (!data.item) return;
  live.set(path.toLowerCase(), guid(data.item.itemId));
  for (const child of data.item.children?.nodes ?? []) await walk(child.path);
}
const selection = JSON.parse(execFileSync(process.execPath, [fileURLToPath(new URL("./setup-catalog.mjs", import.meta.url))], { encoding: "utf8" }));
for (const collection of selection.collections) await walk(`/sitecore/content/${collection.id}`);

const files = walkFiles(seedRoot);
const idMap = new Map();
const parsed = files.map((file) => {
  const text = readFileSync(file, "utf8");
  const id = guid(text.match(/^ID:\s*"?\{?([0-9a-fA-F-]{32,36})\}?"?/m)?.[1]);
  const path = text.match(/^Path:\s*"?([^\r\n"]+)"?/m)?.[1]?.trim();
  return { file, text, id, path };
});
for (const item of parsed) {
  const found = item.path ? live.get(item.path.toLowerCase()) : "";
  if (item.id && found && found !== item.id) idMap.set(item.id, found);
}
if (!idMap.size) {
  console.log("Seed ids already match the content tree.");
  process.exit(0);
}

const backup = {};
let changed = 0;
for (const item of parsed) {
  let next = item.text;
  for (const [from, to] of idMap) {
    for (const form of forms(from)) {
      const replacement = form.startsWith("{") ? `{${to.toUpperCase()}}` : form === form.toUpperCase() && !form.includes("-") ? to.replace(/-/g, "").toUpperCase() : form === form.toUpperCase() ? to.toUpperCase() : form.includes("-") ? to : to.replace(/-/g, "");
      next = next.split(form).join(replacement);
    }
  }
  if (next !== item.text) {
    backup[item.file] = item.text;
    writeFileSync(item.file, next);
    changed++;
  }
}
writeFileSync(backupPath, JSON.stringify(backup));
console.log(`Aligned ${changed} seed files to ${idMap.size} live ids. The git files are restored after the push.`);
