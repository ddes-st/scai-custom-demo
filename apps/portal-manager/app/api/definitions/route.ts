/**
 * GET /api/definitions — the feed definitions an author may pick: built-in ones first, then
 * every other type Experience Edge publishes, minus system types. Labels come from built-in,
 * SitecoreAI-authored, or schema-derived profiles.
 */
import { NextResponse } from "next/server";
import { denied, noStore } from "@/lib/access";
import { env } from "@/lib/ch/env";
import { pickableProfiles } from "@/lib/ch/entities";
import { applyRequestSite } from "@/lib/portal/sites";
import { HUB_CATALOG_ERROR, hubCatalogClosed } from "@/lib/hub-catalog";

export const dynamic = "force-dynamic";

const pickableDefinition = (definition: string) => !!definition && !/^BrandSite[_.]/i.test(definition);

export async function GET(request: Request) {
  applyRequestSite(request);
  if (hubCatalogClosed()) return NextResponse.json({ error: HUB_CATALOG_ERROR }, { status: 404, headers: noStore });
  const refused = denied(request);
  if (refused) return refused;
  if (!env.edgeToken) return NextResponse.json({ chHost: env.chHost, definitions: [], error: "The feed isn't connected (CH_EDGE_TOKEN)." }, { status: 503, headers: noStore });
  try {
    const profiles = await pickableProfiles();
    return NextResponse.json(
      { chHost: env.chHost, definitions: profiles.filter((p) => pickableDefinition(p.definition)).map((p) => ({ definition: p.definition, label: p.label, labelPlural: p.labelPlural, detailPath: p.detailPath, source: p.source })) },
      { headers: noStore },
    );
  } catch (e) {
    return NextResponse.json({ chHost: env.chHost, definitions: [], error: e instanceof Error ? e.message : "The feed didn't answer" }, { status: 502, headers: noStore });
  }
}
