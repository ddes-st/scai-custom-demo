/**
 * /picker — the custom-field route registered in App Studio (Extension point: Custom field).
 * Also reachable as /picker_<key> when PICKER_ACCESS_KEY is set (next.config.ts rewrite).
 */
import type { Metadata } from "next";
import { AppErrorBoundary } from "@/components/AppErrorBoundary";
import { PickerApp } from "@/components/PickerApp";
import "../sitecore-auth.css";
import "../picker.css";

export const metadata: Metadata = { title: "Portal Manager picker" };
export const dynamic = "force-dynamic";

export default function PickerPage() {
  return (
    <AppErrorBoundary name="The picker">
      <PickerApp />
    </AppErrorBoundary>
  );
}
