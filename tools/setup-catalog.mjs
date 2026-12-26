/**
 * Reads authoring/setup/catalog.json and prints the brands, collections, sites,
 * and seed modules for one setup run.
 *
 *   node tools/setup-catalog.mjs
 *   node tools/setup-catalog.mjs --brand sodexo
 *   node tools/setup-catalog.mjs --brand sodexo --collection sodexo-marketing
 *   node tools/setup-catalog.mjs --brand sodexo --collection sodexo-marketing --site brand-hub
 *
 * With no filter, every brand is included. --collection or --site without --brand
 * works when that id belongs to only one brand.
 */
import { readFileSync } from "node:fs";

const catalog = JSON.parse(readFileSync(new URL("../authoring/setup/catalog.json", import.meta.url), "utf8"));

function arg(name) {
  const index = process.argv.indexOf(`--${name}`);
  if (index >= 0) return process.argv[index + 1] ?? "";
  const env = { brand: "XMC_BRAND", collection: "XMC_COLLECTION", site: "XMC_SITE" }[name];
  return env ? process.env[env] ?? "" : "";
}

const brandId = arg("brand").trim();
const collectionId = arg("collection").trim();
const siteId = arg("site").trim();

const brands = catalog.brands.filter((brand) => !brandId || brand.id === brandId);
if (brandId && !brands.length) throw new Error(`Unknown brand "${brandId}".`);

const collections = [];
for (const brand of brands) {
  for (const collection of brand.collections) {
    if (collectionId && collection.id !== collectionId) continue;
    const sites = collection.sites.filter((site) => !siteId || site.id === siteId);
    if (siteId && !sites.length) continue;
    collections.push({ brand, collection, sites });
  }
}
if (!collections.length) {
  throw new Error(`Nothing matches brand "${brandId || "*"}", collection "${collectionId || "*"}", site "${siteId || "*"}".`);
}

const moduleByName = new Map();
for (const brand of catalog.brands) {
  for (const collection of brand.collections) {
    for (const module of collection.modules) moduleByName.set(module.name, module);
  }
}

const selectedModules = new Set();
for (const entry of collections) {
  const names = siteId
    ? entry.sites.flatMap((site) => site.modules ?? entry.collection.modules.map((module) => module.name))
    : entry.collection.modules.map((module) => module.name);
  for (const name of names) {
    const module = moduleByName.get(name);
    if (!module) throw new Error(`Catalog module ${name} is missing.`);
    selectedModules.add(name);
    for (const required of module.requires ?? []) selectedModules.add(required);
  }
}

const modules = [...moduleByName.values()].filter((module) => selectedModules.has(module.name));
const sites = collections.flatMap((entry) => entry.sites.map((site) => ({
  brand: entry.brand.id,
  collection: entry.collection.id,
  collectionDisplay: entry.collection.name,
  site: site.id,
  display: site.name,
  host: site.host,
  renderingHost: site.renderingHost,
  pos: site.pos,
  propertyKind: site.propertyKind ?? "",
  market: site.market ?? "",
  capabilityPacks: site.capabilityPacks ?? [],
  areaLabels: site.areaLabels ?? {},
  language: site.language || "en",
  languages: site.languages?.length ? site.languages : [site.language || "en"],
  setup: site.setup ?? "",
})));

const selection = {
  brands: [...new Set(collections.map((entry) => entry.brand.id))],
  collections: collections.map((entry) => ({ brand: entry.brand.id, id: entry.collection.id, name: entry.collection.name })),
  sites,
  modules: modules.map((module) => module.name),
  pullModules: modules.filter((module) => module.pull).map((module) => module.name),
  resetModules: modules.filter((module) => module.reset).map((module) => module.name),
  resetFiles: modules.filter((module) => module.reset).map((module) => module.file),
};

process.stdout.write(`${JSON.stringify(selection, null, 2)}\n`);
