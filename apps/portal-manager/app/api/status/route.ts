/**
 * GET /api/status — is the feed connected? Which endpoint answered, how many definitions
 * can be picked. No secrets. Used by the start page and for troubleshooting.
 */
import { NextResponse } from "next/server";
import { noStore } from "@/lib/access";
import { accessKeyRequired } from "@/lib/access-key";
import { env } from "@/lib/ch/env";
import { pickableProfiles } from "@/lib/ch/entities";
import { xmcReady } from "@/lib/portal/xmc-graphql";
import { edgeStatus } from "@/lib/edge";

export const dynamic = "force-dynamic";

export async function GET() {
  const hubMode = process.env.PORTAL_HUB === "1";
  const base = {
    chHost: env.chHost || null,
    tokenSet: !!env.edgeToken,
    accessKeyRequired: accessKeyRequired(),
    restReady: env.restReady,
    xmcReady: xmcReady(),
    hubMode,
    gatedFiles: env.gatedFiles,
  };
  if (hubMode) {
    return NextResponse.json({ ...base, connected: true, endpoint: null, definitions: 0, sample: [] }, { headers: noStore });
  }
  if (!env.edgeToken) return NextResponse.json({ ...base, connected: false, error: "CH_EDGE_TOKEN is not set." }, { headers: noStore });
  try {
    const profiles = await pickableProfiles();
    return NextResponse.json({ ...base, connected: true, endpoint: edgeStatus.endpoint, definitions: profiles.length, sample: profiles.slice(0, 8).map((p) => p.labelPlural) }, { headers: noStore });
  } catch (e) {
    return NextResponse.json({ ...base, connected: false, endpoint: edgeStatus.endpoint, error: e instanceof Error ? e.message : String(e) }, { headers: noStore });
  }
}
