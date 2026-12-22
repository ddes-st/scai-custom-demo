import "server-only";

/**
 * Feed connection (server-only). CH_* is the documented set; portal aliases
 * (EDGE_TOKEN, EDGE_GRAPHQL_URL) are accepted so one tenant config can be reused.
 */
const trim = (v: string | undefined) => (v || "").trim();

export const env = {
  get chHost(): string {
    return trim(process.env.CH_HOST).replace(/\/$/, "");
  },
  get chUser(): string {
    return trim(process.env.CH_USER);
  },
  get chPass(): string {
    return trim(process.env.CH_PASS);
  },
  get restReady(): boolean {
    return !!(this.chHost && this.chUser && this.chPass);
  },
  get edgeUrl(): string {
    return trim(process.env.CH_EDGE_URL || process.env.EDGE_GRAPHQL_URL).replace(/\/$/, "");
  },
  get edgeToken(): string {
    return trim(process.env.CH_EDGE_TOKEN || process.env.EDGE_TOKEN);
  },
  get fallbackAccent(): string {
    return process.env.FALLBACK_ACCENT || "#9528E6";
  },
  get siteMode(): "public" | "hybrid" | "gated" {
    const m = (process.env.SITE_MODE || "public").trim().toLowerCase();
    return m === "gated" ? "gated" : m === "hybrid" ? "hybrid" : "public";
  },
  get filesViaAsset(): boolean {
    return (process.env.PORTAL_FILES || "").trim().toLowerCase() === "asset";
  },
  get gatedFiles(): boolean {
    return this.siteMode !== "public" || this.filesViaAsset;
  },
  get siteKind(): "portal" | "microsite" {
    return (process.env.PORTAL_SITE_KIND || "").trim().toLowerCase() === "microsite" ? "microsite" : "portal";
  },
  get micrositeId(): string {
    return (process.env.PORTAL_MICROSITE || "").trim();
  },
  get portalUrl(): string {
    try { return new URL(String(process.env.PORTAL_PORTAL_URL || "").trim()).origin; } catch { return ""; }
  },
  get authSecret(): string {
    return (process.env.AUTH_SECRET || "").trim();
  },
  get portalBrands(): Set<string> {
    return new Set((process.env.PORTAL_BRANDS || "").split(/[\s,]+/).map((s) => s.trim()).filter(Boolean));
  },
  get trackUsage(): boolean {
    return process.env.PORTAL_TRACK_USAGE === "1";
  },
  get siteLabel(): string {
    return (process.env.PORTAL_SITE_LABEL || "portal-manager").slice(0, 80);
  },
};

export const defaultLanguage = () => (process.env.NEXT_PUBLIC_DEFAULT_LANGUAGE || "en").trim() || "en";
