/**
 * GET /api/facets?definition=<Edge type>&source=edge|rest — the filters offered for a definition.
 * `edge` = relations Experience Edge publishes plus the assets' file type (fast).
 * `rest` = feed taxonomies Edge doesn't publish (asset type, status, product category).
 */
import { NextRequest, NextResponse } from "next/server";
import { denied, noStore } from "@/lib/access";
import { env } from "@/lib/ch/env";
import { edgeFacets, restFacets } from "@/lib/ch/facets";
import { normalizeDefinition } from "@/lib/picks";
import { applyRequestSite } from "@/lib/portal/sites";
import { HUB_CATALOG_ERROR, hubCatalogClosed } from "@/lib/hub-catalog";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  applyRequestSite(request);
  if (hubCatalogClosed()) return NextResponse.json({ error: HUB_CATALOG_ERROR }, { status: 404, headers: noStore });
  const refused = denied(request);
  if (refused) return refused;
  const definition = normalizeDefinition(request.nextUrl.searchParams.get("definition"));
  const source = request.nextUrl.searchParams.get("source") === "rest" ? "rest" : "edge";
  if (!definition) return NextResponse.json({ error: "definition is required" }, { status: 400, headers: noStore });
  if (!env.edgeToken) return NextResponse.json({ error: "The feed isn't connected (CH_EDGE_TOKEN)." }, { status: 503, headers: noStore });
  try {
    const data = source === "rest" ? await restFacets(definition) : await edgeFacets(definition);
    return NextResponse.json({ definition, source, facets: data.facets }, { headers: noStore });
  } catch (e) {
    return NextResponse.json({ definition, source, facets: [], error: e instanceof Error ? e.message : "The feed didn't answer" }, { headers: noStore });
  }
}
