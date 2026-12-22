/**
 * Hub forwarding allow-list. The hub may only forward the picker APIs a portal head serves,
 * and only to https origins listed exactly in PORTAL_HUB_HEADS.
 */
export const HUB_PATHS = /^(picker\/(definitions|facets|search)|ch-info(\/refresh)?|theme|portal-setup\/(discovery|published)|portal-health)$/;

export function hubPathAllowed(path: string): boolean {
  return HUB_PATHS.test(path);
}

/** The head origin when `raw` is an https origin listed in PORTAL_HUB_HEADS, else null. */
export function hubHead(raw: string | null, hosts = process.env.PORTAL_HUB_HEADS || ""): URL | null {
  try {
    const u = new URL(String(raw ?? ""));
    if (u.protocol !== "https:" || u.username || u.password || u.port) return null;
    const allowed = hosts.split(",").map((h) => h.trim().toLowerCase().replace(/^https:\/\//, "").replace(/\/+$/, "")).filter((h) => h && !h.includes("*"));
    return allowed.includes(u.hostname.toLowerCase()) ? new URL(u.origin) : null;
  } catch {
    return null;
  }
}
