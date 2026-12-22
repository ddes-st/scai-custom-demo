import "server-only";
import { edgeTypeFields, edgeTypes, relationTarget, type EdgeField } from "./edge";

/**
 * How each Content Hub definition shows in the picker: its label, which fields make the title,
 * subtitle and summary, and which asset relation gives the image. Built-in profiles cover the
 * standard definitions; any other type Edge publishes gets a profile derived from its schema.
 */
export interface Profile {
  /** Edge type name, e.g. "M_PCM_Product". */
  definition: string;
  label: string;
  labelPlural: string;
  title: string[];
  subtitle: string[];
  summary: string[];
  /** Asset relations tried in order for the image; "self" = the entity is an asset. */
  image: string[];
  order: number;
  source: "builtin" | "auto";
}

const BUILTIN: Record<string, Partial<Profile>> = {
  M_PCM_Product: { label: "Product", labelPlural: "Products", title: ["productName", "productLabel"], subtitle: ["productNumber"], summary: ["productShortDescription"], image: ["pCMProductToMasterAsset", "pCMProductToAsset"], order: 10 },
  M_PCM_ProductFamily: { label: "Product family", labelPlural: "Product families", title: ["productFamilyLabel", "productFamilyName"], summary: ["productFamilyShortDescription"], image: ["pCMProductFamilyToMasterAsset", "pCMProductFamilyToAsset"], order: 11 },
  M_Content_PressRelease: { label: "Press release", labelPlural: "Press releases", title: ["pressRelease_Title", "content_Name"], subtitle: ["content_PublicationDate"], summary: ["pressRelease_Lead"], image: ["cmpContentToMasterLinkedAsset", "cmpContentToLinkedAsset"], order: 20 },
  M_Content: { label: "Content item", labelPlural: "Content items", title: ["content_Name"], subtitle: ["content_PublicationDate"], image: ["cmpContentToMasterLinkedAsset", "cmpContentToLinkedAsset"], order: 25 },
  M_Brand: { label: "Brand", labelPlural: "Brands", title: ["brandLabel", "brandName"], summary: ["brandDescription"], image: ["pCMBrandToMasterAsset", "pCMBrandToAsset"], order: 30 },
  M_Asset: { label: "Image or file", labelPlural: "Images and files", title: ["title", "fileName"], subtitle: ["fileName"], summary: ["description"], image: ["self"], order: 40 },
  M_Collection: { label: "Collection", labelPlural: "Collections", title: ["collectionName"], summary: ["description"], order: 45 },
};

/** System, status and automation types are never offered. */
const NOT_PICKABLE = /^(M_Content_[0-9a-f]{4,}|M_(PublicLink|Localization|WatermarkType|ContentType|DeliverableType|Channel|ChannelAccount|CMP_(CampaignType|Region))|SC_Automation_.*|EntitySubmittable|BrandSite_.*|.*_(Status|FileCheck|BrandReview|SubmitStatus|StateFlowActivity|Image_Style|AssetAIIndex|DocInsight|FacePerson|DataSheetLayout)|.*Campaign_(Status|Topic|Year))$/;

/** Optional extra exclusions or an allow-list, from the environment (comma-separated Edge type names). */
const envList = (name: string) => (process.env[name] || "").split(",").map((s) => s.trim().replace(/\./g, "_")).filter(Boolean);

export function pickable(definition: string): boolean {
  const only = envList("PICKER_ONLY_DEFINITIONS");
  if (only.length) return only.includes(definition);
  return !NOT_PICKABLE.test(definition) && !envList("PICKER_HIDE_DEFINITIONS").includes(definition);
}

/** "Demo_ConferenceSpeaker" → "Conference speaker". */
export function humanize(definition: string): string {
  const last = definition.split("_").filter(Boolean).pop() ?? definition;
  const words = last.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2").split(/\s+/);
  return words.map((w, i) => (i === 0 || /^[A-Z0-9]{2,}$/.test(w) ? w : w.toLowerCase())).join(" ");
}
/** "brandToProduct" → "Brand to product". */
export function fieldLabel(name: string): string {
  return humanize(name.charAt(0).toUpperCase() + name.slice(1));
}
const pluralize = (s: string) => (/[^s]s$/i.test(s) ? s : /[sxz]$|ch$|sh$/i.test(s) ? `${s}es` : /[^aeiou]y$/i.test(s) ? `${s.slice(0, -1)}ies` : `${s}s`);

const isAssetRel = (f: EdgeField) => f.kind === "OBJECT" && relationTarget(f) === "M_Asset" && !/Self|Draft|Localization|Subtitle|LinkedAsset_(Children|Parents)/.test(f.name);
const textKind = (f: EdgeField) => f.kind === "SCALAR" && (f.typeName === "String" || f.typeName === "Json");

function autoProfile(definition: string, fields: EdgeField[]): Profile {
  const text = fields.filter(textKind).map((f) => f.name);
  const pick = (res: RegExp[]) => [...new Set(res.flatMap((re) => text.filter((n) => re.test(n))))];
  const title = pick([/(^|_)(name|title)$/i, /name$/i, /title$/i, /label$/i]);
  const subtitle = pick([/number$/i, /code$/i, /type$/i]);
  const summary = pick([/short/i, /(^|_)(lead|summary|teaser|tagline)$/i, /description$/i]);
  const assets = fields.filter(isAssetRel).map((f) => f.name);
  const image = definition === "M_Asset" ? ["self"] : [...assets.filter((n) => /Master/i.test(n)), ...assets.filter((n) => !/Master/i.test(n))];
  const label = humanize(definition);
  return { definition, label, labelPlural: pluralize(label), title, subtitle, summary, image, order: 100, source: "auto" };
}

/** The profile of a definition; null when Edge doesn't publish it. Fields the tenant lacks are dropped. */
export async function profileFor(definition: string): Promise<{ profile: Profile; fields: EdgeField[] } | null> {
  const fields = await edgeTypeFields(definition);
  if (!fields) return null;
  const auto = autoProfile(definition, fields);
  const builtin = BUILTIN[definition];
  const merged: Profile = { ...auto, ...(builtin ?? {}), definition, source: builtin ? "builtin" : "auto" };
  const has = (n: string) => fields.some((f) => f.name === n);
  merged.title = merged.title.filter(has);
  merged.subtitle = merged.subtitle.filter(has);
  merged.summary = merged.summary.filter(has);
  merged.image = merged.image.filter((n) => n === "self" || has(n));
  // a built-in profile whose fields this tenant doesn't have falls back to the schema's guesses
  if (!merged.title.length) merged.title = auto.title;
  if (!merged.image.length) merged.image = auto.image;
  return { profile: merged, fields };
}

/** Every definition an author may pick: built-in ones first, then the rest of the schema. */
export async function pickableProfiles(): Promise<Profile[]> {
  const onEdge = (await edgeTypes()).filter(pickable);
  const results = await Promise.all(onEdge.map((d) => profileFor(d).then((r) => r?.profile ?? null).catch(() => null)));
  return results.filter((p): p is Profile => !!p && p.title.length > 0).sort((a, b) => a.order - b.order || a.label.localeCompare(b.label));
}
