import "server-only";

/**
 * SitecoreAI Experience Edge GraphQL for site settings, authored profiles and section pages.
 * Uses SITECORE_EDGE_CONTEXT_ID. Throws when SitecoreAI is not configured or does not answer.
 */
const endpoint = () => {
  const host = (process.env.NEXT_PUBLIC_SITECORE_EDGE_PLATFORM_HOSTNAME || "edge.sitecorecloud.io").replace(/^https?:\/\//, "").replace(/\/$/, "");
  return `https://${host}/api/graphql/v1`;
};

export const xmcReady = () => !!(process.env.SITECORE_EDGE_CONTEXT_ID || process.env.NEXT_PUBLIC_SITECORE_EDGE_CONTEXT_ID);

export async function xmcQuery<T = any>(query: string, variables?: Record<string, unknown>): Promise<T> {
  const contextId = process.env.SITECORE_EDGE_CONTEXT_ID || process.env.NEXT_PUBLIC_SITECORE_EDGE_CONTEXT_ID || "";
  if (!contextId) throw new Error("SitecoreAI isn't connected (SITECORE_EDGE_CONTEXT_ID).");
  const r = await fetch(`${endpoint()}?sitecoreContextId=${encodeURIComponent(contextId)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(variables ? { query, variables } : { query }),
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`SitecoreAI GraphQL HTTP ${r.status}: ${(await r.text()).slice(0, 200)}`);
  const body = await r.json();
  if (body.errors?.length) throw new Error(`SitecoreAI GraphQL: ${JSON.stringify(body.errors).slice(0, 300)}`);
  return (body.data ?? {}) as T;
}
