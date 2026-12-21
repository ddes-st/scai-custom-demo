# portal — the head app

Next.js 16 (App Router) + Sitecore Content SDK 2.x head for the Content Hub portal. Deploy this host together with `basic-nextjs` and the `core` library: [Deploy the solution](../../README.md#deploy-the-solution).

## Deploy

`xmcloud.build.json` enables the `portal` rendering host (`examples/portal`, Node 24.22.1). A SitecoreAI deploy builds it. The `marketing` / `sodexo-brand-hub` shell is in `authoring/seed/portal`, so a deploy does not create it. The content seed does.

After the host is running, run `authoring/setup/setup.ps1 -Publish` from the repository root. That creates the catalog brands, including `marketing` / `sodexo-brand-hub`, and then runs the portal setup. The portal setup can also be run alone with `node tools/sodexo-brand-hub-setup.mjs -Publish`. The seed creates the `marketing` collection and the `sodexo-brand-hub` site. The setup creates the missing items on that site and publishes them. A later run leaves items that already exist. `-Reset` writes the setup values back. It does not modify `/sitecore/content/group/sodexo` or anything under `/sitecore/templates/Project/core` and `/sitecore/layout/Renderings/Project/core`. Those commands are in the [root README](../../README.md#commands).

### Run locally

```bash
cp .env.remote.example .env.local   # SitecoreAI context id + Content Hub credentials
npm install
npm run dev                          # http://localhost:3000
```

Use the Preview context id and editing secret from the environment's Developer settings. The example file sets `NEXT_PUBLIC_DEFAULT_SITE_NAME` to `sodexo-brand-hub`.

- `src/components/Portal/*` — the SitecoreAI renderings (server components; the component map is generated from this folder).
- `src/components/ui/portal/*` — client islands and shared UI (not in the component map).
- `src/lib/ch/*` — server-only Content Hub loaders (`import "server-only"`); never import them from a client component.
- `src/lib/portal/*` — Portal Settings, section pages, request context, detail resolution.
- `scripts/copy-pdf-worker.mjs` — copies the pdf.js build into `public/` before `dev`/`build`.

## Content Hub picker (Open app)

Copying the portal items does not connect them to the Content Hub extension app in this organization. The picks field and the banner, hero and logo **Content Hub image** fields are Marketplace Plugin fields. **Open app** shows only when each field's **Source** is the app id of an app installed here, with a custom-field extension point `/ch-picker`. A snapshot from another org still carries that org's app id, so the Page builder shows the JSON and the help text and no button. Deploying this rendering host does not change Source.

1. In this org's App Studio, create or reuse the custom app, add the **Custom field** extension point `/ch-picker`, and install the app into this environment.
2. Write that app id into Source. Open **Portal setup** in the deployed app and choose **Content Hub picker → Use this app**. For this project the collection is `marketing` and the site is `sodexo-brand-hub`.
3. Publish the Portal templates and reload the Page builder.

The template fields are under `/sitecore/templates/Project/<collection>/Portal`:

- `Portal Banner/Banner/ImagePick` — the banner's Content Hub image
- `Portal Picks/Picks/Picks`
- `_Portal Texts/Portal/HeroImagePick`
- `Portal Header/Header/LogoPick`

Do not edit the datasource items under the site (for example `Data/Portal Banners`). Those hold the picked JSON, not the app link. This does not touch `/sitecore/content/group/sodexo` or the templates and renderings under `/sitecore/templates/Project/core` and `/sitecore/layout/Renderings/Project/core`.

## Brand scope

Empty brand and product lists, with other entity types still returning, come from the brand scope, not from the Sitecore live context id itself. The head reads `BrandScope` on `/sitecore/content/<collection>/<site>/Settings/Portal Settings` through `SITECORE_EDGE_CONTEXT_ID` (a live context sees only the published value, cached 60 s). Each line is a Content Hub `M.Brand` identifier. When that published field is empty, or the item is not on this context, the rendering host's `PORTAL_BRANDS` is used instead. Both empty means every brand.

A copied site keeps the source environment's `BrandScope`. Identifiers that are not this tenant's remove every brand and every product linked to a brand. Assets and other types with no brand relation stay. Clear the field and leave `PORTAL_BRANDS` unset, or set this tenant's identifiers, then publish Portal Settings. Portal setup writes the field only for a new site, or on a re-run after a **Brands shown** box is ticked or cleared. The CLI writes it only when `PORTAL_BRAND_SCOPE` is set.
