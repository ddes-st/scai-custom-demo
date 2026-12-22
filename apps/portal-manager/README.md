# Portal Manager

<img src="public/icon.svg" width="72" alt="" />

**SitecoreAI Marketplace tools for the portal: pick feed items, run setup, edit the theme, and inspect the page's feed items.**

The portal rendering host stays the editing and live site. Portal Manager is the separate Marketplace app. Production calls the portal head's tools API. Direct mode is the local picker fallback.

- **Picker** (`/picker`): authors pick items from the connected feed for a component, in order, without leaving the Page builder.
- **Setup** (`/setup`): create or check a portal site with the author's SitecoreAI rights.
- **Panel** (`/panel`): theme live preview and the page's feed items.
- **Feed info** (`/ch-info`): the feed-info panel alone.

The picker writes the same JSON as before, so the portal's `ContentHubItems` rendering reads fields picked with this app.

## Quick start

```bash
npm install
cp env.local.example .env.local
npm run dev                       # http://localhost:3000
```

For the local picker fallback, set `CH_HOST` and `CH_EDGE_TOKEN`, and leave hub mode off. For the production path, set `PORTAL_HUB=1`, `NEXT_PUBLIC_PORTAL_HUB=1`, and `PORTAL_HUB_HEADS`.

`http://localhost:3000` shows the connection status. `/picker`, `/setup`, `/panel`, and `/ch-info` open the screens in the browser.

## Name and description (for App Studio)

| | |
|---|---|
| **Name** | Portal Manager |
| **Short description** | Portal tools for SitecoreAI: picker, setup, theme, and feed info. |
| **Description** | Lets authors pick feed items for a page, run portal setup, edit the theme live, and inspect the page's feed items, without leaving SitecoreAI. Production calls the portal head. |
| **Icon** | `public/icon-512.png` or `public/icon.svg` |

## Documentation

| Guide | What it covers |
|---|---|
| [docs/setup.md](docs/setup.md) | Hub mode, local fallback, environment variables, GitHub, deploy to Vercel |
| [docs/connections.md](docs/connections.md) | Add, switch, or change a portal head or a local feed |
| [docs/register-app.md](docs/register-app.md) | Register Portal Manager in App Studio, install it, and set the field Source |
| [docs/user-guide.md](docs/user-guide.md) | What authors see and do, and what's saved |
| [docs/architecture.md](docs/architecture.md) | How it works: hub forwarding, the field value, the API |
| [docs/security.md](docs/security.md) | What the API exposes, the optional access key, secrets |
| [docs/cursor-prompts.md](docs/cursor-prompts.md) | Cursor prompts for GitHub, Vercel, env vars and registration |

## Project layout

```
app/
  page.tsx                 start page: connection status and registration values
  picker/page.tsx          the custom-field route (/picker, or /picker_<key>)
  setup/page.tsx           the setup wizard (/setup)
  panel/page.tsx           the Page builder panel (/panel)
  ch-info/page.tsx         feed info alone (/ch-info)
  api/definitions          GET: the definitions an author may pick (direct mode)
  api/search               GET: search one definition (direct mode)
  api/facets               GET: the filters for one definition (direct mode)
  api/status               GET: hub or direct readiness (no secrets)
  api/asset/[id]           GET: gated file delivery in direct mode
  api/hub/[...path]        GET/POST: hub forwarding to a portal head
components/                picker, setup, theme, feed info
lib/
  picks.ts                 the field value: parse and serialise
  ch/                      feed catalog for direct mode
  portal/                  hub, Sitecore sign-in, setup core, theme
public/icon.svg, icon-*.png
docs/
```

## Scripts

| Command | What it does |
|---|---|
| `npm run dev` | Local dev server |
| `npm run build` | Production build |
| `npm run typecheck` | TypeScript check |
| `npm test` | Picks JSON, access key, word search, hub allow-list, hub catalog, setup copies |
| `npm run env:vercel` | Push `.env.local` to the linked Vercel project (values on stdin, nothing printed) |
