/**
 * GET /api/search?definition=<Edge type>&q=<text>[&f=<filters JSON>][&rest=1][&sort=…][&offset=n]
 * The published entities of one definition matching the text (every word, accent-insensitive)
 * and the filters. Searches the full loaded list (up to 2,000), then pages 60 at a time.
 */
import { NextRequest, NextResponse } from "next/server";
import { denied, noStore } from "@/lib/access";
import { env } from "@/lib/ch/env";
import { profileFor, searchEntities, MAX_LIST, type EntityCard } from "@/lib/ch/entities";
import { edgeFacets, matches, parseFacetFilter, restFacets, type FacetData } from "@/lib/ch/facets";
import { normalizeDefinition } from "@/lib/picks";
import { pickImage } from "@/lib/ch/image-links";
import { imageFromOrigin, sizedFileUrl } from "@/lib/ch/fileUrl";
import { applyRequestSite } from "@/lib/portal/sites";
import { HUB_CATALOG_ERROR, hubCatalogClosed } from "@/lib/hub-catalog";

export const dynamic = "force-dynamic";

const SORTS = new Set(["name", "name-desc", "updated", "updated-asc"]);
const PAGE = 60;

export async function GET(request: NextRequest) {
  applyRequestSite(request);
  if (hubCatalogClosed()) return NextResponse.json({ error: HUB_CATALOG_ERROR }, { status: 404, headers: noStore });
  const refused = denied(request);
  if (refused) return refused;
  const sp = request.nextUrl.searchParams;
  const definition = normalizeDefinition(sp.get("definition"));
  const q = (sp.get("q") || "").trim().slice(0, 80);
  if (!definition) return NextResponse.json({ error: "definition is required" }, { status: 400, headers: noStore });
  if (!env.edgeToken) return NextResponse.json({ error: "The feed isn't connected (CH_EDGE_TOKEN)." }, { status: 503, headers: noStore });
  try {
    const profile = await profileFor(definition);
    if (!profile) return NextResponse.json({ error: `Experience Edge doesn't publish ${definition}.` }, { status: 404, headers: noStore });
    const filter = parseFacetFilter(sp.get("f"));
    const { items: all } = await searchEntities(definition, q, MAX_LIST);
    const edge = await edgeFacets(definition).catch(() => ({ facets: [], membership: {} }) as FacetData);
    const needRest = sp.get("rest") === "1" || Object.keys(filter).some((k) => !edge.facets.some((f) => f.key === k));
    const rest = needRest ? await restFacets(definition).catch(() => ({ facets: [], membership: {} }) as FacetData) : { facets: [], membership: {} };
    const membership: FacetData["membership"] = { ...edge.membership };
    for (const [id, m] of Object.entries(rest.membership)) membership[id] = { ...(membership[id] ?? {}), ...m };
    const hits = all.filter((c) => matches(membership, c.id, filter));
    const counts: Record<string, Record<string, number>> = {};
    for (const f of [...edge.facets, ...rest.facets]) {
      const c: Record<string, number> = {};
      for (const e of all) if (matches(membership, e.id, filter, f.key)) for (const v of membership[e.id]?.[f.key] ?? []) c[v] = (c[v] ?? 0) + 1;
      counts[f.key] = c;
    }
    const sort = SORTS.has(sp.get("sort") ?? "") ? sp.get("sort")! : "name";
    const byDate = (dir: 1 | -1) => (a: EntityCard, b: EntityCard) => (!a.modified ? (b.modified ? 1 : 0) : !b.modified ? -1 : dir * a.modified.localeCompare(b.modified));
    const ordered = sort === "name-desc" ? hits.slice().reverse() : sort === "updated" ? hits.slice().sort(byDate(-1)) : sort === "updated-asc" ? hits.slice().sort(byDate(1)) : hits;
    const offset = Math.max(0, Math.min(Number.parseInt(sp.get("offset") || "0", 10) || 0, ordered.length));
    const items = ordered.slice(offset, offset + PAGE);
    return NextResponse.json({
      definition,
      label: profile.labelPlural,
      total: hits.length,
      offset,
      counts,
      items: items.map((c) => ({
        id: c.id,
        name: c.title,
        sub: c.subtitle || c.summary.slice(0, 80),
        image: imageFromOrigin(sizedFileUrl(c.thumb || c.image, 320)),
        large: c.image ? sizedFileUrl(pickImage(c.imageLinks, "detail", c.image, "", 1100).src, 1280) : "",
      })),
    }, { headers: noStore });
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "The feed didn't answer" }, { status: 502, headers: noStore });
  }
}
