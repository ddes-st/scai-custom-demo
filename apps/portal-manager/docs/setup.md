# Setup guide

From an empty folder to Portal Manager running in SitecoreAI.

## 1. What you need

- Node.js 20 or later, and Git.
- A deployed portal head. Production uses hub mode: Portal Manager holds no feed secrets and forwards tools APIs to that head.
- For the local picker fallback: a Content Hub tenant with **Experience Edge for Content Hub** publishing the definitions you want to pick.
- A GitHub account and the [Vercel CLI](https://vercel.com/docs/cli) (`npm i -g vercel`).
- A Sitecore Cloud Portal organisation where you can create apps in App Studio (Organization Admin or Owner).

## 2. Run locally

```bash
cd apps/portal-manager
npm install
copy env.local.example .env.local      # macOS/Linux: cp
```

Fill in `.env.local`:

| Variable | Required | Value |
|---|---|---|
| `PORTAL_HUB` / `NEXT_PUBLIC_PORTAL_HUB` | production | `1` to forward tools APIs to a portal head |
| `PORTAL_HUB_HEADS` | hub mode | Comma-separated https hosts the hub may forward to |
| `PORTAL_HUB_ACCESS_KEY` | hub mode | Key in the extension point route; never the tools key |
| `PORTAL_TOOLS_KEY` | when the head sets one | Added on the server when forwarding |
| `CH_HOST` | direct mode | The tenant, e.g. `https://almu-halvard.sitecoresandbox.cloud` |
| `CH_EDGE_TOKEN` | direct mode | The Delivery or Preview key. `EDGE_TOKEN` is accepted |
| `CH_EDGE_URL` | for a preview key | `https://<tenant>/api/graphql/preview/v1`. `EDGE_GRAPHQL_URL` is accepted |
| `CH_CULTURE` | no | Culture of localized values, default `en-US` |
| `CH_USER` / `CH_PASS` | no | REST taxonomies and gated files. Without them, filters stay on Edge |
| `PICKER_ACCESS_KEY` | no | Locks the API to requests with this key (see [security.md](security.md)). `PORTAL_TOOLS_KEY` is accepted |
| `PICKER_ONLY_DEFINITIONS` | no | Offer only these definitions, e.g. `M_PCM_Product,M_Brand,M_Asset` |
| `PICKER_HIDE_DEFINITIONS` | no | Hide these definitions |
| `SITECORE_EDGE_CONTEXT_ID` | no | Authored profiles, brand scope, hidden brands (direct mode) |
| `NEXT_PUBLIC_DEFAULT_SITE_NAME` | with XMC | The SitecoreAI site name |
| `PORTAL_BRANDS` | no | Fallback brand identifiers when Portal Settings has no scope |
| `SITE_MODE` / `PORTAL_FILES` / `AUTH_SECRET` | gated files | Serve binaries through `/api/asset` in direct mode |

Hub mode is the production path. Direct mode is the local picker fallback. Setup, the panel, and feed info need hub mode, because those screens call the portal head. In hub mode the picker reads the portal catalog; this app's local catalog routes stay closed. Adding or changing a head or a local feed is in [connections.md](connections.md). After editing portal setup, run `node tools/check-portal-setup-copies.mjs` from the repository root. If the copies differ, the check prints the copy commands. `node tools/check-portal-setup-copies.mjs --sync` copies the portal files onto Portal Manager.

```bash
npm run dev
```

Open `http://localhost:3000`. In hub mode the start page says **Hub (portal head)**. In direct mode, **Feed: Connected** and a list of pickable definitions mean the token works. Then open `http://localhost:3000/picker` and search.

## 3. Get a Content Hub GraphQL token (direct mode)

The picker reads published content only, through GraphQL. Either kind of key works:

| Key | Where to create it | Endpoint |
|---|---|---|
| **Delivery** (recommended) | Content Hub → Manage → API keys → Delivery | `https://edge.sitecorecloud.io/api/graphql/v1` (the default) |
| **Preview** | Content Hub → Manage → API keys → Preview | `https://<tenant>/api/graphql/preview/v1`. Set `CH_EDGE_URL` to it |

Check that the definitions are published to Edge: Content Hub → Manage → **Publishing** settings. A definition that isn't published doesn't appear in the picker.

If it says **Not connected**, the error row tells you why: `HTTP 401` is a wrong key or the wrong endpoint for that key, and `0 definitions` means nothing is published to Edge.

## 4. Push to GitHub

```bash
git init
git add .
git commit -m "Portal Manager: SitecoreAI Marketplace tools for the portal"
```

`.env.local` is in `.gitignore`. Check `git status` before the first commit, and never commit a token.

## 5. Deploy to Vercel

```bash
vercel link              # create a new project, e.g. portal-manager
npm run env:vercel       # pushes .env.local to production and preview
vercel --prod
```

Or connect the GitHub repository in the Vercel dashboard (Add New → Project → Import) and add the variables under Settings → Environment Variables. Every push to `main` then deploys.

Open the production URL. The start page must say the tools path is ready. The app sends `Content-Security-Policy: frame-ancestors 'self' https://*.sitecorecloud.io https://*.sitecore.cloud`, so SitecoreAI can show it in its modal.

## 6. Register in SitecoreAI

Follow [register-app.md](register-app.md): create Portal Manager in App Studio with the picker, setup, and panel extension points, install it, then set each Plugin field's Source to the app's id. Pass that id as `MARKETPLACE_APP_ID` when you run portal setup.

## 7. Use it

In the Page builder, select a component whose datasource has the field, and click **Open app** on the field. See [user-guide.md](user-guide.md).

## Updating

Push to `main` (with the GitHub integration) or run `vercel --prod`. The App Studio registration doesn't change when the code changes.
