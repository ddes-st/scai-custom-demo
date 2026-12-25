/**
 * Deletes the catalog collections and sites on Factory Demo, then recycles leftover
 * seed trees so Channels can create the collections again.
 *
 *   $env:XMC_ENV = "factoryDemo"
 *   node tools/delete-all.mjs --confirm
 *
 * The Sites API needs XMC_CLIENT_ID and XMC_CLIENT_SECRET from an environment
 * automation client. This script refuses every host except Factory Demo.
 */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("..", import.meta.url));
const FACTORY_HOST = "xmc-scaiseeuw97e0e-factoryf7bc-factorydemo72aa.sitecorecloud.io";
const SOURCE_HOST = "xmc-sitecoresaac31d-ddcustomdem12ea-sodexo1eb3.sitecorecloud.io";
const COLLECTION_NAMES = ["group", "marketing", "WSA", "sodexo-group", "sodexo-marketing"];
const CONTENT_PATHS = [
  "/sitecore/content/group",
  "/sitecore/content/marketing",
  "/sitecore/content/WSA",
  "/sitecore/content/sodexo-group",
  "/sitecore/content/sodexo-marketing",
];
const LIBRARY_PATHS = [
  "/sitecore/templates/Project/group",
  "/sitecore/layout/Renderings/Project/group",
  "/sitecore/templates/Project/marketing",
  "/sitecore/layout/Renderings/Project/marketing",
  "/sitecore/templates/Project/sodexo-group",
  "/sitecore/layout/Renderings/Project/sodexo-group",
  "/sitecore/templates/Project/sodexo-marketing",
  "/sitecore/layout/Renderings/Project/sodexo-marketing",
  "/sitecore/templates/Project/core/Brand Hub",
  "/sitecore/layout/Renderings/Project/core/Brand Hub",
  "/sitecore/templates/Project/WSA",
  "/sitecore/layout/Renderings/Project/WSA",
  "/sitecore/media library/Project/group",
  "/sitecore/media library/Project/marketing",
  "/sitecore/media library/Project/WSA",
  "/sitecore/media library/Project/sodexo-group",
  "/sitecore/media library/Project/sodexo-marketing",
];
const LEFTOVER_PATHS = [...CONTENT_PATHS, ...LIBRARY_PATHS];

if (!process.argv.includes("--confirm")) {
  throw new Error("Pass --confirm to delete Factory Demo collections, sites, and leftover seed trees.");
}

const user = JSON.parse(readFileSync(new URL("../.sitecore/user.json", import.meta.url), "utf8"));
const xm = user.endpoints?.xmCloud;
const wanted = process.env.XMC_ENV || "factoryDemo";
const envEntry = Object.entries(user.endpoints ?? {}).find(([name, endpoint]) => name !== "xmCloud" && /sitecorecloud\.io/.test(endpoint?.host ?? "") && name === wanted);
if (!xm?.accessToken || !xm.refreshToken || !xm.clientId || !envEntry) {
  throw new Error("Run `dotnet sitecore cloud login` and connect the factoryDemo environment first.");
}

const cmHost = new URL(envEntry[1].host).host;
if (cmHost === SOURCE_HOST || wanted === "sodexo") {
  throw new Error("Refusing to delete the source sodexo environment.");
}
if (cmHost !== FACTORY_HOST) {
  throw new Error(`Refusing to delete ${cmHost}. This script only runs against Factory Demo.`);
}

const clientId = process.env.XMC_CLIENT_ID;
const clientSecret = process.env.XMC_CLIENT_SECRET;
if (!clientId || !clientSecret) {
  throw new Error("Set XMC_CLIENT_ID and XMC_CLIENT_SECRET from the Factory Demo environment automation client.");
}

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
const tokenResponse = await fetch(`${authority}/oauth/token`, {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
    audience: "https://api.sitecorecloud.io",
  }),
});
if (!tokenResponse.ok) {
  throw new Error(`Automation client login failed (${tokenResponse.status}). Check XMC_CLIENT_ID and XMC_CLIENT_SECRET.`);
}
const token = (await tokenResponse.json()).access_token;
const api = "https://xmapps-api.sitecorecloud.io";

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
    throw new Error("The Sites API rejected XMC_CLIENT_ID (401). Create the automation client on Factory Demo, not on the organization.");
  }
  if (response.status === 404) return null;
  if (!response.ok) {
    const fields = payload?.errors
      ? Object.entries(payload.errors).map(([field, messages]) => `${field}: ${[].concat(messages).join(", ")}`).join("; ")
      : "";
    throw new Error(`${method} ${path} → ${response.status} ${fields || payload?.detail || payload?.title || text}`);
  }
  return payload;
}

const list = (payload) => (Array.isArray(payload) ? payload : payload?.data ?? payload?.sites ?? payload?.collections ?? []);

async function waitForJob(handle) {
  if (!handle) return;
  for (let attempt = 0; attempt < 120; attempt++) {
    const job = await sitesApi("GET", `/api/v1/jobs/${encodeURIComponent(handle)}/status`);
    if (!job) return;
    if (job.status === "Completed" || job.done === true) return job;
    if (job.status === "Failed") throw new Error((job.errors ?? []).map((error) => error.message).filter(Boolean).join("; ") || `Job ${handle} failed.`);
    await new Promise((resolve) => setTimeout(resolve, 5000));
  }
  throw new Error(`Job ${handle} did not finish within 10 minutes.`);
}

async function gql(query, variables = {}) {
  const response = await fetch(`${envEntry[1].host.replace(/\/$/, "")}/sitecore/api/authoring/graphql/v1`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${xm.accessToken}` },
    body: JSON.stringify({ query, variables }),
  });
  const body = await response.json();
  if (body.errors?.length) throw new Error(body.errors.map((error) => error.message).join("; "));
  return body.data;
}

const compactId = (value) => String(value ?? "").replace(/[{}-]/g, "").toLowerCase();

async function itemAt(path) {
  const data = await gql(`query($p:String!){ item(where:{path:$p, language:"en"}){ itemId name } }`, { p: path });
  return data.item ?? null;
}

async function waitForAuthoringJob(handle) {
  if (!handle) return;
  for (let attempt = 0; attempt < 120; attempt++) {
    const data = await gql(
      `query($h:String!){ job(input:{ handle:$h }){ done status { jobState messages exceptions } } }`,
      { h: handle },
    );
    const job = data.job;
    if (!job) return;
    if (job.done) {
      const exceptions = job.status?.exceptions ?? [];
      if (exceptions.length) throw new Error(exceptions.join("; "));
      return job;
    }
    await new Promise((resolve) => setTimeout(resolve, 2000));
  }
  throw new Error(`Delete job ${handle} did not finish.`);
}

async function deleteItem(itemId, permanently = true) {
  const data = await gql(
    `mutation($i:DeleteItemInput!){ startDeleteItem(input:$i){ job { handle done } } }`,
    { i: { itemId, permanently } },
  );
  await waitForAuthoringJob(data.startDeleteItem?.job?.handle);
}

async function recyclePath(path) {
  const item = await itemAt(path);
  if (!item?.itemId) {
    console.log(`= missing ${path}`);
    return;
  }
  console.log(`- delete ${path}`);
  await deleteItem(item.itemId, true);
  if (await itemAt(path)) throw new Error(`Path still exists after delete: ${path}`);
}

async function childPaths(path) {
  const paths = [];
  let after = null;
  for (;;) {
    const data = await gql(
      `query($p:String!, $after:String){ item(where:{path:$p, language:"en"}){ children(first:100, after:$after, includeHiddenItems:true){ pageInfo { hasNextPage endCursor } nodes { path } } } }`,
      { p: path, after },
    );
    const connection = data.item?.children;
    for (const child of connection?.nodes ?? []) paths.push(child.path);
    if (!connection?.pageInfo?.hasNextPage) break;
    after = connection.pageInfo.endCursor;
  }
  return paths;
}

async function walkTemplateIds(path, ids = []) {
  const data = await gql(
    `query($p:String!){ item(where:{path:$p, language:"en"}){ itemId template { name } } }`,
    { p: path },
  );
  if (!data.item) return ids;
  if (/template/i.test(data.item.template?.name ?? "") && !/folder/i.test(data.item.template?.name ?? "")) {
    ids.push(compactId(data.item.itemId));
  }
  for (const child of await childPaths(path)) await walkTemplateIds(child, ids);
  return ids;
}

async function templateUsers(templateId) {
  const data = await gql(
    `query($id:String!){ search(query:{ index:"sitecore_master_index", searchStatement:{ criteria:[ { field:"_template", value:$id } ] } }) { results { path } } }`,
    { id: compactId(templateId) },
  );
  return (data.search?.results ?? [])
    .map((item) => item.path)
    .filter((path) => path && !path.toLowerCase().startsWith("/sitecore/templates/"));
}

async function deleteTemplateUsers(libraryPath) {
  const item = await itemAt(libraryPath);
  if (!item) return;
  const templateIds = await walkTemplateIds(libraryPath);
  const users = new Set();
  for (const templateId of templateIds) {
    for (const path of await templateUsers(templateId)) users.add(path);
  }
  for (const path of [...users].sort((left, right) => right.length - left.length)) {
    console.log(`- delete template user ${path}`);
    await recyclePath(path);
  }
}

console.log(`Factory Demo delete-all on ${cmHost}`);
console.log(`Environment ${environmentId}`);

let collections = list(await sitesApi("GET", "/api/v1/collections"));
let sites = list(await sitesApi("GET", "/api/v1/sites"));
console.log(`Collections: ${collections.map((item) => item.name).join(", ") || "(none)"}`);
console.log(`Sites: ${sites.map((item) => item.name).join(", ") || "(none)"}`);

for (const site of sites) {
  const collection = collections.find((item) => item.id === site.collectionId);
  if (!COLLECTION_NAMES.includes(collection?.name)) continue;
  console.log(`- site ${collection.name}/${site.name}`);
  const deleted = await sitesApi("DELETE", `/api/v1/sites/${encodeURIComponent(site.id)}?force=true`);
  if (deleted?.handle) await waitForJob(deleted.handle);
}

collections = list(await sitesApi("GET", "/api/v1/collections"));
for (const collection of collections) {
  if (!COLLECTION_NAMES.includes(collection.name)) continue;
  console.log(`- collection ${collection.name}`);
  const deleted = await sitesApi("DELETE", `/api/v1/collections/${encodeURIComponent(collection.id)}`);
  if (deleted?.handle) await waitForJob(deleted.handle);
}

for (const path of CONTENT_PATHS) await recyclePath(path);
for (const path of LIBRARY_PATHS.filter((item) => item.includes("/templates/"))) await deleteTemplateUsers(path);
for (const path of LIBRARY_PATHS) await recyclePath(path);

collections = list(await sitesApi("GET", "/api/v1/collections"));
sites = list(await sitesApi("GET", "/api/v1/sites"));
const remainingCollections = collections.filter((item) => COLLECTION_NAMES.includes(item.name));
if (remainingCollections.length) {
  throw new Error(`Collections still listed: ${remainingCollections.map((item) => item.name).join(", ")}`);
}
const remainingPaths = [];
for (const path of LEFTOVER_PATHS) {
  if (await itemAt(path)) remainingPaths.push(path);
}
if (remainingPaths.length) {
  throw new Error(`Leftover paths still exist: ${remainingPaths.join(", ")}`);
}
console.log("Factory Demo catalog collections and leftover seed trees are gone.");
