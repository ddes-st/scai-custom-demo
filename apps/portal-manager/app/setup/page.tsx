/**
 * /setup — Portal Manager setup wizard (Full screen or Standalone).
 * Also reachable as /setup_<key> when the hub access key is set (next.config.ts rewrite).
 */
import type { Metadata } from "next";
import { AppErrorBoundary } from "@/components/AppErrorBoundary";
import { HubRequired } from "@/components/HubRequired";
import { PortalSetupApp } from "@/components/setup/PortalSetupApp";
import "../sitecore-auth.css";
import "../portal-setup.css";

export const metadata: Metadata = { title: "Portal setup", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function SetupPage() {
  return (
    <AppErrorBoundary name="Portal setup">
      <HubRequired name="Portal setup">
        <PortalSetupApp />
      </HubRequired>
    </AppErrorBoundary>
  );
}
