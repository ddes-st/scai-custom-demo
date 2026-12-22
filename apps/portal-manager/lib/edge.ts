import "server-only";
import { config, edgeCandidates } from "./config";

/**
 * Experience Edge for Content Hub: GraphQL requests, the schema (types differ per tenant),
 * paging through all<Type> lists, localized values and asset image links.
 */

let workingUrl: string | null = null;

/** The last request's outcome, shown on /api/status so a failure is never silent. */
export const edgeStatus: { endpoint: string | null; error: string | null; at: string | null } = { endpoint: null, error: null, at: null };

async function post(url: string, body: string): Promise<any> {
  const r = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-GQL-Token": config.edgeToken },
    body,
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`HTTP ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const json = await r.json();
  if (json.errors?.length) throw new Error(`GraphQL: ${JSON.stringify(json.errors).slice(0, 300)}`);
  return json.data ?? {};
}

/**
 * One GraphQL request. Uses the endpoint that answered last; otherwise tries each candidate
 * (a Delivery key only works on Edge, a preview key only on the tenant) and remembers the first
 * that answers. Throws when none does.
 */
export async function edgeRequest(query: string, variables?: Record<string, unknown>): Promise<any> {
  if (!config.edgeToken) throw new Error("Content Hub isn't connected: set CH_EDGE_TOKEN (and CH_HOST).");
  const body = JSON.stringify(variables ? { query, variables } : { query });
  const urls = workingUrl ? [workingUrl] : edgeCandidates();
  let last: unknown = null;
  for (const url of urls) {
    try {
      const data = await post(url, body);
      workingUrl = url;
      Object.assign(edgeStatus, { endpoint: url, error: null, at: new Date().toISOString() });
      return data;
    } catch (e) {
      last = e;
      // a GraphQL error from a working endpoint is a query problem, not a wrong endpoint
      if (workingUrl || (e instanceof Error && e.message.startsWith("GraphQL"))) break;
    }
  }
  const message = last instanceof Error ? last.message : String(last);
  Object.assign(edgeStatus, { error: message, at: new Date().toISOString() });
  throw new Error(message);
}

// ---------- schema ----------

export interface EdgeField { name: string; kind: string; typeName: string }

const cache = new Map<string, { at: number; value: unknown }>();
/** A small in-memory cache per server instance. */
export async function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as T;
  const value = await load();
  cache.set(key, { at: Date.now(), value });
  return value;
}

/** The all<Type> list queries Edge offers, as type names (M_PCM_Product, …). Cached 5 minutes. */
export function edgeTypes(): Promise<string[]> {
  return cached("types", 5 * 60_000, async () => {
    const data = await edgeRequest(`query { __type(name: "Query") { fields { name } } }`);
    return (data?.__type?.fields ?? []).map((f: any) => String(f.name)).filter((n: string) => /^all[A-Z]/.test(n)).map((n: string) => n.slice(3));
  });
}

/** A type's fields; null when Edge doesn't publish it. Cached 5 minutes. */
export function edgeTypeFields(typeName: string): Promise<EdgeField[] | null> {
  return cached(`fields:${typeName}`, 5 * 60_000, async () => {
    const data = await edgeRequest(`query($t: String!) { __type(name: $t) { fields { name type { kind name ofType { kind name } } } } }`, { t: typeName });
    const raw = data?.__type?.fields;
    if (!Array.isArray(raw)) return null;
    return raw.map((f: any) => ({
      name: String(f.name),
      kind: String(f.type?.kind === "NON_NULL" ? f.type?.ofType?.kind : f.type?.kind),
      typeName: String(f.type?.name ?? f.type?.ofType?.name ?? ""),
    }));
  });
}

export const hasField = (fields: EdgeField[] | null, name: string) => !!fields?.some((f) => f.name === name);
/** The type a relation field points to: M_BrandList → M_Brand. */
export const relationTarget = (f: EdgeField) => f.typeName.replace(/List$/, "");
export const isListRelation = (f: EdgeField) => f.kind === "OBJECT" && /List$/.test(f.typeName);

/** Every result of all<Type>, 100 per page, at most `max`. */
export async function edgeAll(type: string, selection: string, max = 1000): Promise<any[]> {
  const out: any[] = [];
  let after: string | null = null;
  for (let page = 0; page < 50 && out.length < max; page++) {
    const data = await edgeRequest(
      `query($after: String) { list: all${type}(first: 100, after: $after) { pageInfo { hasNext endCursor } results { ${selection} } } }`,
      { after },
    );
    const list = data?.list;
    if (!list) break;
    out.push(...(list.results ?? []));
    if (!list.pageInfo?.hasNext || !list.pageInfo?.endCursor) break;
    after = String(list.pageInfo.endCursor);
  }
  return out.slice(0, max);
}

/** A selection for a relation field: list relations have { results { … } }, single ones don't. */
export function relationSelection(fields: EdgeField[], name: string, inner: string): string {
  const f = fields.find((x) => x.name === name);
  if (!f || f.kind !== "OBJECT") return "";
  return isListRelation(f) ? `${name} { results { ${inner} } }` : `${name} { ${inner} }`;
}
export const relationResults = (entity: any, name: string): any[] => {
  const v = entity?.[name];
  return !v ? [] : Array.isArray(v.results) ? v.results : [v];
};

// ---------- values ----------

/** A plain string from a String or a localized Json value ({"en-US": "…"}). */
export function loc(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string") return v.trim();
  if (typeof v === "number" || typeof v === "boolean") return String(v);
  if (typeof v === "object") {
    const r = v as Record<string, unknown>;
    const preferred = r[config.culture] ?? r["en-US"] ?? r.en ?? r["en-GB"];
    if (typeof preferred === "string") return preferred.trim();
    const first = Object.values(r).find((x) => typeof x === "string");
    return typeof first === "string" ? first.trim() : "";
  }
  return "";
}

const expired = (v: unknown) => typeof v === "string" && Number.isFinite(Date.parse(v)) && Date.parse(v) < Date.now();

/**
 * Image links from an asset's `urls` map ({relativeUrl: {url, resource, expiredOn}} or {key: url}).
 * thumb = the small rendition for tiles, large = the preview (or the original) for the preview dialog.
 */
export function imageLinks(urls: unknown, fileName = ""): { thumb: string; large: string } {
  if (!urls || typeof urls !== "object") return { thumb: "", large: "" };
  const byResource: Record<string, string> = {};
  let anyUrl = "";
  for (const [key, entry] of Object.entries(urls as Record<string, any>)) {
    const url = typeof entry === "string" ? entry : entry?.url;
    if (!url || (typeof entry === "object" && expired(entry?.expiredOn))) continue;
    const resource = String((typeof entry === "object" && entry?.resource) || key).toLowerCase();
    if (!byResource[resource] || (resource === "downloadoriginal" && /^[0-9a-f]{32}$/i.test(key))) byResource[resource] = String(url);
    if (!anyUrl) anyUrl = String(url);
  }
  const webImage = /\.(jpe?g|png|gif|webp|avif|svg)$/i.test(fileName);
  const original = byResource.downloadoriginal || "";
  const large = byResource.preview || byResource.bigthumbnail || (webImage || !fileName ? original : "") || anyUrl;
  const thumb = byResource.thumbnail || byResource.bigthumbnail || large;
  return { thumb, large };
}

/** Public links from an asset's AssetToPublicLink relation (when `urls` has none): CH_HOST/api/public/content/<relativeUrl>. */
export function publicLinkImages(links: any[]): { thumb: string; large: string } {
  if (!config.chHost) return { thumb: "", large: "" };
  const rel = links.map((l) => ({ url: String(l?.relativeUrl ?? ""), resource: String(l?.resource ?? "").toLowerCase() })).filter((l) => l.url);
  const pick = (r: string) => rel.find((l) => l.resource === r)?.url;
  const large = pick("preview") || pick("downloadoriginal") || rel[0]?.url || "";
  const thumb = pick("thumbnail") || large;
  const abs = (u: string) => (u ? `${config.chHost}/api/public/content/${u}` : "");
  return { thumb: abs(thumb), large: abs(large) };
}
