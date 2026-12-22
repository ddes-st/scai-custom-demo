/**
 * Hub mode reads the catalog and files from the portal head. The local catalog routes stay
 * for the direct-mode picker fallback only.
 */
export function hubCatalogClosed(env: Record<string, string | undefined> = process.env): boolean {
  return env.PORTAL_HUB === "1";
}

export const HUB_CATALOG_ERROR = "Hub mode reads the catalog from the portal head.";
