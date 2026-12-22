import "server-only";

/**
 * Server configuration, read from the environment (.env.local locally, Vercel env in production).
 * Nothing here is sent to the browser.
 */
export const config = {
  /** The Content Hub tenant, e.g. https://acme.sitecoresandbox.cloud (shown in the picker header, used for public links). */
  get chHost(): string {
    return (process.env.CH_HOST || "").replace(/\/$/, "");
  },
  /** Experience Edge for Content Hub (Delivery) or the tenant's preview GraphQL endpoint. */
  get edgeUrl(): string {
    return (process.env.CH_EDGE_URL || process.env.EDGE_GRAPHQL_URL || "").replace(/\/$/, "");
  },
  /** The X-GQL-Token for that endpoint: a Delivery key for Edge, or a preview key for the tenant endpoint. */
  get edgeToken(): string {
    return process.env.CH_EDGE_TOKEN || process.env.EDGE_TOKEN || "";
  },
  /** Culture to read from localized values ({"en-US": "…"}). */
  get culture(): string {
    return process.env.CH_CULTURE || "en-US";
  },
  /** Optional: when set, the API answers only requests that carry this key (see docs/security.md). */
  get accessKey(): string {
    return process.env.PICKER_ACCESS_KEY || "";
  },
};

/** Endpoints to try, in order: the configured one, Edge Delivery, then the tenant's preview endpoint. */
export function edgeCandidates(): string[] {
  const list = [
    config.edgeUrl,
    "https://edge.sitecorecloud.io/api/graphql/v1",
    config.chHost ? `${config.chHost}/api/graphql/preview/v1` : "",
  ];
  return [...new Set(list.filter(Boolean))];
}
