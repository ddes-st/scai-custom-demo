import "server-only";
import { cachedByCulture } from "./culture";
import { chGet, definitionEntities, isNotFound } from "./rest";
import { withLastGood } from "./last-good";
import { env } from "./env";

type Visibility = "visible" | "hidden" | "comingSoon";

const DEFAULT_VISIBILITY: Visibility = "visible";

function deepMerge<T>(base: T, patch: unknown): T {
  if (patch === null || patch === undefined) return base;
  if (Array.isArray(base) || Array.isArray(patch)) return patch as T;
  if (typeof base === "object" && base !== null && typeof patch === "object") {
    const out: any = { ...base };
    for (const [k, v] of Object.entries(patch as Record<string, unknown>)) {
      if (v === null || v === undefined) continue;
      out[k] = k in (base as any) ? deepMerge((base as any)[k], v) : v;
    }
    return out;
  }
  return patch as T;
}

interface RawConfigs {
  global: unknown;
  byBrand: Record<number, unknown>;
}

async function fetchConfigsUncached(): Promise<RawConfigs> {
  const out: RawConfigs = { global: null, byBrand: {} };
  if (!env.restReady) return out;
  const orMissing = <T>(p: Promise<T>): Promise<T | null> => p.catch((e) => { if (isNotFound(e)) return null; throw e; });
  const globalEntity = await orMissing(chGet(`/api/entities/identifier/BrandSite.Config.Global`));
  out.global = globalEntity?.properties?.ConfigJson ?? null;
  const items = (await orMissing(definitionEntities("BrandSite.Config"))) ?? [];
  for (const item of items) {
    if (item?.identifier === "BrandSite.Config.Global" || !item?.properties?.ConfigJson) continue;
    const rel = await orMissing(chGet(`/api/entities/${item.id}/relations/BrandSiteConfigToBrand`));
    const href = rel?.parent?.href || rel?.parents?.[0]?.href || "";
    const m = /\/(\d+)(?:\?|$)/.exec(href);
    if (m) out.byBrand[parseInt(m[1], 10)] = item.properties.ConfigJson;
  }
  return out;
}

const fetchConfigsCached = cachedByCulture("brandsite-config", fetchConfigsUncached);
const fetchConfigs = withLastGood("brand site config", fetchConfigsCached, (): RawConfigs => ({ global: null, byBrand: {} }), () => "global");

export async function getBrandVisibilityMap(): Promise<Record<number, Visibility>> {
  const raw = await fetchConfigs();
  const map: Record<number, Visibility> = {};
  for (const [brandId, payload] of Object.entries(raw.byBrand)) {
    const merged = deepMerge(deepMerge({ brand: { visibility: DEFAULT_VISIBILITY } }, raw.global), payload) as { brand?: { visibility?: Visibility } };
    map[Number(brandId)] = merged.brand?.visibility || DEFAULT_VISIBILITY;
  }
  return map;
}
