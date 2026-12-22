# Connections

Portal Manager does not store a list of Content Hub tenants. A connection is either one local feed, or a portal deployment that already holds the feed.

## Two modes

| Mode | When | What it connects to | How to change it |
|---|---|---|---|
| **Hub** | Production. `PORTAL_HUB=1` and `NEXT_PUBLIC_PORTAL_HUB=1` | The portal head for the site the author is on | Add the head to `PORTAL_HUB_HEADS`, then set that site's `PortalHead` |
| **Direct** | Local picker fallback. Hub mode off | One Content Hub tenant on this app | Change `CH_HOST` and `CH_EDGE_TOKEN`, then restart or redeploy |

Setup (`/setup`), the panel (`/panel`), and feed info (`/ch-info`) use hub mode. Direct mode serves the picker only. In hub mode the catalog and files come from the portal head.

## Hub: one Portal Manager, many portal heads

Each portal deployment is one Content Hub connection. Its `CH_HOST`, Edge token, and REST user stay on that deployment (`examples/portal`). Portal Manager forwards tools calls to the head and never sees those secrets.

```
Page builder (open page)
  → site path /sitecore/content/<collection>/<site>/…
  → Portal Settings → PortalHead
  → https://<that portal>
  → /api/picker, /api/theme, /api/ch-info, /api/portal-setup, /api/portal-health
```

The picker, panel, and feed info resolve the head from the open page. Setup resolves it from the site you pick, and shows a field you can edit.

### Add a portal

1. Deploy `examples/portal` with that tenant's Content Hub credentials.
2. Add its https hostname to Portal Manager's `PORTAL_HUB_HEADS` (comma-separated, exact hosts, no wildcards, no ports). Redeploy Portal Manager after the env change.
3. If the head sets `PORTAL_TOOLS_KEY`, set the same value on Portal Manager.
4. Run Portal setup for the site and set **Portal deployment** to `https://<that host>`. Setup writes `Portal Settings` → `PortalHead`.
5. Publish Portal Settings.

The CLI does the same write with `PORTAL_HEAD_URL` (default `https://<PORTAL_PUBLIC_HOST>`):

```bash
PORTAL_HEAD_URL=https://portal.example.com node tools/sodexo-brand-hub-setup.mjs
```

### Switch a site to another portal

1. The new host must already be in `PORTAL_HUB_HEADS`.
2. Open Portal Manager setup, choose the site, and change **Portal deployment**. Run setup, or edit `Portal Settings` → `PortalHead` and publish.
3. Open the page again. The picker and panel read the new head from that field. If the field is empty, they use the site's `TargetHostName`.

A saved pick may also carry `src` (the head used when it was saved). That is a fallback when the Page builder gives no page context.

### What you cannot switch in the UI

- Portal Manager has no Content Hub login or tenant picker. Changing the feed means changing the portal deployment that serves the site.
- A head that is not listed in `PORTAL_HUB_HEADS` is refused, even if `PortalHead` points at it.
- Local `http://localhost` is not a hub head. The allow-list accepts https hosts only.

## Direct: one local feed

With hub mode off, the picker reads this app's own catalog.

| To | Change |
|---|---|
| Point at another tenant | `CH_HOST` and `CH_EDGE_TOKEN` (or `EDGE_TOKEN`) |
| Use a preview key | `CH_EDGE_URL=https://<tenant>/api/graphql/preview/v1` |
| Limit types | `PICKER_ONLY_DEFINITIONS` or `PICKER_HIDE_DEFINITIONS` |
| Change brand scope | `PORTAL_BRANDS`, or Portal Settings when `SITECORE_EDGE_CONTEXT_ID` is set |

Restart `npm run dev`, or run `npm run env:vercel` and redeploy. The start page shows the tenant and the error when the token or endpoint is wrong.

## SitecoreAI connection

Setup, the panel, and hub head resolution use the author's SitecoreAI session through the Marketplace SDK. That session is the environment the page is open in. Register Portal Manager with **SitecoreAI APIs** and install it into each environment that should use it. Plugin fields use this app's id as Source (`MARKETPLACE_APP_ID` on the CLI setup).
