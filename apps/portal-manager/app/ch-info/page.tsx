/**
 * /ch-info — feed info panel alone. The combined panel is /panel.
 */
import type { Metadata } from "next";
import { AppErrorBoundary } from "@/components/AppErrorBoundary";
import { HubRequired } from "@/components/HubRequired";
import { ChInfoApp } from "@/components/chinfo/ChInfoApp";
import "../sitecore-auth.css";
import "../ch-info.css";

export const metadata: Metadata = { title: "Feed info", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default function ChInfoPage() {
  return (
    <AppErrorBoundary name="Feed info">
      <HubRequired name="Feed info">
        <ChInfoApp />
      </HubRequired>
    </AppErrorBoundary>
  );
}
