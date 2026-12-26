# Demo builder (`basic-nextjs`)

## Overview

This is the demo builder rendering host. It is a Next.js App Router app with Sitecore Content SDK integration. In this repository it serves `sodexo-group` / `global` and client demo sites. The portal is `examples/portal`. Marketplace tools are `apps/portal-manager`.

Page architecture lives in `docs/ai/catalog/page-architecture.yaml`. Each site in `authoring/setup/catalog.json` has a `propertyKind` and `capabilityPacks`. `global` is a corporate site and includes Services at `/Home/Services` and Investors at `/Home/Investors`.

## How to Run This Starter Locally

Local setup, environment variables, and serialization are in [Deploy](#deploy) below. Optional: for stable absolute URLs when the request has no `Host` header, set `NEXT_PUBLIC_SITE_URL` or `NEXT_PUBLIC_BASE_URL` (see [`.env.remote.example`](.env.remote.example)).

## Deploy

The full sequence for a fresh SitecoreAI environment is in the [root README](../../README.md#deploy-the-solution). This host is the enabled `basic-nextjs` rendering host. It serves the serialized `global` site (`/sitecore/content/sodexo-group/global`).

### Run locally

```bash
cd examples/basic-nextjs
cp .env.remote.example .env.local
```

Set these in `.env.local` from the environment's Developer settings (use the Preview context for editing):

- `SITECORE_EDGE_CONTEXT_ID` and `NEXT_PUBLIC_SITECORE_EDGE_CONTEXT_ID`
- `SITECORE_EDITING_SECRET`
- `NEXT_PUBLIC_DEFAULT_SITE_NAME=global`
- `NEXT_PUBLIC_DEFAULT_LANGUAGE=en`

Then:

```bash
npm install
npm run dev
```

Open **http://localhost:3000**.

### Serialization

Run these from the **repository root** (the folder that contains `sitecore.json` and `authoring/`). The deploy pushes the library. The seed creates the sites. On a fresh environment, do not create `/sitecore/templates/Project/core` or `/sitecore/content/sodexo-group` in the UI first.

Install the CLI once:

```bash
dotnet new tool-manifest
dotnet nuget add source -n Sitecore https://nuget.sitecore.com/resources/v3/index.json
dotnet tool install Sitecore.CLI
dotnet sitecore plugin init --overwrite
dotnet sitecore plugin add Sitecore.DevEx.Extensibility.Serialization
dotnet sitecore plugin add Sitecore.DevEx.Extensibility.Publishing
dotnet sitecore plugin add Sitecore.DevEx.Extensibility.XMCloud
```

Connect, push, pull, and seed commands are listed in the [root README](../../README.md#commands). `-Environment sodexo` is the CLI connection name in `.sitecore/user.json`.

```bash
dotnet sitecore cloud login
dotnet sitecore cloud environment connect --environment-id <environment-id> --allow-write
```

The YAML under `authoring/seed` is the `sodexo-group` collection, the global, shared, and Modern Recipe trees, WSA / Comunicare, and the portal shell. `authoring/seed/seed-content.ps1` pushes and pulls those files. It does not contain the content itself. Keep the YAML.

### Scripts

Run these from `examples/basic-nextjs`.

| Command | What it does |
|---|---|
| `npm run dev` | Generate the component map, build Sitecore metadata, start Next.js |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run type-check` | TypeScript check |
| `npm test` | Unit tests |

## Documentation

- [Skills: capability map for this starter](Skills.md) — High-level capability groupings; see also the repo [docs/Skills.md](../../docs/Skills.md).
- [Sitecore Content SDK for XM Cloud](https://doc.sitecore.com/xmc/en/developers/content-sdk/sitecore-content-sdk-for-xm-cloud.html)
