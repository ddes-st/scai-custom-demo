/**
 * Accent-insensitive, every-word search over a haystack of title, subtitle, summary and id.
 * Shared by the catalog search and its tests; no server-only imports.
 */
export function foldSearch(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
}

export function matchesQuery(haystack: string, q: string): boolean {
  const words = foldSearch(q).split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = foldSearch(haystack);
  return words.every((w) => hay.includes(w));
}
