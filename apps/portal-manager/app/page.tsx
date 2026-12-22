"use client";
/**
 * The start page: what Portal Manager is, whether the tools path is ready, and how to register it.
 * Authors never see it; they open a screen from SitecoreAI.
 */
import { useEffect, useState } from "react";

type Status = {
  connected: boolean;
  chHost: string | null;
  tokenSet: boolean;
  accessKeyRequired: boolean;
  endpoint?: string | null;
  definitions?: number;
  sample?: string[];
  restReady?: boolean;
  xmcReady?: boolean;
  hubMode?: boolean;
  gatedFiles?: boolean;
  error?: string;
};

export default function Home() {
  const [status, setStatus] = useState<Status | null>(null);
  useEffect(() => {
    fetch("/api/status", { cache: "no-store" }).then((r) => r.json()).then(setStatus).catch(() => setStatus(null));
  }, []);
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const keySuffix = status?.accessKeyRequired ? "_<PICKER_ACCESS_KEY>" : "";
  return (
    <main className="start">
      <header>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.svg" alt="" />
        <div>
          <h1>Portal Manager</h1>
          <p className="lead">SitecoreAI Marketplace tools for the portal: pick feed items, run setup, edit the theme, and inspect the page&apos;s feed items. Production calls the portal head. Direct mode is the local picker fallback.</p>
        </div>
      </header>

      <h2>Connection</h2>
      <div className="card">
        {!status ? (
          <div className="row"><span>Status</span><span>Checking…</span></div>
        ) : (
          <>
            <div className="row"><span>Tools path</span><span className={status.connected ? "ok" : "bad"}>{status.hubMode ? (status.connected ? "Hub (portal head)" : "Hub not ready") : (status.connected ? "Direct (local fallback)" : "Not connected")}</span></div>
            {!status.hubMode && <div className="row"><span>Feed</span><span className={status.connected ? "ok" : "bad"}>{status.connected ? "Connected" : "Not connected"}</span></div>}
            {!status.hubMode && <div className="row"><span>Source</span><span>{status.chHost || "CH_HOST not set"}</span></div>}
            {status.endpoint && <div className="row"><span>GraphQL endpoint</span><span>{status.endpoint}</span></div>}
            {status.connected && !status.hubMode && <div className="row"><span>Pickable types</span><span>{status.definitions}{status.sample?.length ? `: ${status.sample.join(", ")}` : ""}</span></div>}
            <div className="row"><span>Access key</span><span>{status.accessKeyRequired ? "Required (route /picker_<key>)" : "Not required"}</span></div>
            {status.restReady != null && !status.hubMode && <div className="row"><span>Extra filters</span><span>{status.restReady ? "Ready" : "Feed GraphQL only"}</span></div>}
            {status.xmcReady != null && !status.hubMode && <div className="row"><span>Site settings</span><span>{status.xmcReady ? "Ready" : "Not configured"}</span></div>}
            {status.hubMode != null && <div className="row"><span>Hub mode</span><span>{status.hubMode ? "On (production path)" : "Off (local picker fallback)"}</span></div>}
            {status.gatedFiles != null && !status.hubMode && <div className="row"><span>Files</span><span>{status.gatedFiles ? "Served by this app" : "Public links"}</span></div>}
            {status.error && <div className="row"><span>Error</span><span className="bad">{status.error}</span></div>}
          </>
        )}
      </div>
      {status && !status.accessKeyRequired && (
        <p>
          <a className="btn" href="/picker">Open the picker</a>
          {" "}
          <a className="btn" href="/setup">Open setup</a>
          {" "}
          <a className="btn" href="/panel">Open the panel</a>
          {" "}
          <a className="btn" href="/ch-info">Open feed info</a>
        </p>
      )}

      <h2>Register in SitecoreAI</h2>
      <div className="card">
        <table>
          <tbody>
            <tr><td>Name</td><td>Portal Manager</td></tr>
            <tr><td>Deployment URL</td><td><code>{origin || "https://<this app>"}</code></td></tr>
            <tr><td>Custom field</td><td>route <code>{`/picker${keySuffix}`}</code></td></tr>
            <tr><td>Full screen / Standalone</td><td>route <code>{`/setup${keySuffix}`}</code></td></tr>
            <tr><td>Page context panel</td><td>route <code>{`/panel${keySuffix}`}</code></td></tr>
            <tr><td>API access</td><td>SitecoreAI APIs (setup, panel, and hub head resolution)</td></tr>
            <tr><td>Field in SitecoreAI</td><td>Type <strong>Marketplace Types → Plugin</strong>, Source = this app&apos;s App ID</td></tr>
            <tr><td>Icon</td><td><a href="/icon-512.png">icon-512.png</a> · <a href="/icon.svg">icon.svg</a></td></tr>
          </tbody>
        </table>
      </div>
      <p>Full steps: <code>docs/setup.md</code> and <code>docs/register-app.md</code> in the repository.</p>
    </main>
  );
}
