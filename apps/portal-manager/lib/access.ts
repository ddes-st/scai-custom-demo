import "server-only";
import { NextResponse } from "next/server";
import { accessKeyMatches, accessKeyRequired, sentAccessKey } from "./access-key";

/**
 * Optional access key. When PICKER_ACCESS_KEY (or PORTAL_TOOLS_KEY) is set, the API answers only
 * requests carrying it in x-picker-key or x-portal-tools-key. The picker reads the key from its
 * own route (/picker_<key> or ?k=), so authors never type it.
 * Without the key the API is open: it only returns what Experience Edge already publishes.
 */
export function denied(request: Request): NextResponse | null {
  if (!accessKeyRequired()) return null;
  if (accessKeyMatches(sentAccessKey(request.headers))) return null;
  return NextResponse.json({ error: "This picker needs its access key: open it from SitecoreAI, or use /picker_<key>." }, { status: 401, headers: { "Cache-Control": "no-store" } });
}

export const noStore = { "Cache-Control": "no-store" };
