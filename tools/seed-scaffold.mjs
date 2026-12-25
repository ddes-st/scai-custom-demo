/**
 * Channels creates each site from the Empty template before the seed push.
 * Those items keep the API ids and the Empty templates. A CreateOnly push
 * leaves them as they are, so Home stays empty and Page Designs never gets
 * the template mapping that applies the header and footer.
 *
 * This check tells the seed when those Channels items still need the YAML
 * field values. A later run, after the seed has written them, leaves existing
 * items alone.
 *
 *   node tools/seed-scaffold.mjs
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const seedRoot = fileURLToPath(new URL("../authoring/seed/", import.meta.url));
const catalog = JSON.parse(readFileSync(new URL("../authoring/setup/catalog.json", import.meta.url), "utf8"));
const selection = JSON.parse(execFileSync(process.execPath, [fileURLToPath(new URL("./setup-catalog.mjs", import.meta.url))], { encoding: "utf8" }));

const API_HOME_TEMPLATES = new Set([
  "eb4ffc9693e04f77be94477c15b72576",
  "612c6c0e09694c9bad99073301a669ed",
]);

function guid(value) {
  const hex = String(value ?? "").replace(/[{}-]/g, "").toLowerCase();
  return /^[0-9a-f]{32}$/.test(hex) ? hex : "";
}

function walkFiles(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(path, out);
    else if (entry.name.endsWith(".yml")) out.push(path);
  }
  return out;
}

const yamlByPath = new Map();
for (const file of walkFiles(seedRoot)) {
  const text = readFileSync(file, "utf8");
  const path = text.match(/^Path:\s*"?([^\r\n"]+)"?/m)?.[1]?.trim();
  const template = guid(text.match(/^Template:\s*"?\{?([0-9a-fA-F-]{32,36})\}?"?/m)?.[1]);
  const mapping = text.match(/Hint: TemplatesMapping\r?\n\s+Value: "?([^\r\n"]*)"?/)?.[1]?.trim() ?? "";
  if (path) yamlByPath.set(path.toLowerCase(), { template, mapping });
}

const siteModules = new Map();
for (const brand of catalog.brands) {
  for (const collection of brand.collections) {
    for (const site of collection.sites) {
      siteModules.set(`${collection.id}/${site.id}`, site.modules ?? collection.modules.map((module) => module.name));
    }
  }
}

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

async function liveItem(path) {
  const data = await gql(`query($p:String!){ item(where:{path:$p, language:"en"}){ template { templateId } mapping: field(name:"TemplatesMapping"){ value } } }`, { p: path });
  return data.item;
}

const modules = new Set();
const reasons = [];

function mark(site, reason) {
  reasons.push(reason);
  for (const name of siteModules.get(`${site.collection}/${site.site}`) ?? []) modules.add(name);
}

async function checkTemplate(site, path) {
  const yaml = yamlByPath.get(path.toLowerCase());
  if (!yaml?.template) return;
  const live = await liveItem(path);
  const liveTemplate = guid(live?.template?.templateId);
  if (liveTemplate && liveTemplate !== yaml.template) {
    mark(site, `${path} still uses the Channels template`);
  }
}

for (const site of selection.sites) {
  const collectionRoot = `/sitecore/content/${site.collection}`;
  const root = `${collectionRoot}/${site.site}`;
  const homeYaml = yamlByPath.get(`${root}/home`.toLowerCase());
  const liveHome = await liveItem(`${root}/Home`);
  if (!homeYaml || !liveHome) continue;

  const liveTemplate = guid(liveHome.template?.templateId);
  if (site.setup) {
    if (API_HOME_TEMPLATES.has(liveTemplate)) {
      mark(site, `${site.collection}/${site.site} Home is still the Channels site template`);
      await checkTemplate(site, collectionRoot);
      await checkTemplate(site, root);
      await checkTemplate(site, `${root}/Settings`);
      await checkTemplate(site, `${root}/Presentation`);
      await checkTemplate(site, `${root}/Presentation/Page Designs`);
      await checkTemplate(site, `${root}/Presentation/Partial Designs`);
    }
    continue;
  }

  await checkTemplate(site, collectionRoot);
  await checkTemplate(site, root);
  await checkTemplate(site, `${root}/Settings`);
  await checkTemplate(site, `${root}/Presentation`);
  await checkTemplate(site, `${root}/Presentation/Page Designs`);
  await checkTemplate(site, `${root}/Presentation/Partial Designs`);


  if (liveTemplate && liveTemplate !== homeYaml.template) {
    mark(site, `${site.collection}/${site.site} Home still uses the Channels template`);
  }

  const designsYaml = yamlByPath.get(`${root}/presentation/page designs`);
  if (!designsYaml?.mapping) continue;
  const liveDesigns = await liveItem(`${root}/Presentation/Page Designs`);
  if (liveDesigns && !String(liveDesigns.mapping?.value ?? "").trim()) {
    mark(site, `${site.collection}/${site.site} Page Designs has no template mapping`);
  }
}

const fillModules = selection.resetModules.filter((name) => modules.has(name));
const files = fillModules.map((name) => selection.resetFiles[selection.resetModules.indexOf(name)]).filter(Boolean);
process.stdout.write(`${JSON.stringify({ fill: fillModules.length > 0, modules: fillModules, files, reasons }, null, 2)}\n`);
