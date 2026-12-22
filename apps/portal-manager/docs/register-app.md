# Register Portal Manager in SitecoreAI

The Marketplace SDK only connects inside SitecoreAI, so register the app before authors use it. Deploy it first ([setup.md](setup.md) step 5). Sitecore has no public API to register or install Marketplace apps; App Studio is the Cloud Portal UI.

## 1. Create the app in App Studio

[Cloud Portal](https://portal.sitecorecloud.io/) → **App Studio** (Developer Studio) → **Create app** → *Custom*.

| Field | Enter |
|---|---|
| Name | **Portal Manager** |
| Description | Lets authors pick feed items for a page, run portal setup, edit the theme live, and inspect the page's feed items, without leaving SitecoreAI. |
| Icon | Upload `public/icon-512.png` (or `public/icon.svg`) |
| Deployment URL | Your Vercel URL, base only, e.g. `https://portal-manager.vercel.app` |
| Custom field | route `/picker` (or `/picker_<key>` when you set an access key), title `Items` |
| Full screen or Standalone | route `/setup` (or `/setup_<key>`) |
| Page context panel | route `/panel` (or `/panel_<key>`) |
| API access | **SitecoreAI APIs**. Setup, the panel, and hub head resolution need them |

App Studio routes allow **one path segment** of letters, digits, `_` and `-`, with no query string. That's why the access key goes after an underscore (`/picker_<key>`), which the app rewrites to `/picker`. The same pattern applies to `/setup_<key>` and `/panel_<key>`.

Save, set the app to **Active**, and **Install** it into the organisation and the SitecoreAI environment. Copy the **App ID** from the app's page; you need it next.

## 2. Add the field to a template

In SitecoreAI's Content Editor (or with the Sitecore CLI), open the datasource template of the component that shows feed items, e.g. `Featured products`:

| Field name | Type | Source |
|---|---|---|
| `Picks` | **Marketplace Types → Plugin** (`Plugin`) | The App ID from step 1 |

Optional standard values:

- `{"definition":"M_PCM_Product","items":[]}` opens the picker on Products.
- `{"definition":"M_Asset","max":1,"items":[]}` makes a **one-image** field (banner, hero): images only, one pick.

The portal's `Portal Picks` template has this field. Change the field's Source to this app's id, or run portal setup with `MARKETPLACE_APP_ID` set to this app's id. `ContentHubItems` keeps working, because the value format is the same.

## 3. Render the picks

The field stores JSON like this:

```json
{ "definition": "M_PCM_Product", "items": [ { "id": "PaqT8kFkTQWg0Nc4m7ZQWg", "name": "Halvard Timber 62" } ] }
```

Your rendering parses the JSON and loads each item by its `id` from Experience Edge for Content Hub, keeping the order of `items`. The portal head does that; Portal Manager does not render the page.

The portal's `ContentHubItems` rendering is a full example: cards, list, tiles, carousel and hero variants.

## Troubleshooting

| Symptom | Fix |
|---|---|
| The field shows no **Open app** button | The field isn't of type *Plugin*, or its Source isn't the App ID, or the app isn't installed in this environment |
| Blank modal | Check the Deployment URL is the base URL and the start page loads. If your portal host isn't `*.sitecorecloud.io` or `*.sitecore.cloud`, add it to `frame-ancestors` in `next.config.ts` |
| "Not inside the Page builder" | You opened the URL directly. That's fine for building JSON; inside SitecoreAI the SDK connects |
| "needs its access key" | The access key is set but the route has no `_<key>`. Register `/picker_<key>` |
| Setup or panel says hub mode is required | Set `PORTAL_HUB=1` and `NEXT_PUBLIC_PORTAL_HUB=1`, then list the portal head in `PORTAL_HUB_HEADS` |
| No types, or **Not connected** | Open the start page: it shows the error. In direct mode, `HTTP 401` = wrong key or endpoint; nothing listed = nothing published to Edge |
| Thumbnails missing | The assets have no public links or renditions published to Edge. In hub mode, images load from the portal head |
