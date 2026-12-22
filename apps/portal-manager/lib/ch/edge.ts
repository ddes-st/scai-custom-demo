import "server-only";
/**
 * Experience Edge GraphQL for the picker catalog. Uses the standalone app's endpoint
 * fallback (configured URL, Edge Delivery, tenant preview) and keeps the portal helpers
 * for public-link expiry and the original download URL.
 */
import { edgeRequest as request } from "../edge";
import { env } from "./env";
import { gatedFileUrl } from "./fileUrl";

export async function edgeRequest(query: string, variables?: Record<string, unknown>): Promise<any> {
  if (!env.edgeToken) throw new Error("The feed isn't connected: set CH_EDGE_TOKEN (and CH_HOST).");
  return request(query, variables);
}

export function linkExpired(v: unknown): boolean {
  if (!v || typeof v !== "string") return false;
  const t = Date.parse(v);
  return Number.isFinite(t) && t < Date.now();
}

export function originalUrl(urls: any): string {
  if (!urls || typeof urls !== "object") return "";
  let fallback = "";
  for (const [relativeUrl, entry] of Object.entries(urls) as [string, any][]) {
    if (entry?.resource !== "downloadOriginal" || !entry?.url || linkExpired(entry.expiredOn)) continue;
    if (/^[0-9a-f]{32}$/i.test(relativeUrl)) return entry.url;
    if (!fallback) fallback = entry.url;
  }
  return fallback;
}

export function masterImage(item: any): string {
  const results = item?.cmpContentToMasterLinkedAsset?.results || [];
  if (!results.length) return "";
  if (env.gatedFiles) {
    const asset = results[0];
    return asset?.id ? gatedFileUrl(String(asset.id), { preview: true, version: asset.modifiedOn }) : "";
  }
  return originalUrl(results[0]?.urls);
}
