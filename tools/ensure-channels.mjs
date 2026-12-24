/**
 * Registers the collections and sites Channels lists.
 * The content seed writes items. Channels reads the Sites service, which is filled
 * only by this API. Run before the seed on a fresh environment.
 *
 *   node tools/ensure-channels.mjs
 *
 * XMC_ENV is the CLI connection name when several environments are connected.
 * XMC_BRAND, XMC_COLLECTION and XMC_SITE limit the run to that part of authoring/setup/catalog.json.
 * The Sites API needs an environment automation client: XMC_CLIENT_ID and
 * XMC_CLIENT_SECRET. The interactive CLI login is used only to find the
 * environment and to read the content tree.
 * Sites use catalog language and languages. Comunicare defaults to pt-BR and
 * also supports en. Other sites stay on en.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("..", import.meta.url));

const SITES = JSON.parse(execFileSync(process.execPath, [fileURLToPath(new URL("./setup-catalog.mjs", import.meta.url))], { cwd: repo, encoding: "utf8" })).sites;

const user = JSON.parse(readFileSync(new URL("../.sitecore/user.json", import.meta.url), "utf8"));
const xm = user.endpoints?.xmCloud;
const wanted = process.env.XMC_ENV;
const envEntry = Object.entries(user.endpoints ?? {}).find(([name, endpoint]) => name !== "xmCloud" && /sitecorecloud\.io/.test(endpoint?.host ?? "") && (!wanted || name === wanted));
if (!xm?.accessToken || !xm.refreshToken || !xm.clientId || !envEntry) {
  throw new Error("Run `dotnet sitecore cloud login` and `cloud environment connect` first.");
}

const cmHost = new URL(envEntry[1].host).host;
const dotnetJson = (args) => JSON.parse(execFileSync("dotnet", ["sitecore", ...args, "--json"], { cwd: repo, encoding: "utf8" }));
const cliField = (item, ...names) => names.map((name) => item?.[name]).find((value) => value != null && value !== "") ?? "";
const projects = dotnetJson(["cloud", "project", "list"]);
let environmentId = process.env.XMC_ENVIRONMENT_ID || "";
if (!environmentId) {
  for (const project of projects) {
    const projectId = cliField(project, "id", "Id");
    if (!projectId) continue;
    const environments = dotnetJson(["cloud", "environment", "list", "--project-id", projectId]);
    const match = environments.find((environment) => cliField(environment, "host", "Host") === cmHost && cliField(environment, "type", "Type") === "cm")
      ?? environments.find((environment) => cliField(environment, "host", "Host") === cmHost);
    if (match) { environmentId = cliField(match, "id", "Id"); break; }
  }
}
if (!environmentId) throw new Error(`No SitecoreAI environment matches ${cmHost}. Set XMC_ENVIRONMENT_ID.`);

const authority = xm.authority.replace(/\/$/, "");
async function sitesToken() {
  const clientId = process.env.XMC_CLIENT_ID;
  const clientSecret = process.env.XMC_CLIENT_SECRET;
  const body = clientId && clientSecret
    ? { grant_type: "client_credentials", client_id: clientId, client_secret: clientSecret, audience: "https://api.sitecorecloud.io" }
    : {
        grant_type: "refresh_token",
        refresh_token: xm.refreshToken,
        client_id: xm.clientId,
        audience: xm.audience || "https://api.sitecorecloud.io",
        ...(xm.refreshTokenParameters?.organization_id ? { organization_id: xm.refreshTokenParameters.organization_id } : {}),
      };
  const response = await fetch(`${authority}/oauth/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body),
  });
  if (!response.ok) {
    throw new Error(clientId
      ? `Automation client login failed (${response.status}). Check XMC_CLIENT_ID and XMC_CLIENT_SECRET. Create the client on the environment, not the organization.`
      : `Could not refresh the CLI token (${response.status}). Run \`dotnet sitecore cloud login\` again.`);
  }
  return (await response.json()).access_token;
}
const token = await sitesToken();
const api = "https://xmapps-api.sitecorecloud.io";
const usingAutomationClient = !!(process.env.XMC_CLIENT_ID && process.env.XMC_CLIENT_SECRET);

async function sitesApi(method, path, body) {
  const url = new URL(path, api);
  url.searchParams.set("environmentId", environmentId);
  const response = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json", ...(body ? { "Content-Type": "application/json" } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let payload = null;
  try { payload = text ? JSON.parse(text) : null; } catch { payload = null; }
  if (response.status === 401) {
    console.error(usingAutomationClient
      ? "The Sites API rejected XMC_CLIENT_ID (401). Create the automation client on the environment (Deploy → the environment → Credentials → Environment → Automation), not on the organization."
      : "The Sites API rejected the interactive Sitecore CLI login (401). Channels registration needs an environment automation client.\nIn Deploy, open this environment → Credentials → Environment → Create credentials → Automation, then run the seed again with XMC_CLIENT_ID and XMC_CLIENT_SECRET set in that PowerShell session.");
    process.exit(1);
  }
  if (!response.ok) {
    const fields = payload?.errors
      ? Object.entries(payload.errors).map(([field, messages]) => `${field}: ${[].concat(messages).join(", ")}`).join("; ")
      : "";
    throw new Error(`${method} ${path} → ${response.status} ${fields || payload?.detail || payload?.title || text}`);
  }
  return payload;
}

const list = (payload) => (Array.isArray(payload) ? payload : payload?.data ?? payload?.sites ?? payload?.collections ?? []);
const compactId = (value) => String(value ?? "").replace(/[{}-]/g, "").toLowerCase();
const sameId = (left, right) => compactId(left) !== "" && compactId(left) === compactId(right);
const siteListed = (sites, site, collection) =>
  sites.some((item) => String(item.name ?? "").toLowerCase() === site.site.toLowerCase() && sameId(item.collectionId, collection.id));
const languageName = (value) => String(value ?? "").trim();
const languageParts = (name) => {
  const [languageCode, regionCode] = languageName(name).split("-");
  return { languageCode, regionCode: regionCode || undefined, name: languageName(name) };
};
const sameLanguages = (left, right) => {
  const a = [...new Set((left ?? []).map(languageName).filter(Boolean))].sort();
  const b = [...new Set((right ?? []).map(languageName).filter(Boolean))].sort();
  return a.length === b.length && a.every((value, index) => value === b[index]);
};

async function loadSites() {
  return list(await sitesApi("GET", "/api/v1/sites"));
}

async function findSite(sites, site, collection) {
  if (siteListed(sites, site, collection)) return sites;
  const named = list(await sitesApi("GET", `/api/v1/sites?name=${encodeURIComponent(site.site)}`));
  return siteListed(named, site, collection) ? [...sites, ...named] : sites;
}

async function waitForJob(handle) {
  for (let attempt = 0; attempt < 60; attempt++) {
    const job = await sitesApi("GET", `/api/v1/jobs/${encodeURIComponent(handle)}/status`);
    if (job.status === "Completed" || job.done === true) return job;
    if (job.status === "Failed") throw new Error((job.errors ?? []).map((error) => error.message).filter(Boolean).join("; ") || `Job ${handle} failed.`);
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  throw new Error(`Job ${handle} did not finish within 5 minutes.`);
}

async function authoringItem(path) {
  const response = await fetch(`${envEntry[1].host.replace(/\/$/, "")}/sitecore/api/authoring/graphql/v1`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${xm.accessToken}` },
    body: JSON.stringify({ query: "query($p:String!){ item(where:{path:$p, language:\"en\"}){ itemId } }", variables: { p: path } }),
  });
  const body = await response.json();
  if (body.errors?.length) throw new Error(body.errors.map((error) => error.message).join("; "));
  return body.data?.item ?? null;
}

console.log(`Channels environment ${environmentId}`);
const blocked = [];
let collections = list(await sitesApi("GET", "/api/v1/collections"));
for (const name of [...new Set(SITES.map((site) => site.collection))]) {
  if (collections.some((collection) => collection.name === name)) {
    console.log(`= collection ${name}`);
    continue;
  }
  const contentPath = `/sitecore/content/${name}`;
  if (await authoringItem(contentPath)) {
    blocked.push(contentPath);
    console.log(`! ${contentPath} is already in the content tree, so Channels cannot adopt it.`);
    continue;
  }
  const display = SITES.find((site) => site.collection === name).collectionDisplay;
  console.log(`+ collection ${name}`);
  const created = await sitesApi("POST", "/api/v1/collections", { name, displayName: display, description: display });
  if (created.handle) await waitForJob(created.handle);
  collections = list(await sitesApi("GET", "/api/v1/collections"));
}

const templates = list(await sitesApi("GET", "/api/v1/sites/templates")).filter((template) => template.enabled !== false);
const template = templates.find((item) => /empty/i.test(item.name ?? "")) ?? templates.find((item) => /blank/i.test(item.name ?? "")) ?? templates[0];
if (!template?.id) throw new Error("No site template is available in this environment.");
console.log(`Site template: ${template.name}`);

let environmentLanguages = list(await sitesApi("GET", "/api/v1/languages"));
const environmentLanguageNames = () => environmentLanguages.map((item) => languageName(item.name ?? item.regionalIsoCode ?? item.iso)).filter(Boolean);
for (const language of [...new Set(SITES.flatMap((site) => site.languages ?? [site.language || "en"]))]) {
  if (environmentLanguageNames().some((name) => name.toLowerCase() === language.toLowerCase())) continue;
  const parts = languageParts(language);
  console.log(`+ language ${language}`);
  await sitesApi("POST", "/api/v1/languages", {
    languageCode: parts.languageCode,
    ...(parts.regionCode ? { regionCode: parts.regionCode, name: parts.name } : {}),
    fallbackLanguage: "en",
  });
  environmentLanguages = list(await sitesApi("GET", "/api/v1/languages"));
}

async function syncSiteLanguages(liveSite, site) {
  const wanted = site.languages?.length ? site.languages : [site.language || "en"];
  const current = liveSite.supportedLanguages ?? liveSite.languages ?? [];
  if (!sameLanguages(current, wanted)) {
    console.log(`  languages ${site.site}: ${wanted.join(", ")}`);
    await sitesApi("PATCH", `/api/v1/sites/${liveSite.id}`, { supportedLanguages: wanted });
  }
  const hosts = list(await sitesApi("GET", `/api/v1/sites/${liveSite.id}/hosts`));
  for (const host of hosts) {
    const patch = {};
    const currentHost = host.editingHost?.name ?? host.renderingHost?.name ?? "";
    if (currentHost !== site.renderingHost) patch.editingHost = site.renderingHost;
    if (languageName(host.languageSettings?.defaultLanguage) !== languageName(site.language || "en")) {
      patch.languageSettings = {
        ...(host.languageSettings ?? {}),
        defaultLanguage: site.language || "en",
        itemLanguageFallback: host.languageSettings?.itemLanguageFallback ?? true,
        fieldLanguageFallback: host.languageSettings?.fieldLanguageFallback ?? true,
      };
    }
    if (!Object.keys(patch).length) continue;
    await sitesApi("PATCH", `/api/v1/sites/${liveSite.id}/hosts/${host.id}`, patch).catch((error) => {
      console.log(`  ! host settings for ${site.site}: ${error.message}`);
    });
  }
}

let sites = await loadSites();
for (const site of SITES) {
  if (blocked.includes(`/sitecore/content/${site.collection}`)) continue;
  const collection = collections.find((item) => item.name === site.collection);
  if (!collection) throw new Error(`Collection ${site.collection} was not created.`);
  sites = await findSite(sites, site, collection);
  if (siteListed(sites, site, collection)) {
    console.log(`= site ${site.collection}/${site.site}`);
    const liveSite = sites.find((item) => String(item.name ?? "").toLowerCase() === site.site.toLowerCase() && sameId(item.collectionId, collection.id));
    if (liveSite) await syncSiteLanguages(liveSite, site);
    continue;
  }
  const contentPath = `/sitecore/content/${site.collection}/${site.site}`;
  if (await authoringItem(contentPath)) {
    blocked.push(contentPath);
    console.log(`! ${contentPath} is already in the content tree, so Channels cannot adopt it.`);
    console.log(`  Channels sites: ${sites.map((item) => `${item.name}@${item.collectionId}`).join(", ") || "(none)"}`);
    continue;
  }
  console.log(`+ site ${site.collection}/${site.site}`);
  const language = site.language || "en";
  const languages = site.languages?.length ? site.languages : [language];
  const created = await sitesApi("POST", "/api/v1/sites", {
    siteName: site.site,
    displayName: site.display,
    templateId: template.id,
    collectionId: collection.id,
    language,
    languages,
    hostName: site.host,
    posMappings: languages.map((name) => ({ name: site.pos, language: name })),
  });
  if (created.handle) await waitForJob(created.handle);
  for (let attempt = 0; attempt < 12; attempt++) {
    sites = await findSite(await loadSites(), site, collection);
    if (siteListed(sites, site, collection)) break;
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  const createdSite = sites.find((item) => String(item.name ?? "").toLowerCase() === site.site.toLowerCase() && sameId(item.collectionId, collection.id));
  if (!createdSite) continue;
  await syncSiteLanguages(createdSite, site);
}

if (blocked.length) {
  console.error(`\nChannels does not list content items that were created by serialization.`);
  console.error(`Remove these items in Content Editor, then run this command again before the seed:`);
  for (const path of blocked) console.error(`  ${path}`);
  process.exit(2);
}
console.log("Channels registrations are in place.");
