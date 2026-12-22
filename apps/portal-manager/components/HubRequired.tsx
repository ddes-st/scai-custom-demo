"use client";
/**
 * Setup, the theme panel, and feed info talk to a portal head. Production uses hub mode.
 * Direct mode is the local picker fallback.
 */
import type { ReactNode } from "react";
import { HUB } from "@/lib/portal/hub";

export function HubRequired({ name, children }: { name: string; children: ReactNode }) {
  if (HUB) return <>{children}</>;
  return (
    <main className="start">
      <h1>{name}</h1>
      <p>This screen talks to a portal head. Production uses hub mode: set <code>PORTAL_HUB=1</code> and <code>NEXT_PUBLIC_PORTAL_HUB=1</code>, then list the head in <code>PORTAL_HUB_HEADS</code>.</p>
      <p><a href="/">Back to Portal Manager</a></p>
    </main>
  );
}
