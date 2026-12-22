/**
 * /panel — Portal Manager Page builder context panel: theme and feed info.
 * Also reachable as /panel_<key> when the hub access key is set (next.config.ts rewrite).
 */
import type { Metadata } from "next";
import { AppErrorBoundary } from "@/components/AppErrorBoundary";
import { HubRequired } from "@/components/HubRequired";
import { PagePanel } from "@/components/PagePanel";
import "../sitecore-auth.css";
import "../theme-editor.css";
import "../ch-info.css";
import "../page-panel.css";

export const metadata: Metadata = { title: "Portal panel", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function PanelPage() {
  return (
    <AppErrorBoundary name="The portal panel">
      <HubRequired name="Portal panel">
        <PagePanel />
      </HubRequired>
    </AppErrorBoundary>
  );
}
