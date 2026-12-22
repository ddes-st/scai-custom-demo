import "server-only";
import { cachedByCulture, SCOPED } from "./culture";
import { ChHttpError, definitionEntities, extractPropValue, mapPool, publicLinkUrlStrict, queryEntities, resolveIdentifierStrict } from "./rest";
import { gatedFileUrl } from "./fileUrl";
import { env } from "./env";
import { brandScope } from "../portal/scope";

export interface BrandSummary {
  brandId: number;
  identifier: string;
  name: string;
  slug: string;
  visualizationColor: string;
  logoUrl: string;
}

const ASSET_TYPES = { logo: "M.AssetType.Brand.Logo" };

export function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
}

async function fetchBrandEntities(): Promise<any[]> {
  if (!env.restReady) return [];
  const all = await definitionEntities("M.Brand");
  const only = await brandScope();
  return only.size ? all.filter((b) => only.has(String(b?.identifier ?? ""))) : all;
}

function visualizationColor(entity: any): string {
  const vis = entity?.properties?.["Entity.Visualization"];
  return vis && typeof vis === "object" ? String(vis.color || "") : "";
}

async function queryBrandAssets(brandId: number, typeIdentifier: string): Promise<any[]> {
  const typeId = await resolveIdentifierStrict(typeIdentifier);
  if (!typeId) return [];
  return queryEntities(`Definition.Name=='M.Asset' AND Parent('PCMBrandToAsset').id==${brandId} AND Parent('AssetTypeToAsset').id==${typeId}`);
}

async function brandMasterAsset(brandId: number): Promise<any | null> {
  const rows = await queryEntities(`Definition.Name=='M.Asset' AND Parent('PCMBrandToMasterAsset').id==${brandId}`).catch((e) => {
    if (e instanceof ChHttpError && e.status === 400) return [];
    throw e;
  });
  return rows[0] ?? null;
}

async function assetUrl(item: any): Promise<string> {
  if (env.gatedFiles) return gatedFileUrl(item.id, { version: item.modified_on || item.created_on });
  return publicLinkUrlStrict(item.id);
}

async function listBrandsUncached(): Promise<BrandSummary[]> {
  const brands = await fetchBrandEntities();
  return mapPool(brands, 4, async (b) => {
    const name = extractPropValue(b.properties, "BrandName") || b.identifier || `Brand ${b.id}`;
    const master = await brandMasterAsset(b.id);
    const logo = master ?? (await queryBrandAssets(b.id, ASSET_TYPES.logo))[0];
    const logoUrl = logo ? await assetUrl(logo) : "";
    return {
      brandId: b.id,
      identifier: String(b.identifier ?? ""),
      name,
      slug: slugify(name),
      visualizationColor: visualizationColor(b),
      logoUrl,
    };
  });
}

export const listBrands = cachedByCulture("brand-list", listBrandsUncached, SCOPED);
