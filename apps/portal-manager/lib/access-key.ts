/**
 * Optional access key matching. PICKER_ACCESS_KEY is the documented name; PORTAL_TOOLS_KEY is
 * accepted so one tenant config can be reused. The picker sends the key as x-picker-key or
 * x-portal-tools-key. Without a configured key the API stays open.
 */
export function configuredAccessKeys(env: Record<string, string | undefined> = process.env): string[] {
  return [env.PICKER_ACCESS_KEY, env.PORTAL_TOOLS_KEY].map((k) => (k || "").trim()).filter(Boolean);
}

export function accessKeyRequired(env: Record<string, string | undefined> = process.env): boolean {
  return configuredAccessKeys(env).length > 0;
}

export function sentAccessKey(headers: { get(name: string): string | null }): string {
  return (headers.get("x-picker-key") || headers.get("x-portal-tools-key") || "").trim();
}

export function accessKeyMatches(sent: string, env: Record<string, string | undefined> = process.env): boolean {
  const keys = configuredAccessKeys(env);
  if (!keys.length) return true;
  if (!sent) return false;
  return keys.some((want) => {
    if (want.length !== sent.length) return false;
    let d = 0;
    for (let i = 0; i < want.length; i++) d |= want.charCodeAt(i) ^ sent.charCodeAt(i);
    return d === 0;
  });
}
