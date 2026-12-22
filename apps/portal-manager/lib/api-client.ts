"use client";

/**
 * The picker's calls to its own API. When the app is registered with an access key in its
 * route (/picker_<key>), the key is read from the address and sent as x-picker-key.
 */
export function accessKeyFromPath(): string {
  if (typeof window === "undefined") return "";
  const m = window.location.pathname.match(/^\/picker_([A-Za-z0-9_-]+)\/?$/);
  return m ? m[1] : new URLSearchParams(window.location.search).get("k") || "";
}

export function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const key = accessKeyFromPath();
  const headers = new Headers(init.headers);
  if (key) headers.set("x-picker-key", key);
  return fetch(path, { ...init, headers, cache: "no-store" });
}

/** A readable error from an API answer. */
export function errorText(body: unknown, fallback: string): string {
  const e = (body as { error?: unknown } | null)?.error;
  return typeof e === "string" && e ? e : fallback;
}
