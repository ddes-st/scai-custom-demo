import "server-only";
import { cached, edgeAll, edgeTypeFields, edgeTypes, hasField, imageLinks, loc, publicLinkImages, relationResults, relationSelection, relationTarget, type EdgeField } from "./edge";
import { fieldLabel, pickable, profileFor, type Profile } from "./profiles";

/**
 * What the picker lists for one definition: every published entity (title, subtitle, image,
 * modified date) plus, per filter, which values each entity belongs to. Loaded once per
 * definition and kept for 60 seconds, so searching and filtering per keystroke is cheap.
 */
export interface Card { id: string; name: string; sub: string; summary: string; thumb: string; large: string; modified: string }
export interface FacetValue { id: string; label: string; count: number }
export interface Facet { key: string; label: string; values: FacetValue[] }
export interface Catalog {
  profile: Profile;
  cards: Card[];
  facets: Facet[];
  /** entity id → facet key → value ids */
  membership: Record<string, Record<string, string[]>>;
}

/** The most a definition loads. */
export const MAX_ENTITIES = 2000;
const MAX_FACETS = 6;
const NOT_A_FILTER = /Self|Draft|Localization|Variant|Parent|Children|Subtitle|Rendition|PublicLink|ToAsset|Asset$|Master/i;

async function assetSelection(): Promise<string> {
  const fields = await edgeTypeFields("M_Asset");
  return ["id", hasField(fields, "fileName") ? "fileName" : "", hasField(fields, "urls") ? "urls" : "", hasField(fields, "assetToPublicLink") ? "assetToPublicLink { results { relativeUrl resource } }" : ""].filter(Boolean).join(" ");
}

function imagesOf(asset: any): { thumb: string; large: string } {
  const fromUrls = imageLinks(asset?.urls, String(asset?.fileName ?? ""));
  if (fromUrls.thumb) return fromUrls;
  return publicLinkImages(asset?.assetToPublicLink?.results ?? []);
}

const textOf = (e: any, names: string[]): string => {
  for (const n of names) {
    const v = e?.[n];
    if (typeof v === "string" && /^\d{4}-\d{2}-\d{2}T/.test(v)) return v.slice(0, 10);
    const s = loc(v);
    if (s) return s.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  }
  return "";
};

/** Relations that make useful filters: to another published, non-asset definition. */
async function filterRelations(definition: string, fields: EdgeField[]): Promise<EdgeField[]> {
  const onEdge = new Set(await edgeTypes());
  return fields
    .filter((f) => f.kind === "OBJECT" && /^M_/.test(relationTarget(f)) && relationTarget(f) !== "M_Asset" && relationTarget(f) !== definition)
    .filter((f) => onEdge.has(relationTarget(f)) && !NOT_A_FILTER.test(f.name))
    .slice(0, 12);
}

/** id → label of a filter's target definition. */
function targetLabels(target: string): Promise<Record<string, string>> {
  return cached(`labels:${target}`, 5 * 60_000, async () => {
    const info = await profileFor(target);
    if (!info) return {};
    const titles = info.profile.title.slice(0, 2);
    const rows = await edgeAll(target, ["id", ...titles].join(" "), 1000);
    return Object.fromEntries(rows.map((r) => [String(r.id), textOf(r, titles) || String(r.id)]));
  });
}

export function loadCatalog(definition: string): Promise<Catalog | null> {
  return cached(`catalog:${definition}`, 60_000, async () => {
    if (!pickable(definition)) return null;
    const info = await profileFor(definition);
    if (!info) return null;
    const { profile, fields } = info;
    const relations = await filterRelations(definition, fields);
    const asset = await assetSelection();
    const isAsset = profile.image[0] === "self";
    const imageRel = isAsset ? "" : profile.image[0] ?? "";
    const selection = [
      "id",
      hasField(fields, "modifiedOn") ? "modifiedOn" : "",
      ...new Set([...profile.title, ...profile.subtitle, ...profile.summary.slice(0, 1)]),
      isAsset ? asset.replace(/^id ?/, "") : imageRel ? relationSelection(fields, imageRel, asset) : "",
      ...relations.map((r) => relationSelection(fields, r.name, "id")),
    ].filter(Boolean).join(" ");

    const rows = await edgeAll(definition, selection, MAX_ENTITIES);
    const cards: Card[] = rows.map((e) => {
      const img = isAsset ? imagesOf(e) : imagesOf(relationResults(e, imageRel)[0]);
      const name = textOf(e, profile.title) || String(e.id);
      return {
        id: String(e.id),
        name,
        sub: textOf(e, profile.subtitle.filter((n) => !profile.title.includes(n))),
        summary: textOf(e, profile.summary).slice(0, 160),
        thumb: img.thumb,
        large: img.large,
        modified: typeof e.modifiedOn === "string" ? e.modifiedOn : "",
      };
    });
    cards.sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base", numeric: true }));

    // filters: membership from the relations, labels from the target definitions
    const membership: Catalog["membership"] = {};
    const facets: Facet[] = [];
    const targetsSeen = new Map<string, number>();
    for (const r of relations) targetsSeen.set(relationTarget(r), (targetsSeen.get(relationTarget(r)) ?? 0) + 1);
    for (const r of relations) {
      const counts: Record<string, number> = {};
      for (const e of rows) {
        const ids = relationResults(e, r.name).map((x) => String(x?.id ?? "")).filter(Boolean);
        if (!ids.length) continue;
        (membership[String(e.id)] ??= {})[r.name] = ids;
        for (const id of ids) counts[id] = (counts[id] ?? 0) + 1;
      }
      if (!Object.keys(counts).length) continue;
      const target = relationTarget(r);
      const labels = await targetLabels(target).catch(() => ({} as Record<string, string>));
      const targetInfo = await profileFor(target).catch(() => null);
      // one relation to a type → the type's name ("Brand"); several → the relation's name
      const label = (targetsSeen.get(target) ?? 0) > 1 || !targetInfo ? fieldLabel(r.name) : targetInfo.profile.label;
      const values = Object.entries(counts)
        .map(([id, count]) => ({ id, label: labels[id] || id, count }))
        .sort((a, b) => a.label.localeCompare(b.label));
      facets.push({ key: r.name, label, values });
      if (facets.length >= MAX_FACETS) break;
    }
    return { profile, cards, facets, membership };
  });
}

/** True when an entity matches every filter (AND across filters, OR within one), ignoring `skip`. */
export function matches(membership: Catalog["membership"], id: string, filter: Record<string, string[]>, skip?: string): boolean {
  for (const [key, wanted] of Object.entries(filter)) {
    if (key === skip || !wanted.length) continue;
    const have = membership[id]?.[key] ?? [];
    if (!wanted.some((w) => have.includes(w))) return false;
  }
  return true;
}

export function parseFilter(raw: string | null): Record<string, string[]> {
  if (!raw) return {};
  try {
    const v = JSON.parse(raw);
    if (!v || typeof v !== "object") return {};
    return Object.fromEntries(Object.entries(v).map(([k, list]) => [k, (Array.isArray(list) ? list : [list]).map(String).filter(Boolean).slice(0, 20)]).filter(([, l]) => (l as string[]).length));
  } catch {
    return {};
  }
}
