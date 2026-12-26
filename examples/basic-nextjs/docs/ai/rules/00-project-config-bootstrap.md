# Project config bootstrap

Before starting any Sitecore component task, read:

```
docs/ai/config/project.yaml
```

## If the file exists

Read and extract all fields. Then derive the following:

| Variable | Derivation |
|---|---|
| `dataRoot` | `/sitecore/content/<siteCollection>/<siteName>/Data` |
| `projectFoldersRoot` | `projectTemplatesRoot` + `/Folders` |
| `renderingParamsRoot` | `projectTemplatesRoot` + `/Rendering Parameters` |

The fields `renderingsRoot`, `projectTemplatesRoot`, `pageTemplatesRoot`, `portalTemplatesRoot`, `pageArchitecture`, `siteKind`, and `market` are read directly from the file.
If a root is missing from the file, fall back to the defaults:

- `renderingsRoot` default: `/sitecore/layout/Renderings/Project/<siteCollection>`
- `projectTemplatesRoot` default: `/sitecore/templates/Project/<siteCollection>`

In this repository the library folder is `core`, not the site collection name. `project.yaml` must set the roots explicitly:

- `renderingsRoot`: `/sitecore/layout/Renderings/Project/core`
- `projectTemplatesRoot`: `/sitecore/templates/Project/core`
- `pageTemplatesRoot`: `/sitecore/templates/Project/core/Page Types`
- `portalTemplatesRoot`: `/sitecore/templates/Project/core/Brand Hub`
- `pageArchitecture`: `docs/ai/catalog/page-architecture.yaml`

Do not derive those roots from `siteCollection`.

`siteCollection` and `siteName` are the default `basic-nextjs` site: `sodexo-group` / `global`. `siteKind` is `corporate`. Content paths such as `dataRoot` derive from that pair. Comunicare is `WSA` / `comunicare` (`localized`). The portal is `sodexo-marketing` / `brand-hub` (`portal-brand`). A new client demo sets its own `siteName` and `siteKind` on its own branch.

After loading `project.yaml`, read `docs/ai/catalog/page-architecture.yaml` and `authoring/setup/catalog.json` for the current site's `propertyKind` and `capabilityPacks`. A site may insert only the page types in its capability packs.

The SDK is always `@sitecore-content-sdk/nextjs` — use this directly for all React component imports.

## If the file does not exist

The project has not been configured yet. Ask the user the following questions before proceeding:

1. **siteCollection** — the XM Cloud site collection name (e.g. `new`)
2. **siteName** — the site name within the collection (e.g. `fmc`)
3. **siteKind** — property profile (`corporate`, `brand`, `campaign`, `localized`, `brochure`, `portal-brand`, …)
4. **sdk** — always `@sitecore-content-sdk/nextjs` (this project does not use the legacy JSS SDK)
5. **renderingsRoot** — renderings path if non-standard (press Enter to use default)
6. **projectTemplatesRoot** — templates path if non-standard (press Enter to use default)

Then create `docs/ai/config/project.yaml` with those values and proceed with the task.

## Then read the manifest

After loading project config, also read:

```
docs/ai/manifests/sitecore-manifest.yaml
```

If it does not exist, create it from the template and populate the `project` block from `project.yaml`.
See rule `05-sitecore-manifest` for details.

## Then check for credentials (demo builds only)

For demo builds (not component creation), also check:

```
docs/ai/config/credentials.local.yaml
```

This file is **gitignored** and stores Content Hub credentials for image uploads.
If it exists and `contentHub.host` is populated, the agent can automate image uploads.
If it doesn't exist, the agent will ask during Phase 0 and create it.

This file is optional — if the user declines to provide credentials, images fall back to manual upload.

## Do not skip this step

Never assume `siteCollection`, `siteName`, `siteKind`, `sdk`, `renderingsRoot`, `projectTemplatesRoot`, `pageTemplatesRoot`, or `pageArchitecture` from memory, from example files, or from other components in the repo.

Always read `docs/ai/config/project.yaml` first, then `docs/ai/catalog/page-architecture.yaml`, then the manifest.
