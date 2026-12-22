# Architecture

```
SitecoreAI Page builder
  └─ Portal Manager
       ├─ /picker     custom field modal
       ├─ /setup      full screen / standalone
       └─ /panel      Page builder context panel (theme + feed info)
              │
              │ Hub (production): /api/hub/*  →  portal head /api/*
              │ Direct (local picker fallback): /api/definitions, /api/facets, /api/search
              ▼
        portal head tools API, catalog, files
              │
              ▼
        Experience Edge for Content Hub
```

The portal rendering host stays the editing and live site. It keeps the tools APIs, the catalog, `/api/asset`, and ThemeLiveBridge. Portal Manager holds the Marketplace screens. In hub mode Portal Manager holds no Content Hub secrets.

## Runtime modes

- **Hub** (`PORTAL_HUB=1` and `NEXT_PUBLIC_PORTAL_HUB=1`): production path. This app is the Marketplace host, resolves the site's portal head, and forwards tools APIs to that head. The portal catalog is the source of truth. Local `/api/definitions`, `/api/search`, `/api/facets`, and `/api/asset` stay closed.
- **Direct** (local picker fallback): this app holds feed credentials and serves the catalog. Setup, the panel, and feed info need hub mode.

How to add or change a head or a local feed: [connections.md](connections.md).

## The field value

```json
{ "definition": "M_PCM_Product", "max": 1, "items": [ { "id": "<CH entity id>", "name": "<label at pick time>" } ] }
```

- `definition`: the Edge type name. Content Hub's dotted name (`M.PCM.Product`) is accepted too.
- `max` (optional): caps the selection. `1` switches the picker to one-image mode (`M_Asset`, grid view).
- `items`: in the author's order, at most 24. `name` is for reading the raw value; renderings load live data by `id`.
- Hub mode may add `src` (the portal head) so the picker can recover the head when the Page builder gives no page context.

`lib/picks.ts` parses it tolerantly. It's the same format as the portal's `Portal Picks` field.

## How a definition is shown: profiles

`lib/ch/entities.ts` decides which fields make an item's title, subtitle and summary, and which asset relation gives its image. Direct mode uses this catalog. Hub mode asks the portal head, whose catalog is the source of truth.

1. **Built-in profiles** cover the standard definitions.
2. **SitecoreAI profiles** under `<site>/Data/Content Hub Profiles` override those when `SITECORE_EDGE_CONTEXT_ID` is set.
3. **Every other type** Edge lists gets an automatic profile from its schema.
4. System, status and automation types are never offered. `PICKER_ONLY_DEFINITIONS` and `PICKER_HIDE_DEFINITIONS` narrow the list further. Definitions with no title field are dropped.

A site with program detail pages relabels products as programs.

## Loading and searching: the catalog

The catalog loads published entities of one definition (up to 2,000) with subtype interface fragments, localized masters, brand scope, hidden brands, and partner-only asset exclusion. Search is accent-insensitive and requires every word. Results page 60 at a time.

**Images**: public mode uses public links and renditions. Gated mode (`SITE_MODE` hybrid/gated, or `PORTAL_FILES=asset`) uses `/api/asset/<id>`. Hub mode loads images from the portal head (`headAsset`).

## Filters

Edge relations and the assets' file type load first. REST taxonomies (asset type, status, product category) load after when `CH_USER` and `CH_PASS` are set. A filter is offered only when it actually narrows the list. Same labels merge. Content subtypes inherit the content facet set.

Filters combine with **AND** across filters and **OR** within one.

## Endpoint selection

`lib/edge.ts` tries `CH_EDGE_URL` (or `EDGE_GRAPHQL_URL`), then Edge Delivery, then the tenant's preview endpoint, and remembers the first that answers.

## API

| Route | Answers |
|---|---|
| `GET /api/definitions` | Direct mode: `{ chHost, definitions: [{ definition, label, labelPlural, source }] }` |
| `GET /api/facets?definition=&source=edge\|rest` | Direct mode: `{ definition, source, facets }` |
| `GET /api/search?definition=&q=&f=&rest=1&sort=&offset=` | Direct mode: `{ total, offset, counts, items }`, 60 per page |
| `GET /api/status` | Hub or direct readiness. No secrets |
| `GET /api/asset/<id>` | Direct-mode gated file delivery |
| `GET/POST /api/hub/*` | Hub forwarding to a listed portal head |
| `GET /api/hub-auth/check` | Hub Sitecore token check |

Hub forwarding allows `picker/(definitions|facets|search)`, `ch-info(/refresh)?`, `theme`, `portal-setup/(discovery|published)`, and `portal-health`.

The setup engine is copied, not shared: `examples/portal/src/lib/portal/setup/` and `apps/portal-manager/lib/portal/setup/`. The portal files are the source of truth. After a setup change, run `node tools/check-portal-setup-copies.mjs` from the repository root. If it fails, it prints the copy commands. `node tools/check-portal-setup-copies.mjs --sync` copies the portal files onto Portal Manager. The same check covers `theme-tokens.ts`. Tests run the check and do not copy.

All answers are `Cache-Control: no-store`. With `PICKER_ACCESS_KEY` or `PORTAL_TOOLS_KEY` set, catalog routes need the key header.

## UI

The start page and tools use SitecoreAI / Blok tokens: the system font stack, 14px body text, gray borders, pill buttons, and primary purple `#6E3FFF`. Theme live preview uses `postMessage` (`THEME_BUS` `portal-theme`). ThemeLiveBridge stays on the portal.
